import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
import { ensureVapid, getFcmAccessToken, sendFcm } from "../_shared/push.ts";
import { isServiceRoleCaller } from "../_shared/auth.ts";

// Staff → every customer push (admin: الإعلانات › الإشعارات). Bilingual:
// Arabic first, English under it. Only customers who left push notifications
// on (profiles.push_notifications_enabled) are reached. Service-role only —
// otherwise any signed-in user could message every customer as SNDK.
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

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (!(await isServiceRoleCaller(req))) return json({ error: "forbidden" }, 403);

  try {
    const { title_ar, title_en, body_ar, body_en, created_by, dry_run } = await req.json();
    const bodyAr = String(body_ar || "").trim();
    const bodyEn = String(body_en || "").trim();
    if (!bodyAr) return json({ error: "body_ar required" }, 400);
    const tAr = String(title_ar || "").trim() || "سندك";
    const tEn = String(title_en || "").trim() || "SNDK";
    const title = tAr === tEn ? tAr : `${tAr} | ${tEn}`;
    const body = bodyEn && bodyEn !== bodyAr ? `${bodyAr}\n${bodyEn}` : bodyAr;

    const { data: customers } = await supabase.from("profiles").select("id")
      .eq("user_role", "customer").neq("push_notifications_enabled", false);
    const ids = (customers || []).map((c: { id: string }) => c.id);
    if (!ids.length) return json({ recipients: 0, devices: 0, sent: 0 });

    const [{ data: tokens }, { data: subs }] = await Promise.all([
      supabase.from("push_tokens_mobile").select("token").eq("app", "customer").in("user_id", ids),
      supabase.from("push_subscriptions").select("subscription").in("user_id", ids),
    ]);
    const tokenList = [...new Set((tokens || []).map((t: { token: string }) => t.token))];
    const subList = (subs || []).map((s: { subscription: unknown }) => s.subscription);
    const devices = tokenList.length + subList.length;
    if (dry_run) return json({ recipients: ids.length, devices });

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
      recipients: ids.length, devices_sent: sent, created_by: created_by || null,
    });
    return json({ recipients: ids.length, devices, sent });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
