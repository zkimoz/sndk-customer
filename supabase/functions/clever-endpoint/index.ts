import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { sendPushToUser } from "../_shared/push.ts";
import { isServiceOrStaff, isServiceRoleCaller } from "../_shared/auth.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY")!;
const FROM_EMAIL = Deno.env.get("NOTIFY_FROM_EMAIL") || "SNDK <onboarding@resend.dev>";
// Customer-facing update emails are sent from a separate no-reply address so
// replies don't land in the internal department inboxes.
const CUSTOMER_FROM_EMAIL = Deno.env.get("CUSTOMER_FROM_EMAIL") || "SNDK <noreply@sndkqa.com>";

// Always-notified department inboxes, in addition to any staff member who has
// opted in individually via notify_email in الموظفين.
const DEPARTMENT_EMAILS = ["info@sndkqa.com", "workshop@sndkqa.com", "customerservice@sndkqa.com"];
const STAFF_EVENTS = new Set(["quotation_approved", "new_booking", "payment_received", "payment_method_chosen", "part_request_created", "part_order_payment_method_chosen", "part_order_payment_received", "wallet_topup_received"]);
const CUSTOMER_EVENTS = new Set(["status_changed", "quotation_sent", "invoice_ready", "job_closed", "resignature_requested", "payment_receipt", "part_request_priced", "part_request_tracking", "part_request_delivered", "part_order_receipt_ready", "part_order_invoice_ready", "part_request_approval_reminder", "review_reminder", "tracking_started", "request_cancelled", "jc_approval_reminder", "jc_payment_reminder", "po_payment_reminder"]);

// Short, Arabic-only push body per customer event — the subject line
// already built above (bi(ar, en)) supplies the push title (its Arabic
// half), so this is the only new copy this needs per event.
const PUSH_BODY_AR: Record<string, string> = {
  status_changed: "تحديث على حالة سيارتك",
  quotation_sent: "عرض السعر جاهز للمراجعة والموافقة",
  invoice_ready: "الفاتورة الضريبية جاهزة",
  job_closed: "سيارتك جاهزة للاستلام",
  resignature_requested: "مطلوب توقيع جديد على عرض السعر",
  payment_receipt: "تم استلام دفعتك بنجاح",
  part_request_priced: "تم تسعير طلب قطعة الغيار",
  part_request_tracking: "تحديث جديد على شحنة قطع الغيار",
  part_request_delivered: "تم تسليم طلب قطعة الغيار",
  part_order_receipt_ready: "إيصال الدفع جاهز",
  part_order_invoice_ready: "الفاتورة الضريبية لطلب قطعة الغيار جاهزة",
  part_request_approval_reminder: "طلب قطعة الغيار ما زال بانتظار موافقتك",
  review_reminder: "قيّم خدمتك الأخيرة معنا ⭐",
  tracking_started: "تتبع سيارتك متاح الآن 🚗",
  request_cancelled: "تم إلغاء طلبك",
  jc_approval_reminder: "عرض السعر بانتظار موافقتك",
  jc_payment_reminder: "تذكير بالدفع",
  po_payment_reminder: "تذكير بالدفع",
};

const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  SUPABASE_SERVICE_ROLE_KEY,
);

// Every email is bilingual (Modern Standard Arabic + English) with both
// languages rendered at the same font size — labels and titles are passed
// pre-combined as "العربية / English" strings by the caller.
// Customer-typed text going into an email body (names, notes) — escaped so
// it can't inject HTML into the staff inbox.
const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

const wrap = (title: string, rows: [string, string][], note?: string) => `
<div dir="rtl" style="font-family:Arial,sans-serif;background:#f8fafc;padding:24px">
  <div style="max-width:480px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0">
    <div style="background:#8A1538;padding:18px 22px">
      <h2 style="margin:0;color:#fff;font-size:16px;font-weight:700">${title}</h2>
    </div>
    <div style="padding:20px 22px">
      ${rows.map(([label, value]) => `
        <div style="padding:8px 0;border-bottom:1px solid #f1f5f9">
          <span style="font-size:12px;color:#94a3b8;font-weight:700">${label}</span>
          <div style="font-size:14px;color:#1e293b;font-weight:600;margin-top:2px">${value || "—"}</div>
        </div>`).join("")}
      ${note ? `<div style="margin-top:14px;padding:14px 16px;background:#fdf3e7;border-radius:8px;font-size:14px;line-height:1.9;color:#1e293b">${note}</div>` : ""}
    </div>
    <div style="padding:12px 22px;background:#fafbfc;text-align:center;font-size:10px;color:#94a3b8">سندك — قطر · SNDK Qatar</div>
  </div>
</div>`;

