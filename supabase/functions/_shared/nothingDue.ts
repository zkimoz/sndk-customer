import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// When a job-card payment comes out to nothing due, the usual reason is
// that staff added a new service to an already-approved quotation and the
// customer hasn't approved it yet (the amount due only counts approved
// services). Explain that in the customer's language instead of a bare
// error. Sent with HTTP 200 + { error } on purpose: every installed app
// version (and the website) shows `data.error` as-is, while a non-2xx
// status only ever surfaced as "Edge Function returned a non-2xx status code".

const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } },
);

// deno-lint-ignore no-explicit-any
export function hasUndecidedServices(order: any): boolean {
  const decisions = order?.service_decisions || {};
  // deno-lint-ignore no-explicit-any
  return ((order?.order_items || []) as any[]).some((it) => {
    if (it.visible_to_customer === false) return false;
    const key = it.service_name?.group_id || it.service_name?.ar || it.service_name?.en;
    return !!key && !decisions[key];
  });
}

// deno-lint-ignore no-explicit-any
export async function nothingDueResponse(order: any, profileId: string | null | undefined, headers: Record<string, string>) {
  let lang = "ar";
  if (profileId) {
    const { data } = await admin.from("profiles").select("language_preference").eq("id", profileId).maybeSingle();
    if (data?.language_preference === "en") lang = "en";
  }
  const pending = hasUndecidedServices(order);
  const error = pending
    ? (lang === "en"
      ? "Your quotation has new services awaiting your approval. Please approve or reject them in the Quotation section first, then complete the payment."
      : "يوجد في عرض السعر خدمات جديدة بانتظار موافقتك. يرجى الموافقة عليها أو رفضها من قسم عرض السعر أولًا، ثم إتمام الدفع.")
    : (lang === "en"
      ? "There is no amount due on this order right now."
      : "لا يوجد مبلغ مستحق للدفع على هذا الطلب حاليًا.");
  return new Response(JSON.stringify({ error, code: pending ? "awaiting_approval" : "nothing_due" }), {
    status: 200,
    headers: { "Content-Type": "application/json", ...headers },
  });
}
