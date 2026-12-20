import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
import { ensureVapid, getFcmAccessToken, sendFcm } from "../_shared/push.ts";
import { isServiceOrStaff, isServiceRoleCaller } from "../_shared/auth.ts";

// Staff → every customer push (admin: الإعلانات › الإشعارات). Bilingual:
// Arabic first, English under it. Only customers who left push notifications
// on (profiles.push_notifications_enabled) are reached. Sending now is
// service-role only — otherwise any signed-in user could message every
// customer as SNDK. Scheduled ones (scheduled_broadcasts) go out via mode "due".
const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-admin-client",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json", ...CORS } });

async function inChunks<T>(items: T[], size: number, fn: (x: T) => Promise<boolean>) {
  let ok = 0;
  for (let i = 0; i < items.length; i += size) {
    const res = await Promise.allSettled(items.slice(i, i + size).map(fn));
    ok += res.filter(r => r.status === "fulfilled" && r.value).length;
  }
  return ok;
}

type Msg = { title_ar?: string; title_en?: string; body_ar?: string; body_en?: string };

async function audience() {
  const { data: customers } = await supabase.from("profiles").select("id")
    .eq("user_role", "customer").neq("push_notifications_enabled", false);
  const ids = (customers || []).map((c: { id: string }) => c.id);
  if (!ids.length) return { ids, tokenList: [] as string[], subList: [] as unknown[] };
  const [{ data: tokens }, { data: subs }] = await Promise.all([
    supabase.from("push_tokens_mobile").select("token").eq("app", "customer").in("user_id", ids),
    supabase.from("push_subscriptions").select("subscription").in("user_id", ids),
  ]);
  return {
    ids,
    tokenList: [...new Set((tokens || []).map((t: { token: string }) => t.token))],
    subList: (subs || []).map((s: { subscription: unknown }) => s.subscription),
  };
}

// Sends one bilingual broadcast to every opted-in customer and logs it.
async function sendBroadcast(m: Msg, createdBy: string | null, scheduledId: string | null) {
  const bodyAr = String(m.body_ar || "").trim();
  const bodyEn = String(m.body_en || "").trim();
  const tAr = String(m.title_ar || "").trim() || "سندك";
  const tEn = String(m.title_en || "").trim() || "SNDK";
  const title = tAr === tEn ? tAr : `${tAr} | ${tEn}`;
  const body = bodyEn && bodyEn !== bodyAr ? `${bodyAr}\n${bodyEn}` : bodyAr;

  const { ids, tokenList, subList } = await audience();
  let sent = 0;
  if (tokenList.length) {
    const sa = JSON.parse(Deno.env.get("FIREBASE_SERVICE_ACCOUNT_JSON")!);
    const accessToken = await getFcmAccessToken(sa);
    sent += await inChunks(tokenList, 50, async (tok) => {
      try { await sendFcm(supabase, sa.project_id, accessToken, tok, title, body, "/"); return true; }
      catch { return false; }
    });
  }
  if (subList.length) {
    ensureVapid();
    const payload = JSON.stringify({ title, body, url: "/" });
    sent += await inChunks(subList, 50, async (sub) => {
      try { await webpush.sendNotification(sub as any, payload); return true; } catch { return false; }
    });
  }
  await supabase.from("customer_broadcasts").insert({
    title_ar: tAr, title_en: tEn, body_ar: bodyAr, body_en: bodyEn || null,
    recipients: ids.length, devices_sent: sent, created_by: createdBy, scheduled_id: scheduledId,
  });
  return { recipients: ids.length, devices: tokenList.length + subList.length, sent };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  try {
    const payload = await req.json().catch(() => ({}));

    // mode "due" — called every minute by pg_cron. Open to any caller: it can
    // only send what staff already scheduled, and claim_due_broadcasts()
    // claims each slot atomically so nothing is ever sent twice.
    if (payload.mode === "due") {
      const { data: due, error } = await supabase.rpc("claim_due_broadcasts");
      if (error) return json({ error: error.message }, 500);
      const out = [];
      for (const d of due || []) {
        if (!d.on_time) { out.push({ id: d.id, skipped: "late" }); continue; }
        out.push({ id: d.id, ...(await sendBroadcast(d, d.created_by, d.id)) });
      }
      return json({ processed: out });
    }

    if (!(await isServiceOrStaff(req, ["reminders", "announcements"]))) return json({ error: "forbidden" }, 403);
    if (payload.dry_run) {
      const { ids, tokenList, subList } = await audience();
      return json({ recipients: ids.length, devices: tokenList.length + subList.length });
    }
    if (!String(payload.body_ar || "").trim()) return json({ error: "body_ar required" }, 400);
    return json(await sendBroadcast(payload, payload.created_by || null, null));
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