const bi = (ar: string, en: string) => `${ar} / ${en}`;

// supabase-js's functions.invoke() sends 'apikey' and 'x-client-info' headers by
// default — omitting them here made the browser's CORS preflight reject the
// request outright before it ever reached this function (curl/Node fetch calls
// don't enforce CORS, which is why direct testing always looked fine).
// The admin app's service-role client (supabaseAdmin) additionally sends a
// custom 'X-Admin-Client' header on every request it makes — including these
// notify calls — which must be allow-listed too, or the same silent
// preflight rejection happens specifically for admin-triggered emails.
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-admin-client",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: CORS_HEADERS,
    });
  }

  try {
    const {
      event, jobNumber, customerName, serviceLabel, carLabel, appointmentDate, appointmentTime,
      customerId, statusLabelAr, statusLabelEn, invoicePdfBase64, invoiceFilename,
      amountQAR, methodAr, methodEn, receiptUrl, requestNumber, reviewToken,
      jobCardId, leg, country, city, platform, customerNotes, notificationId,
    } = await req.json();

    let recipients: string[] = [];
    let subject = "";
    let html = "";
    let resolvedCustomerId = customerId;
    let resolvedJobNumber = jobNumber;
    let customPushBody = "";

    if (CUSTOMER_EVENTS.has(event)) {
      if (event === "tracking_started") {
        // Fired straight from a DB trigger (job_cards' pickup/return_
        // tracking_active flipping on), authenticated with only the public
        // anon key — it can't present a service-role credential the way
        // sndk-admin's calls do, so instead of trusting a caller-supplied
        // customerId (which isServiceRoleCaller exists to guard against),
        // this event resolves the real customer by looking up the job card
        // itself server-side. Worst case if someone calls this directly
        // with an arbitrary real jobCardId: that job's own customer gets an
        // extra harmless "tracking available" push — no data exposure, no
        // financial action, unlike every other event in this set.
        const { data: jc } = await supabase
          .from("job_cards")
          .select("job_number, appointment:appointments(profile_id)")
          .eq("id", jobCardId)
          .maybeSingle();
        resolvedCustomerId = (jc?.appointment as { profile_id?: string } | null)?.profile_id;
        resolvedJobNumber = jc?.job_number;
        if (!resolvedCustomerId) {
          return new Response(JSON.stringify({ sent: 0 }), {
            headers: { "Content-Type": "application/json", ...CORS_HEADERS },
          });
        }
      } else if (!(await isServiceOrStaff(req))) {
        // Only sndk-admin ever legitimately targets a customerId (every
        // real customer-app call site below only fires STAFF_EVENTS, with
        // no customerId in the body at all) — without this, any logged-in
        // customer could call this function directly with an arbitrary
        // customerId and get an officially-branded "payment received"/"job
        // closed"/etc. email + push sent to any other customer.
        return new Response(JSON.stringify({ error: "forbidden" }), {
          status: 403,
          headers: { "Content-Type": "application/json", ...CORS_HEADERS },
        });
      }
      const { data: cust } = await supabase
        .from("profiles")
        .select("email, full_name, push_notifications_enabled")
        .eq("id", resolvedCustomerId)
        .maybeSingle();
      if (cust?.email) recipients = [cust.email];
      const name = cust?.full_name || customerName || "عميلنا العزيز / Dear Customer";
      // Parts quotes expire (part_orders.quote_valid_until, set when priced) —
      // say until when in the priced email and the approval reminder.
      let validRow: [string, string][] = [];
      if ((event === "part_request_priced" || event === "part_request_approval_reminder") && requestNumber) {
        const { data: po } = await supabase.from("part_orders").select("quote_valid_until").eq("request_number", requestNumber).maybeSingle();
        if (po?.quote_valid_until) {
          const d = new Date(po.quote_valid_until).toLocaleDateString("en-GB", { timeZone: "Asia/Qatar", day: "2-digit", month: "2-digit", year: "numeric" });
          validRow = [[bi("العرض ساري حتى", "Quote valid until"), d]];
        }
      }

      if (event === "status_changed") {
        subject = bi(`🔧 تحديث على أمر شغلك — ${jobNumber || ""}`, `Update on your job card — ${jobNumber || ""}`);
        html = wrap(bi("تحديث على حالة سيارتك", "Update on your car's status"), [
          [bi("العميل", "Customer"), name],
          [bi("رقم أمر الشغل", "Job Number"), jobNumber],
          [bi("الحالة الجديدة", "New Status"), bi(statusLabelAr || "", statusLabelEn || "")],
        ]);
      } else if (event === "quotation_sent") {
        subject = bi(`📋 عرض سعر جاهز لموافقتك — ${jobNumber || ""}`, `Quotation ready for your approval — ${jobNumber || ""}`);
        html = wrap(bi("عرض السعر جاهز للمراجعة", "Your quotation is ready"), [
          [bi("العميل", "Customer"), name],
          [bi("رقم أمر الشغل", "Job Number"), jobNumber],
          [bi("الإجراء المطلوب", "Action Needed"), bi("يرجى فتح تطبيق سندك للموافقة على عرض السعر", "Please open the SNDK app to review and approve")],
        ]);
      } else if (event === "invoice_ready") {
        subject = bi(`🧾 فاتورتك جاهزة — ${jobNumber || ""}`, `Your invoice is ready — ${jobNumber || ""}`);
        html = wrap(bi("الفاتورة جاهزة", "Invoice Ready"), [
          [bi("العميل", "Customer"), name],
          [bi("رقم أمر الشغل", "Job Number"), jobNumber],
        ]);
      } else if (event === "job_closed") {
        subject = bi(`✅ سيارتك جاهزة للاستلام — ${jobNumber || ""}`, `Your car is ready for pickup — ${jobNumber || ""}`);
        const thankYouNote = `
          شكراً لاختيارك سندك! يسعدنا دائماً أن نكون في خدمتك، وسنظل بجانبك في أي وقت تحتاج فيه إلى رعاية سيارتك.
          <br><br>
          Thank you for choosing SNDK! We are always glad to serve you, and we will remain at your service anytime your car needs care.
          ${invoicePdfBase64 ? `<br><br><strong>🧾 الفاتورة الضريبية مرفقة بهذا البريد.<br>The tax invoice is attached to this email.</strong>` : ""}
        `;
        html = wrap(bi("تم إغلاق أمر الشغل — السيارة جاهزة", "Job Card Closed — Car Ready"), [
          [bi("العميل", "Customer"), name],
          [bi("رقم أمر الشغل", "Job Number"), jobNumber],
        ], thankYouNote);
      } else if (event === "resignature_requested") {
        subject = bi(`✍️ مطلوب توقيعك مرة أخرى — ${jobNumber || ""}`, `We need your signature again — ${jobNumber || ""}`);
        html = wrap(bi("مطلوب توقيع جديد على عرض السعر", "New Signature Required"), [
          [bi("العميل", "Customer"), name],
          [bi("رقم أمر الشغل", "Job Number"), jobNumber],
        ]);
      } else if (event === "payment_receipt") {
        // This email body IS the receipt — no PDF, the Edge Function has no
        // PDF capability (jsPDF/html2canvas only exist client-side).
        subject = bi(`✅ تم استلام دفعتك — ${jobNumber || ""}`, `Payment received — ${jobNumber || ""}`);
        html = wrap(bi("تم استلام دفعتك بنجاح", "Your payment was received"), [
          [bi("العميل", "Customer"), name],
          [bi("رقم أمر الشغل", "Job Number"), jobNumber],
          [bi("المبلغ المدفوع", "Amount Paid"), amountQAR != null ? `${amountQAR} ر.ق / QAR` : ""],
          [bi("طريقة الدفع", "Payment Method"), bi(methodAr || "", methodEn || "")],
          [bi("التاريخ", "Date"), new Date().toLocaleString("en-GB", { timeZone: "Asia/Qatar" })],
        ], bi("شكراً لثقتكم بنا — هذا البريد بمثابة إيصال إلكتروني بالدفعة.", "Thank you for your trust — this email serves as your electronic payment receipt."));
      } else if (event === "part_request_priced") {
        subject = bi(`💰 تم تسعير طلب القطعة — ${requestNumber || ""}`, `Your part request has been priced — ${requestNumber || ""}`);
        html = wrap(bi("تم تسعير طلب قطعة الغيار", "Your Spare Part Request Has Been Priced"), [
          [bi("العميل", "Customer"), name],
          [bi("رقم الطلب", "Request Number"), requestNumber],
          [bi("السعر", "Price"), amountQAR != null ? `${amountQAR} ر.ق / QAR` : ""],
          ...validRow,
          [bi("الإجراء المطلوب", "Action Needed"), bi("يرجى فتح تطبيق سندك لمراجعة السعر والدفع", "Please open the SNDK app to review the price and pay")],
        ]);
        if (validRow.length) {
          customPushBody = `تم تسعير طلب قطع الغيار ${requestNumber || ""} — العرض ساري حتى ${validRow[0][1]}\nYour spare-parts request ${requestNumber || ""} has been priced — valid until ${validRow[0][1]}`;
        }
      } else if (event === "part_request_tracking") {
        // Push only (no email) — staff can add several tracking steps a day.
        subject = bi(`📦 تحديث على شحنة قطع الغيار — ${requestNumber || ""}`, `Spare-parts shipment update — ${requestNumber || ""}`);
        const ar = String(statusLabelAr || "").trim(), en = String(statusLabelEn || "").trim();
        if (ar || en) customPushBody = ar && en && ar !== en ? `${ar}\n${en}` : (ar || en);
        recipients = [];
      } else if (event === "part_request_delivered") {
        subject = bi(`✅ تم تسليم قطعة الغيار — ${requestNumber || ""}`, `Your spare part has been delivered — ${requestNumber || ""}`);
        html = wrap(bi("تم تسليم طلب قطعة الغيار", "Your Spare Part Request Has Been Delivered"), [
          [bi("العميل", "Customer"), name],
          [bi("رقم الطلب", "Request Number"), requestNumber],
        ], bi("شكراً لثقتكم بسندك!", "Thank you for trusting SNDK!"));
      } else if (event === "part_order_receipt_ready") {
        subject = bi(`🧾 إيصال دفعتك جاهز — ${requestNumber || ""}`, `Your payment receipt is ready — ${requestNumber || ""}`);
        html = wrap(bi("إيصال الدفع جاهز", "Payment Receipt Ready"), [
          [bi("العميل", "Customer"), name],
          [bi("رقم الطلب", "Request Number"), requestNumber],
          [bi("المبلغ المدفوع", "Amount Paid"), amountQAR != null ? `${amountQAR} ر.ق / QAR` : ""],
        ]);
      } else if (event === "part_order_invoice_ready") {
        subject = bi(`🧾 فاتورة طلب قطعة الغيار جاهزة — ${requestNumber || ""}`, `Your spare-part invoice is ready — ${requestNumber || ""}`);
        html = wrap(bi("الفاتورة الضريبية جاهزة", "Tax Invoice Ready"), [
          [bi("العميل", "Customer"), name],
          [bi("رقم الطلب", "Request Number"), requestNumber],
          [bi("المبلغ", "Amount"), amountQAR != null ? `${amountQAR} ر.ق / QAR` : ""],
        ]);
      } else if (event === "part_request_approval_reminder") {
        subject = bi(`⏰ بانتظار موافقتك على طلب قطعة الغيار — ${requestNumber || ""}`, `Your spare-part request is still awaiting approval — ${requestNumber || ""}`);
        html = wrap(bi("تذكير — طلب قطعة غيار بانتظار موافقتك", "Reminder — Spare Part Request Awaiting Your Approval"), [
          [bi("العميل", "Customer"), name],
          [bi("رقم الطلب", "Request Number"), requestNumber],
          ...(amountQAR != null ? [[bi("المبلغ", "Amount"), `${amountQAR} ر.ق / QAR`] as [string, string]] : []),
          ...validRow,
          [bi("الإجراء المطلوب", "Action Needed"), bi("يرجى فتح تطبيق سندك لمراجعة السعر والموافقة عليه", "Please open the SNDK app to review and approve the price")],
        ]);
        customPushBody = `طلب قطع الغيار ${requestNumber || ""} بانتظار موافقتك\nYour spare-parts request ${requestNumber || ""} is awaiting your approval`;
      } else if (event === "jc_approval_reminder") {
        subject = bi(`⏰ عرض السعر بانتظار موافقتك — ${jobNumber || ""}`, `Your quotation is awaiting your approval — ${jobNumber || ""}`);
        html = wrap(bi("تذكير — عرض السعر بانتظار موافقتك", "Reminder — Quotation Awaiting Your Approval"), [
          [bi("العميل", "Customer"), name],
          [bi("رقم أمر الشغل", "Job Number"), jobNumber],
          ...(amountQAR != null ? [[bi("قيمة عرض السعر", "Quotation Total"), `${amountQAR} ر.ق / QAR`] as [string, string]] : []),
        ], bi("يرجى فتح تطبيق سندك أو الموقع لمراجعة عرض السعر والموافقة عليه.", "Please open the SNDK app or website to review and approve the quotation."));
        customPushBody = `عرض السعر لأمر الشغل ${jobNumber || ""} بانتظار موافقتك\nYour quotation for job card ${jobNumber || ""} is awaiting your approval`;
      } else if (event === "jc_payment_reminder" || event === "po_payment_reminder") {
        const isJc = event === "jc_payment_reminder";
        const ref = isJc ? jobNumber : requestNumber;
        subject = bi(`💳 تذكير بالدفع — ${ref || ""}`, `Payment reminder — ${ref || ""}`);
        html = wrap(bi("تذكير بالدفع", "Payment Reminder"), [
          [bi("العميل", "Customer"), name],
          [isJc ? bi("رقم أمر الشغل", "Job Number") : bi("رقم الطلب", "Request Number"), ref],
          [bi("المبلغ المتبقي", "Amount Due"), amountQAR != null ? `${amountQAR} ر.ق / QAR` : ""],
        ], bi("يمكنك الدفع بسهولة من تطبيق سندك أو الموقع.", "You can pay easily from the SNDK app or website."));
        const arRef = isJc ? `أمر الشغل ${ref || ""}` : `طلب قطع الغيار ${ref || ""}`;
        const enRef = isJc ? `job card ${ref || ""}` : `spare-parts request ${ref || ""}`;
        customPushBody = `يتبقى مبلغ ${amountQAR ?? ""} ر.ق على ${arRef}، يمكنك الدفع من التطبيق\n${amountQAR ?? ""} QAR is still due on ${enRef} — you can pay in the app`;
      } else if (event === "review_reminder") {
        // review_reminder is the one link in the whole app meant to work with
        // no login at all (see submit_public_review) — points at the
        // redirect page (api/review/[id].js), not straight at ?review=, so a
        // forwarded/previewed copy of this email still gets the review-
        // specific og:title/og:description instead of the site's generic one.
        const reviewUrl = reviewToken ? `https://www.sndkqa.com/api/review/${reviewToken}` : "https://www.sndkqa.com";
        subject = bi(`⭐ قيّم خدمتك الأخيرة معنا — ${jobNumber || ""}`, `Rate your recent service with us — ${jobNumber || ""}`);
        html = wrap(bi("رأيك يهمنا", "We'd love your feedback"), [
          [bi("العميل", "Customer"), name],
          [bi("رقم أمر الشغل", "Job Number"), jobNumber],
        ], `<a href="${reviewUrl}" target="_blank" style="color:#8A1538;font-weight:700">${bi("قيّم خدمتك الآن", "Rate your service now")}</a>`);
      } else if (event === "tracking_started") {
        subject = bi(`🚗 تتبع سيارتك متاح الآن — ${resolvedJobNumber || ""}`, `Your car's tracking is now available — ${resolvedJobNumber || ""}`);
        html = wrap(bi("تتبع سيارتك متاح الآن", "Your Car's Tracking Is Now Available"), [
          [bi("العميل", "Customer"), name],
          [bi("رقم أمر الشغل", "Job Number"), resolvedJobNumber],
        ], bi("افتح تطبيق سندك لمتابعة موقع سيارتك على الخريطة لحظة بلحظة.", "Open the SNDK app to follow your car's location on the map in real time."));
      } else if (event === "request_cancelled") {
        // One generic event for every kind of cancellation (an appointment
        // before it ever became a job card, a job card rejected & closed, or
        // a spare-parts request) — whichever reference the caller actually
        // has (jobNumber / requestNumber / the appointment's own date+time)
        // is shown, so this never needs a per-source variant.
        const refLabel = jobNumber
          ? bi("رقم أمر الشغل", "Job Number")
          : requestNumber
          ? bi("رقم الطلب", "Request Number")
          : bi("الموعد", "Appointment");
        const refValue = jobNumber || requestNumber || (appointmentDate ? `${appointmentDate} ${appointmentTime || ""}`.trim() : "—");
        subject = bi("❌ تم إلغاء طلبك", "Your request was cancelled");
        html = wrap(bi("تم إلغاء طلبك", "Your Request Was Cancelled"), [
          [bi("العميل", "Customer"), name],
          [refLabel, refValue],
        ], bi("لو عندك أي استفسار، تقدر تتواصل معنا في أي وقت.", "If you have any questions, feel free to reach out to us anytime."));
      }

      // A real push (web + mobile) alongside every one of these emails —
      // used to only happen for 2 of the 11 customer events (status_changed
      // at job-card creation, quotation_sent), both triggered by a separate
      // direct send-push call from sndk-admin. Centralizing it here instead
      // covers all of them at once, and never again silently misses a newer
      // event the way the email side itself just did. Never awaited/thrown —
      // a push failure must never affect whether the email above sends.
      if (resolvedCustomerId && PUSH_BODY_AR[event] && cust?.push_notifications_enabled !== false) {
        const pushTitle = subject.split(" / ")[0] || "سندك";
        // Where tapping it lands — the website's own deep links (?jc= job
        // card, ?pr= parts request, ?review=), which the customer app parses too.
        const isPartEvent = event.startsWith("part_") || (!resolvedJobNumber && !!requestNumber);
        const pushUrl =
          event === "review_reminder" && reviewToken ? `/?review=${encodeURIComponent(reviewToken)}`
          : isPartEvent && requestNumber ? `/?pr=${encodeURIComponent(requestNumber)}`
          : resolvedJobNumber ? `/?jc=${encodeURIComponent(resolvedJobNumber)}`
          : "/";
        await sendPushToUser(supabase, resolvedCustomerId, pushTitle, customPushBody || PUSH_BODY_AR[event], pushUrl).catch(() => {});
      }
    } else if (event === "visitor_arrived") {
      // Push-only, no email — unlike every other STAFF_EVENTS entry, this
      // one can fire dozens of times a day, so it only ever reaches staff
      // who explicitly opted in (notify_visitor_alerts, set per-person in
      // Users > Visitor Alerts), never the whole department inbox list.
      const { data: optedIn } = await supabase
        .from("profiles")
        .select("id")
        .eq("notify_visitor_alerts", true);
      const where = [country, city].filter(Boolean).join(" · ") || "غير معروف";
      const platformLabel = platform === "app" ? "تطبيق" : "الموقع";
      const body = `زائر جديد على ${platformLabel} — ${where}`;
      await Promise.all(
        (optedIn || []).map((s: { id: string }) =>
          sendPushToUser(supabase, s.id, "👀 زائر جديد", body, "pocket://visitors", "pocket").catch(() => {}),
        ),
      );
      return new Response(JSON.stringify({ sent: (optedIn || []).length }), {
        headers: { "Content-Type": "application/json", ...CORS_HEADERS },
      });
    } else if (event === "staff_notification") {
      // Pocket push for one staff_notifications row, fired by its insert
      // trigger. Only the id comes from the caller: the row is claimed
      // atomically (pushed_at) so it can never be pushed twice, and must be
      // fresh, so replaying an old id does nothing.
      const { data: n } = await supabase
        .from("staff_notifications")
        .update({ pushed_at: new Date().toISOString() })
        .eq("id", notificationId)
        .is("pushed_at", null)
        .gte("created_at", new Date(Date.now() - 5 * 60 * 1000).toISOString())
        .select("title, body, link")
        .maybeSingle();
      if (!n) {
        return new Response(JSON.stringify({ sent: 0 }), {
          headers: { "Content-Type": "application/json", ...CORS_HEADERS },
        });
      }
      const { data: optedIn } = await supabase.from("profiles").select("id").eq("notify_staff_push", true);
      await Promise.all((optedIn || []).map((st: { id: string }) =>
        sendPushToUser(supabase, st.id, n.title, n.body || "", n.link || undefined, "pocket").catch(() => {})));
      return new Response(JSON.stringify({ sent: (optedIn || []).length }), {
        headers: { "Content-Type": "application/json", ...CORS_HEADERS },
      });
    } else if (event === "delivery_assigned") {
      // Push-only — resolves the driver straight from the job card itself
      // (same reasoning as tracking_started: this anon-key-authenticated
      // trigger call can't present a service-role credential, so it can't
      // be trusted to say who the driver is; worst case here is a harmless
      // "you've been assigned" ping to whoever a real jobCardId+leg says).
      const { data: jc } = await supabase
        .from("job_cards")
        .select("job_number, pickup_driver_id, return_driver_id")
        .eq("id", jobCardId)
        .maybeSingle();
      const driverId = leg === "pickup" ? jc?.pickup_driver_id : jc?.return_driver_id;
      if (!driverId) {
        return new Response(JSON.stringify({ sent: 0 }), {
          headers: { "Content-Type": "application/json", ...CORS_HEADERS },
        });
      }
      const legLabel = leg === "pickup" ? "رحلة ذهاب" : "رحلة عودة";
      const sent = await sendPushToUser(
        supabase,
        driverId,
        "🚗 توصيلة جديدة",
        `اتعينت عليك ${legLabel} — ${jc?.job_number || ""}`,
        "pocket://deliveries",
        "pocket",
      ).catch(() => ({ sent: 0 }));
      return new Response(JSON.stringify(sent), {
        headers: { "Content-Type": "application/json", ...CORS_HEADERS },
      });
    } else if (STAFF_EVENTS.has(event)) {
      const { data: staffList } = await supabase
        .from("profiles")
        .select("email")
        .eq("notify_email", true)
        .not("email", "is", null);
      recipients = [...new Set([...DEPARTMENT_EMAILS, ...(staffList || []).map((s: { email: string }) => s.email)])];

      // Opt-in push to SNDK Pocket (Profile → "إشعارات الشغل"), alongside
      // the emails. Awaited (an un-awaited promise can be cut off once the
      // function returns) but every failure is swallowed, so it never
      // stops the emails below.
      const ref = jobNumber || requestNumber || "";
      const staffPush: Record<string, [string, string]> = {
        new_booking: ["📅 حجز جديد", `${customerName || "عميل"} حجز موعد${appointmentDate ? ` — ${appointmentDate}` : ""}${serviceLabel ? `\n${String(serviceLabel).slice(0, 120)}` : ""}${customerNotes ? `\n📝 ${String(customerNotes).slice(0, 120)}` : ""}`],
        quotation_approved: ["✅ موافقة على عرض السعر", `${customerName || "العميل"} وافق — ${ref}`],
        payment_received: ["💰 دفعة جديدة", `${amountQAR != null ? `${amountQAR} ر.ق — ` : ""}${ref}`],
        payment_method_chosen: ["🧾 اختيار طريقة دفع", `بانتظار التحصيل — ${ref}`],
        part_request_created: ["🔩 طلب قطعة غيار جديد", ref],
        part_order_payment_method_chosen: ["🧾 اختيار طريقة دفع لقطعة غيار", `بانتظار التحصيل — ${ref}`],
        part_order_payment_received: ["💰 دفعة قطعة غيار", `${amountQAR != null ? `${amountQAR} ر.ق — ` : ""}${ref}`],
        wallet_topup_received: ["💳 شحن محفظة", `${customerName || "عميل"}${amountQAR != null ? ` — ${amountQAR} ر.ق` : ""}`],
      };
      // Where tapping the notification lands in SNDK Pocket.
      const pushUrl =
        event === "new_booking" ? "pocket://appointments"
        : event.startsWith("part_") && requestNumber ? `pocket://part/${encodeURIComponent(requestNumber)}`
        : jobNumber ? `pocket://job/${encodeURIComponent(jobNumber)}`
        : undefined;
      // Recorded in the staff notification feed (admin bell + popup); the
      // row's insert trigger sends the Pocket push. new_booking and
      // part_request_created are recorded by DB triggers on the rows
      // themselves, so they're skipped here to avoid duplicates.
      const push = staffPush[event];
      if (push && event !== "new_booking" && event !== "part_request_created") {
        try {
          await supabase.from("staff_notifications").insert({ event, title: push[0], body: push[1], link: pushUrl ?? null });
        } catch { /* best-effort */ }
      }

      if (event === "quotation_approved") {
        subject = bi(`✅ العميل ${customerName || ""} وافق على عرض السعر — ${jobNumber || ""}`, `Customer approved the quotation — ${jobNumber || ""}`);
        html = wrap(bi("تمت موافقة العميل على عرض السعر", "Customer Approved the Quotation"), [
          [bi("العميل", "Customer"), customerName],
          [bi("رقم أمر الشغل", "Job Number"), jobNumber],
        ]);
      } else if (event === "new_booking") {
        subject = bi(`📅 حجز موعد جديد — ${customerName || ""}`, `New appointment booking — ${customerName || ""}`);
        html = wrap(bi("حجز موعد جديد", "New Appointment Booking"), [
          [bi("العميل", "Customer"), esc(customerName)],
          [bi("نوع السيارة", "Car Type"), esc(carLabel)],
          [bi("الخدمة", "Service"), esc(serviceLabel)],
          [bi("التاريخ", "Date"), esc(appointmentDate)],
          [bi("الوقت", "Time"), esc(appointmentTime)],
          ...(customerNotes ? [[bi("ملاحظات العميل", "Customer Notes"), esc(customerNotes).replace(/\n/g, "<br>")] as [string, string]] : []),
        ]);
      } else if (event === "payment_received") {
        subject = bi(`💰 دفعة جديدة — ${jobNumber || ""}`, `New payment received — ${jobNumber || ""}`);
        html = wrap(bi("العميل دفع مبلغ عبر بوابة إلكترونية", "Customer paid via online gateway"), [
          [bi("العميل", "Customer"), customerName],
          [bi("رقم أمر الشغل", "Job Number"), jobNumber],
          [bi("المبلغ", "Amount"), amountQAR != null ? `${amountQAR} ر.ق / QAR` : ""],
          [bi("طريقة الدفع", "Payment Method"), bi(methodAr || "", methodEn || "")],
        ]);
      } else if (event === "payment_method_chosen") {
        subject = bi(`🧾 العميل اختار طريقة دفع — ${jobNumber || ""}`, `Customer chose a payment method — ${jobNumber || ""}`);
        const receiptNote = receiptUrl
          ? `<a href="${receiptUrl}" target="_blank" style="color:#8A1538;font-weight:700">${bi("عرض إيصال التحويل", "View transfer receipt")}</a>`
          : undefined;
        html = wrap(bi("العميل اختار طريقة دفع — بانتظار التحصيل", "Customer chose a payment method — awaiting collection"), [
          [bi("العميل", "Customer"), customerName],
          [bi("رقم أمر الشغل", "Job Number"), jobNumber],
          [bi("المبلغ المتوقع", "Amount Expected"), amountQAR != null ? `${amountQAR} ر.ق / QAR` : ""],
          [bi("طريقة الدفع المختارة", "Method Chosen"), bi(methodAr || "", methodEn || "")],
        ], receiptNote);
      } else if (event === "part_request_created") {
        subject = bi(`🔩 طلب قطعة غيار جديد — ${requestNumber || ""}`, `New spare part request — ${requestNumber || ""}`);
        html = wrap(bi("طلب قطعة غيار جديد", "New Spare Part Request"), [
          [bi("العميل", "Customer"), customerName],
          [bi("رقم الطلب", "Request Number"), requestNumber],
        ]);
      } else if (event === "part_order_payment_method_chosen") {
        subject = bi(`🧾 العميل اختار طريقة دفع لطلب قطعة — ${requestNumber || ""}`, `Customer chose a payment method for a part request — ${requestNumber || ""}`);
        const receiptNote = receiptUrl
          ? `<a href="${receiptUrl}" target="_blank" style="color:#8A1538;font-weight:700">${bi("عرض إيصال التحويل", "View transfer receipt")}</a>`
          : undefined;
        html = wrap(bi("العميل اختار طريقة دفع لطلب قطعة غيار — بانتظار التحصيل", "Customer chose a payment method for a part request — awaiting collection"), [
          [bi("العميل", "Customer"), customerName],
          [bi("رقم الطلب", "Request Number"), requestNumber],
          [bi("المبلغ المتوقع", "Amount Expected"), amountQAR != null ? `${amountQAR} ر.ق / QAR` : ""],
          [bi("طريقة الدفع المختارة", "Method Chosen"), bi(methodAr || "", methodEn || "")],
        ], receiptNote);
      } else if (event === "part_order_payment_received") {
        subject = bi(`💰 دفعة جديدة لطلب قطعة غيار — ${requestNumber || ""}`, `New part request payment received — ${requestNumber || ""}`);
        html = wrap(bi("العميل دفع مبلغ عبر بوابة إلكترونية لطلب قطعة غيار", "Customer paid via online gateway for a part request"), [
          [bi("العميل", "Customer"), customerName],
          [bi("رقم الطلب", "Request Number"), requestNumber],
          [bi("المبلغ", "Amount"), amountQAR != null ? `${amountQAR} ر.ق / QAR` : ""],
          [bi("طريقة الدفع", "Payment Method"), bi(methodAr || "", methodEn || "")],
        ]);
      } else if (event === "wallet_topup_received") {
        subject = bi(`💳 شحن محفظة جديد — ${customerName || ""}`, `New wallet top-up — ${customerName || ""}`);
        html = wrap(bi("عميل شحن محفظته عبر بوابة إلكترونية", "Customer topped up their wallet via online gateway"), [
          [bi("العميل", "Customer"), customerName],
          [bi("المبلغ", "Amount"), amountQAR != null ? `${amountQAR} ر.ق / QAR` : ""],
          [bi("طريقة الدفع", "Payment Method"), bi(methodAr || "", methodEn || "")],
        ]);
      }
    } else {
      return new Response(JSON.stringify({ error: "unknown event" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...CORS_HEADERS },
      });
    }

    if (!recipients.length) {
      return new Response(JSON.stringify({ sent: 0 }), {
        headers: { "Content-Type": "application/json", ...CORS_HEADERS },
      });
    }

    // Sent one at a time (not Promise.all) — Resend's free tier caps at 2 requests/sec,
    // and firing every recipient concurrently was tripping that limit. Also reports each
    // email's actual response rather than just whether the network call completed.
    const fromAddress = CUSTOMER_EVENTS.has(event) ? CUSTOMER_FROM_EMAIL : FROM_EMAIL;
    const attachments = invoicePdfBase64
      ? [{ filename: invoiceFilename || "invoice.pdf", content: invoicePdfBase64 }]
      : undefined;
    const results: { email: string; ok: boolean; status: number; body: string }[] = [];
    for (const email of recipients) {
      const resp = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: fromAddress, to: email, subject, html, ...(attachments ? { attachments } : {}) }),
      });
      const body = await resp.text();
      results.push({ email, ok: resp.ok, status: resp.status, body });
      await new Promise((r) => setTimeout(r, 550));
    }
    const sent = results.filter((r) => r.ok).length;
    return new Response(JSON.stringify({ sent, results }), {
      headers: { "Content-Type": "application/json", ...CORS_HEADERS },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...CORS_HEADERS },
    });
  }
});
