import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { isServiceOrStaff, isServiceRoleCaller } from "../_shared/auth.ts";

// Approval / payment reminders to customers (push + email, via clever-endpoint).
//  - mode "manual": staff picked items in the admin (service-role caller only).
//  - mode "auto":   the daily cron. Items waiting more than 2 days, at most 3
//                   automatic reminders each. Safe to trigger by anyone: it
//                   only ever sends what the rules allow.
// Every item is re-read from pending_customer_actions() (nothing from the
// caller is trusted but the ids), and an item never gets two reminders
// within 20 hours, however it's triggered.
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const supabase = createClient(SUPABASE_URL, SERVICE_KEY);
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-admin-client",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json", ...CORS } });

const EVENT: Record<string, string> = {
  jc_approval: "jc_approval_reminder",
  jc_payment: "jc_payment_reminder",
  po_approval: "part_request_approval_reminder",
  po_payment: "po_payment_reminder",
};
const THROTTLE_MS = 20 * 3600 * 1000;
const AUTO_MIN_WAIT_MS = 2 * 24 * 3600 * 1000;
const AUTO_MAX = 3;

type Pending = {
  kind: string; ref_id: string; ref_number: string; profile_id: string; amount: number;
  waiting_since: string; last_reminder_at: string | null; auto_count: number;
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  try {
    const { mode, items, sent_by } = await req.json().catch(() => ({}));
    const manual = mode === "manual";
    if (manual && !(await isServiceOrStaff(req, ["reminders"]))) return json({ error: "forbidden" }, 403);
    if (!manual && mode !== "auto") return json({ error: "mode must be manual or auto" }, 400);

    const { data: pending, error } = await supabase.rpc("pending_customer_actions");
    if (error) return json({ error: error.message }, 500);
    const now = Date.now();
    const wanted = manual
      ? new Set(((items || []) as { kind: string; ref_id: string }[]).map(i => `${i.kind}:${i.ref_id}`))
      : null;

    const results: { ref: string; status: string }[] = [];
    for (const p of (pending || []) as Pending[]) {
      if (wanted && !wanted.has(`${p.kind}:${p.ref_id}`)) continue;
      if (!wanted) {
        if (now - new Date(p.waiting_since).getTime() < AUTO_MIN_WAIT_MS) continue;
        if (p.auto_count >= AUTO_MAX) continue;
      }
      if (p.last_reminder_at && now - new Date(p.last_reminder_at).getTime() < THROTTLE_MS) {
        results.push({ ref: p.ref_number, status: "skipped_recent" });
        continue;
      }
      const isJc = p.kind.startsWith("jc_");
      const amountQAR = Number(p.amount).toLocaleString("en-US", { maximumFractionDigits: 3 });
      const resp = await fetch(`${SUPABASE_URL}/functions/v1/clever-endpoint`, {
        method: "POST",
        headers: { Authorization: `Bearer ${SERVICE_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          event: EVENT[p.kind], customerId: p.profile_id, amountQAR,
          ...(isJc ? { jobNumber: p.ref_number } : { requestNumber: p.ref_number }),
        }),
      });
      const out = await resp.json().catch(() => ({}));
      await supabase.from("customer_reminders").insert({
        kind: p.kind, ref_id: p.ref_id, ref_number: p.ref_number, profile_id: p.profile_id,
        amount: p.amount, is_auto: !manual, sent_by: manual ? (sent_by || null) : null,
        email_sent: (out?.sent ?? 0) > 0,
      });
      results.push({ ref: p.ref_number, status: resp.ok ? "sent" : `error_${resp.status}` });
    }
    if (wanted) {
      for (const key of wanted) {
        if (!results.some(r => (pending || []).some((p: Pending) => `${p.kind}:${p.ref_id}` === key && p.ref_number === r.ref))) {
          results.push({ ref: key, status: "no_longer_pending" });
        }
      }
    }
    return json({ sent: results.filter(r => r.status === "sent").length, results });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
