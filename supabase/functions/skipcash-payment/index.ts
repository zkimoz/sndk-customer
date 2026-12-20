import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { adminClient, hmacBase64, loadSkipCashBase } from "../_shared/skipcash.ts";
import { nothingDueResponse } from "../_shared/nothingDue.ts";

// SkipCash checkout for job-card parts/labor/towing payments — a hosted
// redirect flow (not an SDK popup like paypal-payment). "create" makes the
// payment and hands back a payUrl to redirect to; "status" (called once the
// customer returns from that hosted page) just asks SkipCash what actually
// happened, purely so the UI can tell a real success from a decline/cancel
// instead of assuming "the browser came back" means "it was charged". The
// *only* place the payments row actually gets inserted is skipcash-webhook
// (see _shared/skipcash.ts's recordPaymentIfNew), once SkipCash confirms
// the charge server-to-server — this function's "status" action never
// writes anything, so the client still never has to be trusted for that.
const SKIPCASH_KEY_ID = Deno.env.get("SKIPCASH_KEY_ID")!;
const SKIPCASH_KEY_SECRET = Deno.env.get("SKIPCASH_KEY_SECRET")!;

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

const TYPE_TO_ITEM_TYPE: Record<string, string> = { parts: "part", labor: "labor" };

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-admin-client",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
  });
}

// Same waterfall as paypal-payment's computeAmountDueQAR — SkipCash settles
// in QAR directly, so unlike PayPal there's no USD conversion step here.
function computeAmountDueQAR(order: any, types: string[]): number {
  const payments: any[] = order.payments || [];

  if (types.includes("towing")) {
    const towingPaidSoFar = payments
      .filter((p) => p.purpose === "towing")
      .reduce((s: number, p: any) => s + Number(p.amount || 0), 0);
    const pickupDue = order.pickup_method === "flatbed" ? Number(order.flatbed_price || 0) : 0;
    const returnDue = order.return_pickup_method === "flatbed" ? Number(order.return_flatbed_price || 0) : 0;
    return Math.max(pickupDue + returnDue - towingPaidSoFar, 0);
  }

  const items: any[] = order.order_items || [];
  const decisions = order.service_decisions || {};
  const totalFor = (itemType: string) =>
    items
      .filter((it) => it.item_type === itemType && it.visible_to_customer !== false)
      .reduce((sum, it) => {
        const lt = Number(it.sell_price || 0) * Number(it.quantity || 1) *
          (1 - Math.min(Number(it.discount_pct || 0), 100) / 100);
        const key = it.service_name?.group_id || it.service_name?.ar || it.service_name?.en;
        if (!key) return sum + lt;
        return decisions[key] === "approved" ? sum + lt : sum;
      }, 0);

  // Flat extra discount (staff-entered or a redeemed discount code) is stored
  // separately from the line items — spread it across parts/labor the same
  // way the admin quotation does, so the charged amount matches what the
  // customer sees.
  const rawParts = totalFor("part");
  const rawLabor = totalFor("labor");
  const rawTotal = rawParts + rawLabor;
  const extraDiscount = Math.max(0, Math.min(Number(order.extra_discount_amount || 0) + Number(order.code_discount_amount || 0), rawTotal));
  const keepRatio = rawTotal > 0 ? 1 - extraDiscount / rawTotal : 1;
  const partsTotal = rawParts * keepRatio;
  const laborTotal = rawLabor * keepRatio;
  const pendingExcessForGating = ((order.wallet_transactions || []) as any[])
    .filter((w) => w.type === "overpayment_credit" && w.status === "pending")
    .reduce((s: number, w: any) => s + Number(w.amount || 0), 0);
  const paidSoFar = payments
    .filter((p) => p.purpose !== "towing")
    .reduce((s: number, p: any) => s + Number(p.amount || 0), 0) + pendingExcessForGating;

  const partsRemaining = Math.max(partsTotal - paidSoFar, 0);
  const paidTowardLabor = Math.max(paidSoFar - partsTotal, 0);
  const laborRemaining = Math.max(laborTotal - paidTowardLabor, 0);

  let amount = 0;
  if (types.includes("parts")) amount += partsRemaining;
  if (types.includes("labor")) amount += laborRemaining;
  return amount;
}

// Confirms the caller actually owns this order — identical pattern to
// paypal-payment.ts's loadOwnedOrder, plus the customer contact fields
// SkipCash's create-payment call requires (name/phone/email).
async function loadOwnedOrder(userClient: any, orderId: string) {
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return { error: jsonResponse({ error: "Not authenticated" }, 401) };

  const { data: order } = await adminClient
    .from("orders")
    .select("id, appointment_id, service_decisions, extra_discount_amount, code_discount_amount, flatbed_price, pickup_method, return_flatbed_price, return_pickup_method, order_items(item_type, sell_price, quantity, discount_pct, service_name, visible_to_customer), payments(amount, purpose)")
    .eq("id", orderId)
    .maybeSingle();
  if (!order) return { error: jsonResponse({ error: "Order not found" }, 404) };

  const { data: appt } = await adminClient
    .from("appointments")
    .select("profile_id, job_cards(job_number), profiles(full_name, phone_number, email)")
    .eq("id", order.appointment_id)
    .maybeSingle();
  if (!appt || appt.profile_id !== user.id) {
    return { error: jsonResponse({ error: "Not authorized for this order" }, 403) };
  }

  const { data: walletTxns } = await adminClient
    .from("wallet_transactions")
    .select("amount, type, status")
    .eq("order_id", orderId)
    .eq("type", "overpayment_credit")
    .eq("status", "pending");
  order.wallet_transactions = walletTxns || [];

  return { order, profileId: appt.profile_id, jobNumber: appt.job_cards?.job_number, profile: appt.profiles };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: CORS_HEADERS });
  }

  try {
    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });

    const body = await req.json();
    const { action, orderId } = body;
    if (!orderId) return jsonResponse({ error: "Missing orderId" }, 400);

    const baseRes = await loadSkipCashBase();
    if ("error" in baseRes) return jsonResponse({ error: "SkipCash is not configured" }, 500);
    const { base, clientId } = baseRes;

    // Read-only — purely informational for the UI right after the customer
    // returns from SkipCash's hosted page. "The browser came back" doesn't
    // by itself mean "the card was charged" (a decline or the customer just
    // backing out looks identical from here), so the client calls this to
    // ask SkipCash directly instead of assuming success. This never writes
    // to payments — skipcash-webhook (see _shared/skipcash.ts) stays the
    // only place that actually happens.
    if (action === "status") {
      const { skipcashId } = body;
      if (!skipcashId) return jsonResponse({ error: "Missing skipcashId" }, 400);
      const { error: ownErr } = await loadOwnedOrder(userClient, orderId);
      if (ownErr) return ownErr;
      if (!clientId) return jsonResponse({ error: "SkipCash is not configured" }, 500);

      const resp = await fetch(`${base}/api/v1/payments/${skipcashId}`, {
        headers: { Authorization: clientId },
      });
      const json = await resp.json();
      if (!resp.ok || !json.resultObj) return jsonResponse({ error: `Could not verify payment status: ${JSON.stringify(json)}` }, 502);
      if (json.resultObj.custom1 !== orderId) return jsonResponse({ error: "Payment does not match this order" }, 400);
      return jsonResponse({ statusId: Number(json.resultObj.statusId), status: json.resultObj.status });
    }

    const { types, returnUrl } = body;
    if (!Array.isArray(types) || !types.length) {
      return jsonResponse({ error: "Missing types" }, 400);
    }
    if (!returnUrl) return jsonResponse({ error: "Missing returnUrl" }, 400);

    const { order, profileId, jobNumber, profile, error: ownErr } = await loadOwnedOrder(userClient, orderId);
    if (ownErr) return ownErr;

    const amountQAR = computeAmountDueQAR(order, types);
    if (amountQAR <= 0.01) return await nothingDueResponse(order, profileId, CORS_HEADERS);

    const fullName = (profile?.full_name || "Customer").trim().replace(/,/g, " ");
    const spaceIdx = fullName.indexOf(" ");
    const firstName = (spaceIdx > 0 ? fullName.slice(0, spaceIdx) : fullName).slice(0, 60) || "Customer";
    const lastName = (spaceIdx > 0 ? fullName.slice(spaceIdx + 1) : "Customer").slice(0, 60).replace(/,/g, " ") || "Customer";
    const phone = (profile?.phone_number || "").replace(/,/g, "").slice(0, 15);
    const email = (profile?.email || `${phone || "customer"}@sndkqa.com`).replace(/,/g, "").slice(0, 255);

    // Everything else in this system prices to 3 decimals (QAR has no real
    // sub-fils unit, but that's the house convention — see .toFixed(3)
    // throughout App.jsx), while SkipCash only accepts 2. Rounding up
    // (never down) means a 3rd-decimal remainder can never leave a job
    // card permanently stuck a fraction of a fils short of "fully paid" —
    // the at-most 0.01 QAR this can overcharge by is already handled the
    // same way any other overpayment is, credited to the customer's wallet
    // at job-close time (see creditOverpaymentIfAny in App.jsx).
    const skipcashAmount = Math.ceil(amountQAR * 100) / 100;

    const paymentDetails: Record<string, string> = {
      Uid: crypto.randomUUID(),
      KeyId: SKIPCASH_KEY_ID,
      Amount: skipcashAmount.toFixed(2),
      FirstName: firstName,
      LastName: lastName,
      Phone: phone,
      Email: email,
      TransactionId: `${orderId.slice(0, 20)}-${Date.now()}`.slice(0, 40),
      Custom1: orderId,
      Custom2: types.map((t: string) => TYPE_TO_ITEM_TYPE[t] || t).join("+"),
    };

    // Signature covers only the fields the docs list as signable, in their
    // fixed order — Custom2 isn't one of them, so it's in the body but not
    // in combinedData (same reasoning as paypal-payment's custom_id).
    const combinedData = [
      `Uid=${paymentDetails.Uid}`, `KeyId=${paymentDetails.KeyId}`, `Amount=${paymentDetails.Amount}`,
      `FirstName=${paymentDetails.FirstName}`, `LastName=${paymentDetails.LastName}`,
      `Phone=${paymentDetails.Phone}`, `Email=${paymentDetails.Email}`,
      `TransactionId=${paymentDetails.TransactionId}`, `Custom1=${paymentDetails.Custom1}`,
    ].join(",");
    const signature = await hmacBase64(combinedData, SKIPCASH_KEY_SECRET);

    const resp = await fetch(`${base}/api/v1/payments`, {
      method: "POST",
      headers: { Authorization: signature, "Content-Type": "application/json" },
      body: JSON.stringify({
        ...paymentDetails,
        WebhookUrl: `${SUPABASE_URL}/functions/v1/skipcash-webhook`,
        ReturnUrl: returnUrl,
        Subject: "SNDK Qatar",
        Description: `SNDK Qatar — ${jobNumber || orderId}`,
      }),
    });
    const json = await resp.json();
    if (!resp.ok || json.hasError || !json.resultObj?.payUrl) {
      return jsonResponse({ error: `SkipCash payment creation failed: ${JSON.stringify(json)}` }, 502);
    }
    return jsonResponse({ payUrl: json.resultObj.payUrl, skipcashId: json.resultObj.id, amountQAR: skipcashAmount });
  } catch (e) {
    return jsonResponse({ error: String(e) }, 500);
  }
});
