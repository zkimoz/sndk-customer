import React, { useState, useEffect, useLayoutEffect, useRef, useMemo } from 'react';
import { supabase } from './supabaseClient';
import { useJsApiLoader, GoogleMap, Marker, Polyline, OverlayView } from '@react-google-maps/api';
import {
  Settings, Search, ShieldCheck, PackageSearch, Sparkles, Car, Cog, Droplets,
  CheckCircle2, Loader2, Globe, Bell, Home, Plus, Phone,
  Menu, X, ChevronLeft, ChevronRight, ChevronDown, User, Calendar, CalendarPlus,
  Wrench, ArrowRight, Lock, LogOut, MapPin, Mail,
  ClipboardList, Package, ShoppingCart, Trash2, Upload, FileImage, Pencil, Check,
  Sun, Moon, Eye, EyeOff, PlayCircle, Wallet, AlertCircle, Download, HelpCircle, CreditCard, Star,
} from 'lucide-react';

// Re-runs `onChange` (usually a view's own `load`) whenever any row in the
// given table(s) changes on the server — lets a screen stay live instead of
// needing a manual page refresh to see a staff update (or the customer's
// own action from another tab/device). `onChange` is read through a ref so
// the subscription itself never needs to be torn down and recreated just
// because the view re-rendered with a fresh closure.
function useLiveTables(tables, onChange, enabled = true) {
  const onChangeRef = useRef(onChange);
  useEffect(() => { onChangeRef.current = onChange; });
  const key = tables.join(',');
  useEffect(() => {
    if (!enabled) return;
    const channel = supabase.channel(`live_${key}_${Math.random().toString(36).slice(2, 9)}`);
    tables.forEach(table => {
      channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => onChangeRef.current());
    });
    channel.subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [enabled, key]);
}

// True transparent background (not a white box) — MOV/HEVC first for
// Safari, which will otherwise pick the WebM source below (it has some
// baseline VP9 playback but ignores its alpha channel, so the green
// screen never gets removed) since <video> picks the first source it can
// play at all, alpha or not. Chrome/Firefox/Edge can't play HEVC in
// <video> and fall through to the WebM/VP9 source correctly.
// Replaces the old logo-animated.gif everywhere it appeared.
function AnimatedLogo({ className, style, onClick }) {
  return (
    <video className={className} style={onClick ? { ...style, cursor:'pointer' } : style} onClick={onClick}
      autoPlay loop muted playsInline disablePictureInPicture>
      <source src="/logo-alpha.mov" type="video/mp4; codecs=hvc1"/>
      <source src="/logo-alpha.webm" type="video/webm"/>
    </video>
  );
}

// ── Translations ───────────────────────────────────────────────────────
const T = {
  ar: {
    appName:'سندك', tagline:'خدمة VIP لسيارتك',
    ourServices:'خدماتنا',
    steps:['الخدمة','بياناتك','الموعد','التأكيد'],
    selectServiceSub:'اختر نوع الخدمة التي تحتاجها',
    yourDetails:'بياناتك والسيارة',
    fullName:'الاسم بالكامل', fullNamePh:'اكتب اسمك بالكامل',
    phone:'رقم الجوال', phoneHint:'8 أرقام',
    phoneError:'يجب أن يكون 8 أرقام بالضبط',
    carBrand:'نوع السيارة', selectBrand:'اختر النوع',
    carCategory:'الفئة', selectCategory:'اختر الفئة',
    carYear:'سنة الموديل', yearHint:'4 أرقام',
    carRegistration:'صورة الاستمارة', carRegistrationRequired:'صورة الاستمارة مطلوبة لتسجيل سيارة جديدة',
    pickTime:'اختر موعدك', date:'التاريخ', selectTime:'اختر وقتاً',
    notes:'شكاوى وملاحظات إضافية عن السيارة', notesPh:'اكتب أي عطل أو شكوى أو ملاحظة عن سيارتك...',
    reviewTitle:'مراجعة وتأكيد',
    customer:'العميل', car:'السيارة', service:'الخدمة', apptLabel:'الموعد',
    confirm:'تأكيد الحجز', confirming:'جاري الحجز...',
    edit:'تعديل',
    successTitle:'تم الحجز!', successMsg:'سنتواصل معك قريباً لتأكيد الموعد.',
    backHome:'حجز جديد',
    next:'التالي', back:'رجوع',
    errorMsg:'حدث خطأ، حاول مرة أخرى',
    navHome:'الرئيسية', navServices:'الخدمات', navContact:'تواصل معنا وتعرف علينا', navMore:'المزيد', navProfile:'حسابي',
    bookNow:'احجز الآن',
    switchLang:'EN',
    greeting:'مرحباً بك في سندك', greetingSub:'خدمة سيارات VIP في قطر',
    signIn:'تسجيل الدخول', signUp:'إنشاء حساب', signOut:'تسجيل الخروج',
    email:'البريد الإلكتروني', emailPh:'example@email.com',
    password:'كلمة المرور', passwordPh:'كلمة مرور قوية',
    noAccount:'ليس لديك حساب؟', hasAccount:'لديك حساب بالفعل؟',
    confirmEmailMsg:'تم إرسال رسالة تفعيل إلى بريدك الإلكتروني. يُرجى تفقّد صندوق الوارد، وفي حال عدم وصولها يُرجى التحقق من مجلد البريد غير المرغوب فيه (Junk / Spam).',
    emailConfirmedMsg:'تم تفعيل بريدك الإلكتروني بنجاح، مرحباً بك في سندك!',
    myAccount:'حسابي', authError:'خطأ في البريد أو كلمة المرور', phoneAlreadyUsed:'رقم الجوال هذا مسجل بحساب آخر بالفعل',
    emailAlreadyUsed:'هذا البريد الإلكتروني مسجل بالفعل — يرجى إعادة تعيين كلمة المرور', resetPasswordCta:'إعادة تعيين كلمة المرور',
    forgotPw:'نسيت كلمة المرور؟',
    forgotTitle:'استرجاع كلمة المرور',
    forgotByEmail:'عن طريق الإيميل',
    forgotByPhone:'عن طريق رقم الموبيل',
    forgotSend:'إرسال رابط الاسترجاع',
    forgotSent:'تم الإرسال!',
    forgotSentSub:'تحقق من بريدك الإلكتروني — أرسلنا إليك رابط إعادة تعيين كلمة المرور.',
    forgotPhoneCheck:'تم التحقق من رقمك — أدخل الإيميل المسجل مع الحساب',
    forgotPhoneNotFound:'الرقم غير موجود. تحقق من الرقم أو تواصل مع الدعم.',
    forgotBack:'العودة لتسجيل الدخول',
    newPwTitle:'تعيين كلمة مرور جديدة',
    newPwLabel:'كلمة المرور الجديدة',
    newPwConfirm:'تأكيد كلمة المرور',
    newPwSave:'حفظ كلمة المرور',
    newPwDone:'تم تعيين كلمة المرور الجديدة بنجاح!',
    pwNoMatch:'كلمتا المرور غير متطابقتين',
    loggedAs:'مرحباً،',
    bookRequiresLogin:'يجب تسجيل الدخول أولاً للحجز',
    bookRequiresLoginSub:'أنشئ حسابك أو سجّل دخولك لتحجز خدمتك بسهولة',
    loginToBook:'سجّل دخولك للحجز',
    createAccountToBook:'أنشئ حساباً للحجز',
    // Services page
    allServices:'جميع الخدمات',
    subServices:'الخدمات الفرعية',
    bookService:'احجز هذه الخدمة',
    browseFreely:'تصفح بدون حساب',
    // Profile page
    myProfile:'ملف حسابي',
    myInfo:'بياناتي الشخصية',
    myCars:'سياراتي',
    myHistory:'تاريخ الصيانات',
    noCars:'لا توجد سيارات مرتبطة بحسابك بعد',
    noHistory:'لا توجد صيانات مسجلة لهذه السيارة',
    profileZone:'المنطقة', profileStreet:'الشارع', profileBuilding:'المبنى',
    historyDoneAtSndk:'عند سندك', historyExternal:'ورشة خارجية',
    historyStatus:'الحالة', historyDate:'التاريخ', historyService:'الخدمة',
    carVin:'الشاصي', carPlate:'اللوحة', carModel:'الموديل',
    apptPending:'قيد الانتظار', apptConfirmed:'مؤكد', apptInProgress:'في الورشة',
    apptCompleted:'مكتمل', apptCancelled:'ملغي',
    apptCancelBtn:'إلغاء الموعد', apptCancelConfirm:'هل تريد إلغاء هذا الموعد؟ لا يمكن التراجع.',
    apptCancelledBy:'تم الإلغاء',
    // Profile edit
    prof_edit:'تعديل بياناتي', prof_save:'حفظ التغييرات', prof_cancel:'إلغاء',
    prof_name:'الاسم الكامل', prof_phone:'رقم الجوال',
    prof_addr:'العنوان (اختياري)', prof_zone:'رقم المنطقة (Zone)',
    prof_street:'رقم الشارع', prof_building:'رقم المبنى',
    prof_save_ok:'✅ تم حفظ بياناتك',
    // Add car
    prof_add_car:'إضافة سيارة',
    prof_car_type:'نوع السيارة (الماركة)', prof_car_type_ph:'مثال: تويوتا، نيسان...',
    prof_car_cat:'الفئة', prof_car_cat_ph:'سيدان، SUV، بيك أب...',
    prof_car_year:'سنة الموديل', prof_car_year_ph:'2020',
    prof_plate:'رقم اللوحة', prof_plate_ph:'ادخل رقم لوحة السيارة',
    prof_chassis:'رقم الشاصيه', prof_chassis_ph:'ادخل رقم الشاصية للسيارة',
    prof_registration:'صورة الاستمارة (اختياري)',
    prof_reg_upload:'اضغط لرفع صورة الاستمارة', prof_reg_view:'عرض الاستمارة',
    prof_add_car_btn:'إضافة السيارة', prof_add_car_ok:'✅ تمت إضافة السيارة',
    prof_edit_car:'تعديل بيانات السيارة', prof_save_car:'حفظ التعديلات', prof_cancel_edit:'إلغاء',
    // Booking – car step (logged-in)
    yourCar:'اختر سيارتك', selectYear:'اختر السنة',
    changeCar:'تغيير', addCarNew:'إضافة سيارة جديدة',
    backToCars:'العودة لسياراتي', loadingCars:'جاري تحميل سياراتك...',
    noCarsYet:'لا توجد سيارات — أضف سيارتك للمتابعة',
    // My Orders page
    navOrders:'طلباتي',
    myOrders:'طلباتي',
    ordAppts:'المواعيد',
    ordParts:'طلبات القطع',
    ordNoAppts:'لا توجد مواعيد مسجلة بعد',
    ordNoParts:'لا توجد طلبات قطع غيار بعد',
    ordSignIn:'سجّل دخولك لعرض حجوزاتك وطلباتك',
    ordTotal:'الإجمالي',
    ordStDraft:'مسودة',
    ordStPending:'قيد المراجعة',
    ordStSourcing:'جاري التوفير',
    ordStReady:'جاهز',
    ordStDelivered:'تم التسليم',
    ordStCancelled:'ملغي',
    ordLoading:'جاري تحميل طلباتك...',
    ordQar:'ر.ق',
    // Cart
    cartAdd:'+ أضف',
    cartAdded:'✓ مضاف',
    cartBook:'احجز الكل',
    cartCount:'خدمات في السلة',
    cartEmpty:'اختر خدمة للبدء',
    cartServices:'خدمة مختارة',
    ordPayReq:'ادفع الآن',
    pmPayRemaining:'ادفع المتبقي',
    pmModalTitle:'اختر طريقة الدفع', pmModalSub:'اختر الطريقة التي تفضّل الدفع بها',
    pmModalEmpty:'لا توجد طرق دفع متاحة حاليًا', pmModalConfirm:'تأكيد',
    pmWalletTitle:'الدفع من المحفظة', pmWalletBalance:'رصيدك المتاح',
    pmWalletButton:'ادفع من المحفظة', pmWalletPaying:'جاري الدفع...',
    pmWalletOr:'أو اختر طريقة أخرى للمتبقي',
    rfAlreadyFixedTitle:'هل قمت بإصلاح هذه الخدمة بالفعل؟', rfAddQuoteTitle:'هل تريد إضافة عرض سعر لهذه الخدمة إلى طلبك الجديد؟',
    rfYes:'نعم', rfNo:'لا',
    pmReceiptUpload:'ارفع صورة أو ملف PDF لإيصال التحويل', pmReceiptHint:'مطلوب رفع إيصال التحويل قبل التأكيد',
    ordPayPending:'بانتظار التأكيد ⏳',
    ordPaid:'تم الدفع ✓',
    ordPartsLabel:'قطع الغيار',
    ordLaborLabel:'مصنعيات / شغل اليد',
    ordPayParts:'ادفع القطع',
    ordPayLabor:'ادفع المصنعيات',
    ordPayLaborHint:'متاح بعد دفع القطع واكتمال الطلب',
    // Quotation approval
    quotPending:'عرض سعر بانتظار موافقتك',
    quotApproveBtn:'موافق على عرض السعر',
    quotApproveConfirm:'هل توافق على عرض السعر؟ بعد الموافقة سيبدأ فريقنا في استيراد القطع والعمل.',
    quotApproved:'✅ تمت الموافقة على عرض السعر',
    quotApprovedLabel:'تمت الموافقة',
    quotTotal:'إجمالي عرض السعر',
    // Job card statuses
    jc_waiting:'قيد الانتظار',
    jc_confirmed:'تم تأكيد الموعد',
    jc_en_route:'فريقنا في الطريق إليك',
    jc_car_received:'تم استلام السيارة',
    jc_at_workshop:'وصلت السيارة للورشة',
    jc_temp_returned:'أُعيدت السيارة إلى العميل مؤقتاً',
    jc_inspecting:'جاري فحص السيارة وتجهيز عرض السعر',
    jc_in_maintenance:'السيارة تحت الصيانة',
    jc_maintenance_done:'تم الانتهاء من أعمال الصيانة',
    jc_washing:'السيارة في الغسيل',
    jc_awaiting_invoice:'في انتظار إصدار الفاتورة',
    jc_returning:'السيارة في طريقها للعودة',
    jc_delivered:'تم تسليم السيارة',
    // Parts-only job cards (auto-opened for a standalone paid spare-parts
    // request) reuse the same job_status key values but no car is involved,
    // so they get their own wording for the same 3 keys.
    jc_parts_waiting:'جاري تجهيز القطعة',
    jc_parts_confirmed:'جاهزة للتسليم',
    jc_parts_delivered:'تم تسليم القطعة',
    jc_number:'أمر الشغل',
  },
  en: {
    appName:'SNDK', tagline:'Your VIP Car Service',
    ourServices:'Our Services',
    steps:['Service','Details','Schedule','Confirm'],
    selectServiceSub:'Choose the type of service you need',
    yourDetails:'Your Details & Car',
    fullName:'Full Name', fullNamePh:'Enter your full name',
    phone:'Phone Number', phoneHint:'8 digits',
    phoneError:'Must be exactly 8 digits',
    carBrand:'Car Brand', selectBrand:'Select Brand',
    carCategory:'Category', selectCategory:'Select Category',
    carYear:'Model Year', yearHint:'4 digits',
    carRegistration:'Registration Card', carRegistrationRequired:'Registration card is required to register a new car',
    pickTime:'Choose Appointment', date:'Date', selectTime:'Select a Time',
    notes:'Complaints & Additional Notes About the Car', notesPh:'Describe any issue, complaint, or note about your car...',
    reviewTitle:'Review & Confirm',
    customer:'Customer', car:'Car', service:'Service', apptLabel:'Appointment',
    confirm:'Confirm Booking', confirming:'Booking...',
    edit:'Edit',
    successTitle:'Booking Confirmed!', successMsg:'We will contact you soon to confirm your appointment.',
    backHome:'New Booking',
    next:'Next', back:'Back',
    errorMsg:'An error occurred, please try again',
    navHome:'Home', navServices:'Services', navContact:'Contact & About Us', navMore:'More', navProfile:'My Account',
    bookNow:'Book Now',
    switchLang:'عربي',
    greeting:'Welcome to SNDK', greetingSub:"Qatar's VIP Car Service",
    signIn:'Sign In', signUp:'Sign Up', signOut:'Sign Out',
    email:'Email', emailPh:'example@email.com',
    password:'Password', passwordPh:'Strong password',
    noAccount:"Don't have an account?", hasAccount:'Already have an account?',
    confirmEmailMsg:'A confirmation email has been sent to your inbox. Please check your inbox, and if you don’t see it, check your Junk/Spam folder.',
    emailConfirmedMsg:'Your email has been confirmed successfully — welcome to SNDK!',
    myAccount:'My Account', authError:'Invalid email or password', phoneAlreadyUsed:'This phone number is already registered to another account',
    emailAlreadyUsed:'This email is already registered — please reset your password', resetPasswordCta:'Reset Password',
    forgotPw:'Forgot password?',
    forgotTitle:'Reset Password',
    forgotByEmail:'Via Email',
    forgotByPhone:'Via Phone Number',
    forgotSend:'Send Reset Link',
    forgotSent:'Sent!',
    forgotSentSub:'Check your inbox — a password reset link has been sent.',
    forgotPhoneCheck:'Phone verified — enter the email linked to this account',
    forgotPhoneNotFound:'Number not found. Check the number or contact support.',
    forgotBack:'Back to Sign In',
    newPwTitle:'Set New Password',
    newPwLabel:'New Password',
    newPwConfirm:'Confirm Password',
    newPwSave:'Save Password',
    newPwDone:'Password updated successfully!',
    pwNoMatch:'Passwords do not match',
    loggedAs:'Welcome,',
    bookRequiresLogin:'Sign in to book your appointment',
    bookRequiresLoginSub:'Create an account or sign in to easily book your service',
    loginToBook:'Sign In to Book',
    createAccountToBook:'Create Account to Book',
    allServices:'All Services',
    subServices:'Sub Services',
    bookService:'Book This Service',
    browseFreely:'Browse without account',
    myProfile:'My Profile',
    myInfo:'Personal Info',
    myCars:'My Cars',
    myHistory:'Maintenance History',
    noCars:'No cars linked to your account yet',
    noHistory:'No maintenance records for this car',
    profileZone:'Zone', profileStreet:'Street', profileBuilding:'Building',
    historyDoneAtSndk:'At SNDK', historyExternal:'External Workshop',
    historyStatus:'Status', historyDate:'Date', historyService:'Service',
    carVin:'VIN', carPlate:'Plate', carModel:'Model',
    apptPending:'Pending', apptConfirmed:'Confirmed', apptInProgress:'In Progress',
    apptCompleted:'Completed', apptCancelled:'Cancelled',
    apptCancelBtn:'Cancel Appointment', apptCancelConfirm:'Cancel this appointment? This cannot be undone.',
    apptCancelledBy:'Cancelled',
    // Profile edit
    prof_edit:'Edit My Profile', prof_save:'Save Changes', prof_cancel:'Cancel',
    prof_name:'Full Name', prof_phone:'Phone Number',
    prof_addr:'Address (Optional)', prof_zone:'Zone Number',
    prof_street:'Street Number', prof_building:'Building Number',
    prof_save_ok:'✅ Profile saved',
    // Add car
    prof_add_car:'Add Car',
    prof_car_type:'Car Type (Brand)', prof_car_type_ph:'e.g. Toyota, Nissan...',
    prof_car_cat:'Category', prof_car_cat_ph:'Sedan, SUV, Pickup...',
    prof_car_year:'Model Year', prof_car_year_ph:'2020',
    prof_plate:'Plate Number', prof_plate_ph:'Enter plate number',
    prof_chassis:'Chassis Number', prof_chassis_ph:'Enter chassis number',
    prof_registration:'Registration Card (optional)',
    prof_reg_upload:'Tap to upload registration card', prof_reg_view:'View Registration',
    prof_add_car_btn:'Add Car', prof_add_car_ok:'✅ Car added',
    prof_edit_car:'Edit Car Details', prof_save_car:'Save Changes', prof_cancel_edit:'Cancel',
    // Booking – car step (logged-in)
    yourCar:'Select Your Car', selectYear:'Select Year',
    changeCar:'Change', addCarNew:'Add New Car',
    backToCars:'Back to My Cars', loadingCars:'Loading your cars...',
    noCarsYet:'No cars yet — add your car to continue',
    // My Orders page
    navOrders:'My Orders',
    myOrders:'My Orders',
    ordAppts:'Appointments',
    ordParts:'Parts Orders',
    ordNoAppts:'No appointments yet',
    ordNoParts:'No parts orders yet',
    ordSignIn:'Sign in to view your bookings and orders',
    ordTotal:'Total',
    ordStDraft:'Draft',
    ordStPending:'Under Review',
    ordStSourcing:'Sourcing',
    ordStReady:'Ready',
    ordStDelivered:'Delivered',
    ordStCancelled:'Cancelled',
    ordLoading:'Loading your orders...',
    ordQar:'QAR',
    // Cart
    cartAdd:'+ Add',
    cartAdded:'✓ Added',
    cartBook:'Book All',
    cartCount:'services in cart',
    cartEmpty:'Choose a service to start',
    cartServices:'selected',
    ordPayReq:'Pay Now',
    pmPayRemaining:'Pay Remaining',
    pmModalTitle:'Choose a Payment Method', pmModalSub:'Pick how you\'d like to pay',
    pmModalEmpty:'No payment methods available right now', pmModalConfirm:'Confirm',
    pmWalletTitle:'Pay from Wallet', pmWalletBalance:'Your available balance',
    pmWalletButton:'Pay from wallet', pmWalletPaying:'Paying...',
    pmWalletOr:'Or choose another method for the rest',
    rfAlreadyFixedTitle:'Did you already get this service fixed?', rfAddQuoteTitle:'Add a quotation for this service to your new request?',
    rfYes:'Yes', rfNo:'No',
    pmReceiptUpload:'Upload a photo or PDF of the transfer receipt', pmReceiptHint:'The transfer receipt is required before confirming',
    ordPayPending:'Awaiting Confirmation ⏳',
    ordPaid:'Paid ✓',
    ordPartsLabel:'Parts',
    ordLaborLabel:'Labor / Work',
    ordPayParts:'Pay for Parts',
    ordPayLabor:'Pay for Labor',
    ordPayLaborHint:'Available after parts payment and order completion',
    // Quotation approval
    quotPending:'Quotation awaiting your approval',
    quotApproveBtn:'Approve Quotation',
    quotApproveConfirm:'Approve this quotation? Our team will start sourcing parts and working.',
    quotApproved:'✅ Quotation approved',
    quotApprovedLabel:'Approved',
    quotTotal:'Quotation Total',
    // Job card statuses
    jc_waiting:'Waiting',
    jc_confirmed:'Confirmed',
    jc_en_route:'Team En Route',
    jc_car_received:'Car Received',
    jc_at_workshop:'At Workshop',
    jc_temp_returned:'Car Temporarily Returned to You',
    jc_inspecting:'Inspecting Car & Preparing Quotation',
    jc_in_maintenance:'Under Maintenance',
    jc_maintenance_done:'Maintenance Done',
    jc_washing:'Car Washing',
    jc_awaiting_invoice:'Awaiting Invoice',
    jc_returning:'Car Returning',
    jc_delivered:'Delivered',
    jc_parts_waiting:'Preparing the part',
    jc_parts_confirmed:'Ready for pickup/delivery',
    jc_parts_delivered:'Part delivered',
    jc_number:'Job Card',
  },
};

// ── Job Status Colors ──────────────────────────────────────────────────
const JC_STATUS_COLOR = {
  waiting:'#94a3b8', confirmed:'#3b82f6', en_route:'#8b5cf6',
  car_received:'#f97316', at_workshop:'#eab308', temp_returned:'#64748b', inspecting:'#0d9488', in_maintenance:'#ef4444',
  maintenance_done:'#22c55e', washing:'#06b6d4', awaiting_invoice:'#a855f7',
  returning:'#f59e0b', delivered:'#16a34a',
};
const JOB_STATUS_ORDER = ['waiting','confirmed','en_route','car_received','at_workshop','temp_returned','inspecting','in_maintenance','maintenance_done','washing','awaiting_invoice','returning','delivered'];
// A job card auto-opened for a standalone paid spare-parts request
// (job_cards.is_parts_only) never has a car coming in — reuses the same
// job_status key values ('waiting'/'confirmed'/'delivered') but with their
// own parts-flavored labels (jc_parts_* in T) and a much shorter sequence.
const PARTS_ONLY_JOB_STATUS_ORDER = ['waiting','confirmed','delivered'];

// Spare-parts status shown to the customer next to the main job status —
// separate from order.status's broader lifecycle values (draft/pending/etc.),
// only these two are staff-settable now.
const PARTS_STATUS_LABEL = {
  pending:     { ar:'في انتظار موافقة العميل', en:'Awaiting customer approval' },
  sourcing:    { ar:'جاري تجهيز قطع الغيار', en:'Preparing parts' },
  unavailable: { ar:'تم طلب قطع الغيار الغير متاحة', en:'Unavailable parts ordered' },
  ready:       { ar:'تم تسليم قطع الغيار للورشة', en:'Parts delivered to workshop' },
};
const PARTS_STATUS_COLOR = { pending:'#60a5fa', sourcing:'#eab308', unavailable:'#f97316', ready:'#22c55e' };

// A fully-rejected quotation (whether the customer rejected everything
// themselves in the app, or staff recorded a phone rejection) leaves
// job_status frozen wherever it happened to be — misleading, since e.g.
// "At Workshop" no longer describes what actually happened. Every status
// display checks this and shows a dedicated label instead, same override
// pattern already used for "Unavailable parts".
const REJECTED_ALL_LABEL = { ar:'العميل رفض كل الخدمات', en:'Customer rejected all services' };
const REJECTED_ALL_COLOR = '#ef4444';
// Set by staff on the admin side (replaces what used to be a hard delete —
// see sndk-admin's rejectAndCloseJobCard) rather than anything the customer
// did themselves, hence its own label instead of reusing REJECTED_ALL_LABEL.
const JOB_REJECTED_CLOSED_LABEL = { ar:'تم إغلاق الطلب', en:'Request Closed' };
const rejectedAllOverride = (order) => !!(order?.customer_rejected &&
  (Number(order?.total_parts_price || 0) + Number(order?.total_labor_price || 0)) <= 0.001);

// Entries written by database triggers use Postgres' text format
// ("2026-10-22 19:15:19.659128+00"), which Safari can't parse ("Invalid
// Date" on iPhones). Normalised to ISO ("2026-10-22T19:15:19.659+00:00").
const normalizeTs = (ts) => {
  if (!ts) return null;
  let s = String(ts).trim().replace(' ', 'T');
  s = s.replace(/(\.\d{3})\d+/, '$1');
  s = s.replace(/(T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?[+-]\d{2})$/, '$1:00');
  return Number.isNaN(new Date(s).getTime()) ? null : s;
};

const getStatusTimes = (history, statusKey) => {
  if (!Array.isArray(history)) return null;
  // Latest visit to this status (a job card can go back a step and return).
  let idx = -1;
  for (let i = history.length - 1; i >= 0; i--) if (history[i].status === statusKey) { idx = i; break; }
  if (idx === -1) return null;
  return { start: normalizeTs(history[idx].at), end: normalizeTs(history[idx+1]?.at) };
};

// Read-only status timeline shown to the customer — mirrors the staff view,
// including when each stage started/ended so the customer can see exactly
// when they placed the request, not just where things stand right now.
const isImageUrl = (url) => /\.(jpe?g|png|gif|webp|heic|heif)(\?|$)/i.test(url || '');

// Storage URLs are cross-origin, so a plain <a download> gets ignored by the
// browser and just navigates to the file — fetching it as a blob first and
// downloading that forces an actual save instead of a tab navigation.
const downloadMedia = async (url, filename) => {
  try {
    const resp = await fetch(url);
    const blob = await resp.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(blobUrl);
  } catch {
    window.open(url, '_blank');
  }
};

const copyText = (text, isRtl) => {
  (navigator.clipboard?.writeText(text) || Promise.reject()).catch(() => {
    window.prompt(isRtl ? 'انسخ النص:' : 'Copy the text:', text);
  });
};

// Pulls the transfer number out of a manual-payment note (e.g. "...to
// CR-244788 under the name...") so it can be shown bigger/bold and copied on
// its own — the note itself stays a single free-text field staff edit as one
// sentence, so this is a display-time split rather than a separate DB column.
const extractNoteNumber = (text) => {
  const m = /\d{4,}/.exec(text || '');
  if (!m) return null;
  return { before: text.slice(0, m.index), number: m[0], after: text.slice(m.index + m[0].length) };
};

const JobStatusVideoBlock = ({ videos, isRtl, jcId, videoKeyPrefix, openVideoId, setOpenVideoId, fg, txt }) => {
  // One toggle for the whole batch instead of every photo/video getting its
  // own always-visible row — a job card with several reception or workshop
  // clips was filling the page before a customer even scrolled to the
  // status itself. Collapsed by default; each item inside still opens its
  // own player independently via openVideoId, same as before.
  const [collapseOpen, setCollapseOpen] = useState(false);
  if (!videos.length) return null;
  const collapseLabel = videoKeyPrefix === 'reception'
    ? (isRtl ? `مشاهدة ملفات الاستلام (${videos.length})` : `View reception media (${videos.length})`)
    : (isRtl ? `مشاهدة ملفات الورشة (${videos.length})` : `View workshop media (${videos.length})`);
  return (
    <div className="mr-6 mt-1 mb-2 space-y-2">
      <button onClick={() => setCollapseOpen(v => !v)}
        className="flex items-center gap-2 w-full px-3 py-2 rounded-xl transition-all active:scale-[0.99]"
        style={{ background:'rgba(0,0,0,0.10)', border:`1px solid ${fg}50` }}>
        <PlayCircle size={14} style={{ color:fg }}/>
        <span className="flex-1 text-start text-sm font-bold" style={{ color:txt }}>{collapseLabel}</span>
        <ChevronDown size={14} style={{ color:txt, transform: collapseOpen ? 'rotate(180deg)' : 'none', transition:'transform 0.2s' }}/>
      </button>
      {collapseOpen && videos.map((url, idx) => {
        const videoId = `${jcId}-${videoKeyPrefix}-${idx}`;
        const isOpen = openVideoId === videoId;
        const isImg = isImageUrl(url);
        const label = videoKeyPrefix === 'reception'
          ? (isImg ? (isRtl ? `صورة الاستلام ${idx + 1}` : `Reception Photo ${idx + 1}`) : (isRtl ? `فيديو الاستلام ${idx + 1}` : `Reception Video ${idx + 1}`))
          : (isImg ? (isRtl ? `صورة ملاحظات الورشة ${idx + 1}` : `Workshop Notes Photo ${idx + 1}`) : (isRtl ? `فيديو ملاحظات في السيارة ${idx + 1}` : `Car Notes Video ${idx + 1}`));
        const ext = /\.([a-zA-Z0-9]{2,5})(\?|$)/.exec(url || '')?.[1] || (isImg ? 'jpg' : 'mp4');
        return (
          <div key={idx}>
            <div className="flex items-center gap-2 w-full px-3 py-2 rounded-xl" style={{ background:'rgba(0,0,0,0.10)', border:`1px solid ${fg}50` }}>
              <span className="flex-1 min-w-0 text-sm font-bold truncate" style={{ color:txt }}>{isImg ? '🖼️' : '🎥'} {label}</span>
              <button onClick={() => setOpenVideoId(id => id === videoId ? null : videoId)}
                className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-black flex-shrink-0 transition-all active:scale-95"
                style={{ background:fg, color:'#111111' }}>
                {isImg ? <FileImage size={13}/> : <PlayCircle size={13}/>}
                <span className="hidden sm:inline">{isImg ? (isRtl?'اضغط لمشاهدة الصورة':'Click to view photo') : (isRtl ? 'اضغط لمشاهدة الفيديو' : 'Click to watch video')}</span>
                <span className="sm:hidden">{isImg ? (isRtl?'مشاهدة':'View') : (isRtl ? 'مشاهدة' : 'Watch')}</span>
              </button>
              <button onClick={() => downloadMedia(url, `${label}.${ext}`)}
                title={isRtl?'تحميل':'Download'}
                className="flex items-center justify-center w-8 h-8 rounded-lg flex-shrink-0 transition-all active:scale-95"
                style={{ background:'rgba(255,255,255,0.08)', color:txt, border:`1px solid ${fg}40` }}>
                <Download size={14}/>
              </button>
            </div>
            {isOpen && (
              isImg
                ? <img src={url} alt="" className="w-full rounded-xl mt-1" style={{ maxHeight:300, objectFit:'contain' }}/>
                : <video src={url} controls autoPlay className="w-full rounded-xl mt-1" style={{ maxHeight:220 }}/>
            )}
          </div>
        );
      })}
    </div>
  );
};

const JobStatusTimeline = ({ jobCard, isRtl, tr, textColor, mutedColor, fg, receptionVideos = [], workshopVideos = [], openVideoId, setOpenVideoId, partsOverride = false, rejectedOverride = false }) => {
  const isPartsOnly = !!jobCard.is_parts_only;
  const statusOrder = isPartsOnly ? PARTS_ONLY_JOB_STATUS_ORDER : JOB_STATUS_ORDER;
  const currentIdx = statusOrder.indexOf(jobCard.job_status);
  const fmtDT = iso => iso ? new Date(iso).toLocaleString(isRtl?'ar-QA':'en-QA', { dateStyle:'short', timeStyle:'short' }) : '';
  // Staff rejected-and-closed this job card (see sndk-admin's
  // rejectAndCloseJobCard) — job_status isn't one of JOB_STATUS_ORDER's
  // steps, so without this it'd render as a blank, stuck timeline instead
  // of explaining what happened.
  if (jobCard.job_status === 'rejected_closed') {
    return (
      <div className="flex items-start gap-2.5 px-2 py-1.5 rounded-lg" style={{ background:`${REJECTED_ALL_COLOR}18` }}>
        <span className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background:REJECTED_ALL_COLOR }}/>
        <span className="block text-sm font-bold" style={{ color:REJECTED_ALL_COLOR }}>{isRtl ? JOB_REJECTED_CLOSED_LABEL.ar : JOB_REJECTED_CLOSED_LABEL.en}</span>
      </div>
    );
  }
  // A full rejection takes precedence over every other override — nothing
  // else about the quotation's progress matters once there's nothing left
  // to do it on.
  if (rejectedOverride) {
    return (
      <div className="flex items-start gap-2.5 px-2 py-1.5 rounded-lg" style={{ background:`${REJECTED_ALL_COLOR}18` }}>
        <span className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background:REJECTED_ALL_COLOR }}/>
        <span className="block text-sm font-bold" style={{ color:REJECTED_ALL_COLOR }}>{isRtl ? REJECTED_ALL_LABEL.ar : REJECTED_ALL_LABEL.en}</span>
      </div>
    );
  }
  // "Unavailable parts ordered" takes over as the whole displayed status —
  // this replaces the step timeline entirely instead of just highlighting a
  // step in it. Reverts to the normal timeline the moment the order's
  // status moves off "unavailable".
  if (partsOverride) {
    const color = PARTS_STATUS_COLOR.unavailable;
    return (
      <div className="flex items-start gap-2.5 px-2 py-1.5 rounded-lg" style={{ background:`${color}18` }}>
        <span className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background:color }}/>
        <span className="block text-sm font-bold" style={{ color }}>{isRtl ? PARTS_STATUS_LABEL.unavailable.ar : PARTS_STATUS_LABEL.unavailable.en}</span>
      </div>
    );
  }
  return (
    <div className="space-y-1">
      {statusOrder.map((key, idx) => {
        const isCurrent = key === jobCard.job_status;
        const isDone = idx < currentIdx;
        const color = JC_STATUS_COLOR[key];
        const times = getStatusTimes(jobCard.status_history, key);
        if (!times && !isCurrent) return null; // hide stages not reached yet
        return (
          <React.Fragment key={key}>
            <div className="flex items-start gap-2.5 px-2 py-1.5 rounded-lg" style={isCurrent?{background:`${color}18`}:{}}>
              <span className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: isDone||isCurrent?color:'#94a3b850' }}>
                {isDone && <Check size={9} color="#fff"/>}
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-bold" style={{ color: isCurrent?color:textColor }}>{tr[isPartsOnly ? `jc_parts_${key}` : `jc_${key}`]||key}</span>
                {times && (
                  <span className="block text-[11px] mt-0.5" style={{ color:mutedColor }}>
                    {fmtDT(times.start)}{times.end ? ` → ${fmtDT(times.end)}` : ` — ${isRtl?'الحالة الحالية':'current'}`}
                  </span>
                )}
              </span>
            </div>
            {key === 'car_received' && (
              <JobStatusVideoBlock videos={receptionVideos} isRtl={isRtl} jcId={jobCard.id} videoKeyPrefix="reception"
                openVideoId={openVideoId} setOpenVideoId={setOpenVideoId} fg={fg} txt={textColor}/>
            )}
            {key === 'at_workshop' && (
              <JobStatusVideoBlock videos={workshopVideos} isRtl={isRtl} jcId={jobCard.id} videoKeyPrefix="workshop"
                openVideoId={openVideoId} setOpenVideoId={setOpenVideoId} fg={fg} txt={textColor}/>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};


// ── Order details redesign (light, layered "3D" section cards) ──────────
// Light palette the expanded order body renders with — the existing blocks
// read their colors from `cc`, so shadowing it with this keeps them legible
// on the new white section cards without touching each block's logic.
const ORDER_LIGHT_CC = { bg:'#ffffff', ic:'rgba(114,47,55,0.08)', fg:'#722F37', txt:'#1f2937', sub:'#6b7280', div:'#ece7df' };
const ORDER_CARD_STYLE = {
  background:'linear-gradient(180deg,#ffffff,#fbf9f6)', border:'1px solid rgba(255,255,255,0.9)', borderRadius:18,
  boxShadow:'0 1px 0 rgba(255,255,255,0.9) inset, 0 2px 4px rgba(60,30,20,0.06), 0 10px 22px -8px rgba(60,30,20,0.22), 0 22px 40px -24px rgba(60,30,20,0.35)',
};
const ORDER_BTN_3D = (from, to, edge) => ({
  background:`linear-gradient(180deg,${from},${to})`, color:'#fff',
  boxShadow:`0 4px 0 ${edge}, 0 10px 18px -6px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.35)`,
});
const OrderSection = ({ id, num, title, right, children, style }) => (
  <div id={id} className="p-3.5 scroll-mt-24" style={{ ...ORDER_CARD_STYLE, ...style }}>
    <div className="flex items-center justify-between gap-2 mb-2.5">
      <p className="text-[15px] font-black" style={{ color:'#722F37', textShadow:'0 1px 0 #fff' }}>{num ? `${num} · ` : ''}{title}</p>
      {right && <span className="text-[11px] font-semibold" style={{ color:'#9ca3af' }}>{right}</span>}
    </div>
    {children}
  </div>
);

// Horizontal strip of the exact job statuses staff pick, in their order.
// temp_returned is optional — only shown when it actually happened.
const JobStatusStrip = ({ jobCard, isRtl, tr }) => {
  const isPartsOnly = !!jobCard.is_parts_only;
  const history = Array.isArray(jobCard.status_history) ? jobCard.status_history : [];
  const order = (isPartsOnly ? PARTS_ONLY_JOB_STATUS_ORDER : JOB_STATUS_ORDER)
    .filter(k => k !== 'temp_returned' || k === jobCard.job_status || history.some(h => h.status === k));
  const currentIdx = order.indexOf(jobCard.job_status);
  const curRef = useRef(null);
  useEffect(() => {
    const el = curRef.current; const box = el?.parentElement?.parentElement;
    if (!el || !box) return;
    const target = el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2;
    box.scrollTo({ left: target, behavior: 'auto' });
  }, [jobCard.job_status]);
  const fmt = iso => iso ? new Date(iso).toLocaleString(isRtl ? 'ar-QA' : 'en-QA', { day:'numeric', month:'numeric', hour:'numeric', minute:'2-digit', timeZone:'Asia/Qatar' }) : '';
  return (
    <div>
      <div className="overflow-x-auto -mx-3.5 px-3.5 pb-1" style={{ scrollbarWidth:'none', WebkitMaskImage:'linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)' }}>
        <div className="flex items-start" style={{ width:'max-content', padding:'6px 4px 2px' }}>
          {order.map((key, idx) => {
            const done = currentIdx >= 0 && idx < currentIdx;
            const cur = idx === currentIdx;
            const t = getStatusTimes(history, key);
            const label = tr[isPartsOnly ? `jc_parts_${key}` : `jc_${key}`] || key;
            return (
              <React.Fragment key={key}>
                <div ref={cur ? curRef : null} className="text-center flex-shrink-0" style={{ width:80 }}>
                  <span className="flex items-center justify-center mx-auto rounded-full font-black"
                    style={{
                      width: cur ? 34 : 28, height: cur ? 34 : 28, marginTop: cur ? -3 : 0, marginBottom:5, fontSize:12,
                      background: done ? 'linear-gradient(180deg,#34d399,#15803d)' : cur ? 'linear-gradient(180deg,#f0d270,#c9a02c)' : 'linear-gradient(180deg,#f3f4f6,#d1d5db)',
                      color: done ? '#fff' : cur ? '#3b2a00' : '#6b7280',
                      boxShadow: cur ? '0 0 0 6px rgba(212,175,55,0.2), 0 3px 0 #9c7a18, 0 10px 16px rgba(201,160,44,0.55)' : '0 3px 0 rgba(0,0,0,0.15), 0 5px 8px rgba(0,0,0,0.15), inset 0 1px 0 #fff',
                    }}>
                    {done ? <Check size={13}/> : idx + 1}
                  </span>
                  <p className="leading-snug px-0.5" style={{ fontSize:10.5, color: cur ? '#92400e' : done ? '#166534' : '#6b7280', fontWeight: cur ? 900 : done ? 700 : 500 }}>{label}</p>
                  {(done || cur) && t?.start && <p className="mt-0.5" style={{ fontSize:9.5, color:'#9ca3af' }}>{fmt(t.start)}</p>}
                </div>
                {idx < order.length - 1 && (
                  <span className="flex-shrink-0 rounded-full" style={{ width:20, height:5, margin:'12px -10px 0', position:'relative', zIndex:0,
                    background: done ? 'linear-gradient(90deg,#34d399,#15803d)' : '#e5e7eb', boxShadow:'inset 0 1px 2px rgba(0,0,0,0.2)' }}/>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
      {currentIdx >= 0 && (
        <p className="text-center mt-1" style={{ fontSize:11, color:'#9ca3af' }}>
          {isRtl ? `المرحلة ${currentIdx + 1} من ${order.length} · اسحب لرؤية باقي المراحل` : `Stage ${currentIdx + 1} of ${order.length} · swipe to see all stages`}
        </p>
      )}
    </div>
  );
};

// One tappable gallery for every photo/video on the job card — each tile
// shows the clip's own first frame (#t=0.1 + preload=metadata), its length,
// and a short label; tapping opens it full-size.
const MediaTile = ({ item, onOpen }) => {
  const [dur, setDur] = useState(null);
  const isImg = isImageUrl(item.url);
  const fmtDur = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  return (
    <button type="button" onClick={() => onOpen(item)} className="relative rounded-xl overflow-hidden active:scale-95 transition-transform"
      style={{ aspectRatio:'1/1', background:'#111827', boxShadow:'0 4px 0 #111827, 0 12px 18px -6px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.2)' }}>
      {isImg
        ? <img src={item.url} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover"/>
        : <video src={`${item.url}#t=0.1`} preload="metadata" muted playsInline className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            onLoadedMetadata={e => { const d = e.currentTarget.duration; if (isFinite(d)) setDur(d); }}/>}
      <span className="absolute inset-0" style={{ background:'linear-gradient(180deg,rgba(0,0,0,0) 45%,rgba(0,0,0,0.75))' }}/>
      <span className="absolute top-1.5 font-black text-white rounded-md px-1.5" style={{ insetInlineStart:6, fontSize:9.5, background:'rgba(0,0,0,0.6)' }}>
        {isImg ? '📷' : (dur ? fmtDur(dur) : '🎥')}
      </span>
      {!isImg && (
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center"
          style={{ background:'rgba(255,255,255,0.88)', boxShadow:'0 3px 8px rgba(0,0,0,0.4)' }}>
          <PlayCircle size={18} style={{ color:'#111' }}/>
        </span>
      )}
      <span className="absolute bottom-1.5 font-extrabold text-white text-start" style={{ insetInline:6, fontSize:10.5, textShadow:'0 1px 2px #000' }}>{item.label}</span>
    </button>
  );
};
const MediaGallery = ({ groups, isRtl }) => {
  const [open, setOpen] = useState(null);
  return (
    <>
      {groups.filter(g => g.items.length).map(g => (
        <div key={g.key} className="mb-2.5 last:mb-0">
          <p className="text-[11.5px] font-extrabold mb-1.5" style={{ color:'#6b7280' }}>{g.title}</p>
          <div className="grid grid-cols-3 gap-2">
            {g.items.map((it, i) => <MediaTile key={i} item={it} onOpen={setOpen}/>)}
          </div>
        </div>
      ))}
      {open && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-3" style={{ background:'rgba(0,0,0,0.85)' }} onClick={() => setOpen(null)}>
          <div className="w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-2">
              <p className="text-white font-bold text-sm">{open.full || open.label}</p>
              <div className="flex items-center gap-2">
                <button onClick={() => downloadMedia(open.url, `${open.full || open.label}.${/\.([a-zA-Z0-9]{2,5})(\?|$)/.exec(open.url || '')?.[1] || (isImageUrl(open.url) ? 'jpg' : 'mp4')}`)}
                  className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background:'rgba(255,255,255,0.15)', color:'#fff' }} title={isRtl ? 'تحميل' : 'Download'}>
                  <Download size={16}/>
                </button>
                <button onClick={() => setOpen(null)} className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background:'rgba(255,255,255,0.15)', color:'#fff' }}>
                  <X size={18}/>
                </button>
              </div>
            </div>
            {isImageUrl(open.url)
              ? <img src={open.url} alt="" className="w-full rounded-xl" style={{ maxHeight:'75vh', objectFit:'contain' }}/>
              : <video src={open.url} controls autoPlay playsInline className="w-full rounded-xl" style={{ maxHeight:'75vh', background:'#000' }}/>}
          </div>
        </div>
      )}
    </>
  );
};

const OrderCollapsible = ({ label, hideLabel, children }) => {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setOpen(v => !v)} className="text-xs font-bold underline mt-2" style={{ color:'#722F37' }}>
        {open ? hideLabel : label}
      </button>
      {open && <div className="mt-2">{children}</div>}
    </div>
  );
};

// Driver tracking — the moving marker is the car's own brand logo, the
// customer's saved home location is pinned, plus last-ping age, the
// driver's first name and a call button (SNDK's number).
const TrackingMapLive = ({ jobCardId, leg, isRtl, active, logoUrl, home }) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const { isLoaded } = useJsApiLoader({ id: 'sndk-google-maps', googleMapsApiKey: apiKey || '' });
  const [pings, setPings] = useState([]);
  const [, setTick] = useState(0);
  const mapRef = useRef(null);
  const fittedRef = useRef(false);
  const load = () => {
    supabase.from('driver_locations').select('lat,lng,recorded_at')
      .eq('job_card_id', jobCardId).eq('leg', leg)
      .order('recorded_at', { ascending: true })
      .then(({ data }) => setPings(data || []));
  };
  useEffect(() => { load(); fittedRef.current = false; }, [jobCardId, leg]);
  useLiveTables(['driver_locations'], load);
  useEffect(() => { const id = setInterval(() => setTick(x => x + 1), 10000); return () => clearInterval(id); }, []);
  const path = pings.map(p => ({ lat: p.lat, lng: p.lng }));
  const current = path[path.length - 1];
  useEffect(() => {
    if (!isLoaded || !mapRef.current || !current || fittedRef.current || !window.google) return;
    if (home) {
      const b = new window.google.maps.LatLngBounds(); b.extend(current); b.extend(home);
      mapRef.current.fitBounds(b, 50);
    }
    fittedRef.current = true;
  }, [isLoaded, current?.lat, current?.lng, !!home]);
  if (!apiKey || !isLoaded) return null;
  if (pings.length === 0) {
    return (
      <div className="rounded-xl flex items-center justify-center gap-2 text-sm font-bold" style={{ height: 90, background: 'rgba(0,0,0,0.05)', color: '#64748b' }}>
        <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#16a34a' }}/>
        {active ? (isRtl ? 'بانتظار موقع السائق...' : 'Waiting for driver location...') : (isRtl ? 'لا يوجد مسار مسجل لهذه الرحلة' : 'No route recorded for this trip')}
      </div>
    );
  }
  const lastAt = pings[pings.length - 1]?.recorded_at;
  const secs = lastAt ? Math.max(0, Math.round((Date.now() - new Date(lastAt).getTime()) / 1000)) : null;
  const ago = secs == null ? '' : secs < 60 ? (isRtl ? `منذ ${secs} ثانية` : `${secs}s ago`) : relTimeAr(new Date(lastAt), isRtl);
  const pin = (content, bg) => (
    <div style={{ transform:'translate(-50%,-50%)', width:40, height:40, borderRadius:'50%', background:bg, display:'flex', alignItems:'center', justifyContent:'center',
      boxShadow:'0 0 0 4px rgba(212,175,55,0.35), 0 6px 12px rgba(0,0,0,0.35)', border:'3px solid #D4AF37' }}>{content}</div>
  );
  return (
    <div className="rounded-xl overflow-hidden relative" style={{ height: 240, boxShadow:'0 10px 20px -8px rgba(0,0,0,0.3), inset 0 0 0 1px rgba(0,0,0,0.06)' }}>
      <GoogleMap mapContainerStyle={{ width:'100%', height:'100%' }} center={current} zoom={14} onLoad={m => { mapRef.current = m; }}
        options={{ disableDefaultUI: true, zoomControl: true, gestureHandling: 'cooperative' }}>
        <Polyline path={path} options={{ strokeColor:'#D4AF37', strokeWeight:5 }}/>
        {home && (
          <OverlayView position={home} mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}>
            <div style={{ transform:'translate(-50%,-100%)', textAlign:'center' }}>
              <div style={{ width:34, height:34, borderRadius:'50% 50% 50% 0', transform:'rotate(-45deg)', background:'#722F37', border:'3px solid #fff', boxShadow:'0 6px 10px rgba(0,0,0,0.3)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <span style={{ transform:'rotate(45deg)', fontSize:15 }}>🏠</span>
              </div>
            </div>
          </OverlayView>
        )}
        <OverlayView position={current} mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}>
          {pin(logoUrl
            ? <img src={logoUrl} alt="" style={{ width:24, height:24, objectFit:'contain' }} onError={e => { e.currentTarget.replaceWith(Object.assign(document.createElement('span'), { textContent:'🚗' })); }}/>
            : <span style={{ fontSize:18 }}>🚗</span>, '#fff')}
        </OverlayView>
      </GoogleMap>
      <span className="absolute top-2 flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black text-white"
        style={{ [isRtl?'right':'left']:8, background: active ? 'linear-gradient(180deg,#22c55e,#15803d)' : 'rgba(0,0,0,0.6)', boxShadow: active ? '0 3px 0 #14532d, 0 6px 10px rgba(0,0,0,0.25)' : 'none' }}>
        <span className={`w-1.5 h-1.5 rounded-full bg-white ${active ? 'animate-pulse' : ''}`}/>
        {active ? (isRtl?'مباشر':'Live') : (isRtl?'آخر مسار':'Last route')}
      </span>
      {ago && (
        <span className="absolute bottom-2 px-2 py-1 rounded-lg text-[11px] font-bold" style={{ [isRtl?'right':'left']:8, background:'rgba(255,255,255,0.92)', color:'#374151', boxShadow:'0 2px 6px rgba(0,0,0,0.15)' }}>
          {isRtl ? `آخر تحديث للموقع: ${ago}` : `Last location update: ${ago}`}
        </span>
      )}
    </div>
  );
};
const TrackingCard = ({ jc, car, carBrands, profile, isRtl, num, pickupMethod, returnMethod }) => {
  const legs = [jc.pickup_driver_id && 'pickup', jc.return_driver_id && 'return'].filter(Boolean);
  const anyActive = !!(jc.pickup_tracking_active || jc.return_tracking_active);
  const defaultLeg = jc.return_tracking_active ? 'return' : jc.pickup_tracking_active ? 'pickup' : legs[legs.length - 1];
  const [leg, setLeg] = useState(defaultLeg);
  const [expanded, setExpanded] = useState(anyActive);
  const [drivers, setDrivers] = useState(null);
  const [sndkPhone, setSndkPhone] = useState(null);
  useEffect(() => { if (anyActive) { setExpanded(true); setLeg(defaultLeg); } }, [anyActive, defaultLeg]);
  useEffect(() => {
    if (!expanded) return;
    supabase.rpc('job_card_driver_info', { p_job_card_id: jc.id }).then(({ data }) => setDrivers(data || null));
    supabase.from('contact_info').select('phone_number').eq('id', 1).maybeSingle().then(({ data }) => setSndkPhone(data?.phone_number || null));
  }, [expanded, jc.id]);
  if (!legs.length) return null;
  if (!expanded) {
    return (
      <button type="button" onClick={() => setExpanded(true)} className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold"
        style={{ background:'rgba(114,47,55,0.07)', color:'#722F37' }}>
        <MapPin size={14}/>{isRtl ? 'عرض مسار رحلة السائق' : 'View driver trip route'}
      </button>
    );
  }
  const legActive = leg === 'pickup' ? !!jc.pickup_tracking_active : !!jc.return_tracking_active;
  const driverName = drivers?.[leg];
  const methodLabel = leg === 'pickup'
    ? (pickupMethod === 'flatbed' ? (isRtl ? 'ساطحة' : 'Flatbed') : (isRtl ? 'أحد أفراد فريقنا' : 'Our team'))
    : (returnMethod === 'flatbed' ? (isRtl ? 'ساطحة' : 'Flatbed') : (isRtl ? 'أحد أفراد فريقنا' : 'Our team'));
  const home = (profile?.home_lat != null && profile?.home_lng != null) ? { lat: Number(profile.home_lat), lng: Number(profile.home_lng) } : null;
  return (
    <OrderSection num={num} title={isRtl ? '📍 تتبع السائق' : '📍 Driver Tracking'} right={leg === 'pickup' ? (isRtl ? 'رحلة الذهاب' : 'Outbound') : (isRtl ? 'رحلة العودة' : 'Return')}>
      {legs.length > 1 && (
        <div className="flex gap-1.5 mb-2.5">
          {legs.map(l => (
            <button key={l} type="button" onClick={() => setLeg(l)} className="flex-1 py-2 rounded-xl text-xs font-extrabold transition-all"
              style={l === leg ? ORDER_BTN_3D('#8f3b46', '#5e232b', '#3d151b') : { background:'#f3f4f6', color:'#6b7280' }}>
              {l === 'pickup' ? (isRtl ? 'الذهاب · استلام السيارة' : 'Outbound · pickup') : (isRtl ? 'العودة · التسليم' : 'Return · delivery')}
            </button>
          ))}
        </div>
      )}
      <TrackingMapLive key={leg} jobCardId={jc.id} leg={leg} isRtl={isRtl} active={legActive} logoUrl={car ? carLogoUrlFor(car, carBrands) : null} home={home}/>
      {!home && (
        <p className="text-[11.5px] mt-2" style={{ color:'#92400e' }}>
          {isRtl ? '🏠 أضف موقع منزلك من صفحة حسابي ليظهر على الخريطة.' : '🏠 Add your home location from My Account to see it on the map.'}
        </p>
      )}
      <div className="flex items-center gap-2.5 mt-2.5">
        <div className="w-10 h-10 rounded-full flex items-center justify-center font-black text-white flex-shrink-0"
          style={{ background:'linear-gradient(180deg,#93404b,#5e232b)', boxShadow:'0 3px 0 #3d151b, 0 6px 10px rgba(0,0,0,0.25)' }}>
          {(driverName || 'S').trim().charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-extrabold" style={{ color:'#1f2937' }}>{driverName ? (isRtl ? `${driverName} · سائق سندك` : `${driverName} · SNDK driver`) : (isRtl ? 'سائق سندك' : 'SNDK driver')}</p>
          <p className="text-[11.5px]" style={{ color:'#6b7280' }}>{methodLabel}</p>
        </div>
        {sndkPhone && (
          <a href={`tel:${sndkPhone}`} className="px-3.5 py-2 rounded-xl text-sm font-black flex items-center gap-1.5 flex-shrink-0" style={ORDER_BTN_3D('#34d399', '#15803d', '#166534')}>
            <Phone size={14}/>{isRtl ? 'اتصال' : 'Call'}
          </a>
        )}
      </div>
    </OrderSection>
  );
};


// ── Services Data ──────────────────────────────────────────────────────
const SERVICES = [
  { key:'periodic',    ar:'صيانة دورية',          en:'Periodic Maintenance',  icon:Cog,          bg:'#FFCB74', fg:'#111111', ic:'rgba(17,17,17,0.15)',   span:2 },
  { key:'care',        ar:'عناية بالسيارات',       en:'Car Care',              icon:Sparkles,     bg:'#722F37', fg:'#FFCB74', ic:'rgba(255,203,116,0.18)', span:1 },
  { key:'parts',       ar:'توفير قطع غيار',        en:'Spare Parts',           icon:PackageSearch,bg:'#FFCB74', fg:'#111111', ic:'rgba(17,17,17,0.15)',   span:1 },
  { key:'diagnosis',   ar:'إصلاح وتشخيص أعطال',   en:'Fault Diagnosis',       icon:Search,       bg:'#722F37', fg:'#FFCB74', ic:'rgba(255,203,116,0.18)', span:2 },
  { key:'collision',   ar:'إصلاح حوادث',           en:'Collision Repair',      icon:ShieldCheck,  bg:'#FFCB74', fg:'#111111', ic:'rgba(17,17,17,0.15)',   span:2 },
  { key:'accessories', ar:'إكسسوارات',             en:'Accessories',           icon:Car,           bg:'#722F37', fg:'#FFCB74', ic:'rgba(255,203,116,0.18)', span:1 },
];

const SUB_SERVICES = {
  periodic: [
    { key:'oil_change',   ar:'تغيير الزيت',       en:'Oil Change' },
    { key:'filter',       ar:'تغيير الفلتر',      en:'Filter Replacement' },
    { key:'tires_check',  ar:'فحص وتوازن الإطارات', en:'Tire Check & Balance' },
    { key:'battery_check',ar:'فحص البطارية',      en:'Battery Check' },
    { key:'brakes_check', ar:'فحص الفرامل',       en:'Brakes Inspection' },
    { key:'full_service', ar:'صيانة شاملة',       en:'Full Service Package' },
  ],
  care: [
    { key:'wash',         ar:'غسيل خارجي وداخلي', en:'Full Wash' },
    { key:'polish',       ar:'تلميع وتشميع',       en:'Polish & Wax' },
    { key:'interior',     ar:'تنظيف داخلي عميق',  en:'Deep Interior Cleaning' },
    { key:'ceramic',      ar:'طلاء سيراميك',       en:'Ceramic Coating' },
    { key:'window_tint',  ar:'تظليل زجاج',         en:'Window Tinting' },
  ],
  parts: [
    { key:'oils',         ar:'زيوت محرك',          en:'Engine Oils' },
    { key:'filters_p',    ar:'فلاتر (هواء/زيت/فيول)', en:'Filters (Air/Oil/Fuel)' },
    { key:'brakes_parts', ar:'قطع فرامل',           en:'Brake Parts' },
    { key:'battery_p',    ar:'بطارية',              en:'Battery Replacement' },
    { key:'tires_p',      ar:'إطارات',              en:'Tires' },
  ],
  diagnosis: [
    { key:'computer_diag',ar:'تشخيص كمبيوتر',     en:'Computer Diagnosis' },
    { key:'engine_repair',ar:'إصلاح محرك',         en:'Engine Repair' },
    { key:'suspension',   ar:'نظام التعليق',        en:'Suspension System' },
    { key:'electrical',   ar:'نظام كهربائي',        en:'Electrical System' },
    { key:'ac_repair',    ar:'إصلاح تكييف',         en:'AC Repair' },
  ],
  collision: [
    { key:'dent',         ar:'إصلاح الدنت',         en:'Dent Repair' },
    { key:'paint',        ar:'دهان ولمعة',           en:'Paint & Polish' },
    { key:'body_repair',  ar:'إصلاح هيكل',          en:'Body Repair' },
    { key:'glass',        ar:'استبدال زجاج',         en:'Glass Replacement' },
  ],
  accessories: [
    { key:'dash_cam',     ar:'كاميرا داش',           en:'Dash Camera' },
    { key:'led',          ar:'مصابيح LED',            en:'LED Lights Upgrade' },
    { key:'seat_covers',  ar:'أغطية مقاعد',           en:'Seat Covers' },
    { key:'floor_mats',   ar:'سجاد أرضية',            en:'Floor Mats' },
    { key:'sound',        ar:'نظام صوت وشاشة',        en:'Sound System & Screen' },
  ],
};

const CAR_BRANDS = [
  { key:'toyota',   ar:'تويوتا',      en:'Toyota',   cats:[{key:'sedan',ar:'سيدان',en:'Sedan'},{key:'suv',ar:'دفع رباعي',en:'SUV'},{key:'pickup',ar:'بيك أب',en:'Pickup'}]},
  { key:'nissan',   ar:'نيسان',       en:'Nissan',   cats:[{key:'sedan',ar:'سيدان',en:'Sedan'},{key:'suv',ar:'دفع رباعي',en:'SUV'},{key:'sport',ar:'رياضية',en:'Sport'}]},
  { key:'lexus',    ar:'لكزس',        en:'Lexus',    cats:[{key:'sedan',ar:'سيدان',en:'Sedan'},{key:'suv',ar:'دفع رباعي',en:'SUV'}]},
  { key:'mercedes', ar:'مرسيدس',      en:'Mercedes', cats:[{key:'sedan',ar:'سيدان',en:'Sedan'},{key:'sport',ar:'رياضية',en:'Sport'}]},
  { key:'bmw',      ar:'بي إم دبليو', en:'BMW',      cats:[{key:'sedan',ar:'سيدان',en:'Sedan'},{key:'sport',ar:'رياضية',en:'Sport'},{key:'suv',ar:'دفع رباعي',en:'SUV'}]},
  { key:'audi',     ar:'أودي',        en:'Audi',     cats:[{key:'sedan',ar:'سيدان',en:'Sedan'},{key:'suv',ar:'دفع رباعي',en:'SUV'}]},
  { key:'hyundai',  ar:'هيونداي',     en:'Hyundai',  cats:[{key:'sedan',ar:'سيدان',en:'Sedan'},{key:'suv',ar:'دفع رباعي',en:'SUV'}]},
  { key:'kia',      ar:'كيا',         en:'Kia',      cats:[{key:'sedan',ar:'سيدان',en:'Sedan'},{key:'suv',ar:'دفع رباعي',en:'SUV'}]},
];

// ── Category style map (icon + colors) keyed by name ──────────────────
const CAT_STYLE = {
  'صيانة دورية':        { icon:Cog },
  'العناية بالسيارات':  { icon:Sparkles },
  'توفير قطع غيار':     { icon:PackageSearch },
  'إصلاح وتشخيص أعطال':{ icon:Search },
  'إصلاح حوادث':        { icon:ShieldCheck },
  'إكسسوارات':          { icon:Car },
  'تجديد استمارة السيارة':{ icon:ClipboardList },
  'Periodic Maintenance':{ icon:Cog },
  'Car Care':            { icon:Sparkles },
  'Spare Parts':         { icon:PackageSearch },
  'Fault Diagnosis':     { icon:Search },
  'Collision Repair':    { icon:ShieldCheck },
  'Accessories':         { icon:Car },
  'Car Registration Renewal':{ icon:ClipboardList },
};
// Same custom logos used as the home-page card watermarks, reused as the
// small icon badge on the All Services list — falls back to CAT_STYLE's
// plain icon for any category without one of these.
const CAT_LOGO_IMG = {
  'صيانة دورية':'/periodic-service.png', 'Periodic Maintenance':'/periodic-service.png',
  'العناية بالسيارات':'/car-care.png', 'Car Care':'/car-care.png',
  'توفير قطع غيار':'/parts-logo.png', 'Spare Parts':'/parts-logo.png',
  'إصلاح وتشخيص أعطال':'/diagnosis.png', 'Fault Diagnosis':'/diagnosis.png',
  'إصلاح حوادث':'/accident-v3.png', 'Collision Repair':'/accident-v3.png',
  'إكسسوارات':'/car-accessories.png', 'Accessories':'/car-accessories.png',
  'تجديد استمارة السيارة':'/istimara-qatar.png', 'Car Registration Renewal':'/istimara-qatar.png',
};
const DEFAULT_CAT_STYLES = [
  { icon:Cog },
  { icon:Sparkles },
  { icon:Wrench },
  { icon:Search },
];
// ── Push Notifications ────────────────────────────────────────────────────
const VAPID_PUBLIC_KEY = 'BI7jNwdDx9eYM2bVIWSytWhDiZcmYI_8HFYc4fqF97vbej-zxPIXfS0nP8mrjQJPzeGcO76tN26vBK8vvg3qPRE';
function urlBase64ToUint8Array(b64) {
  const pad = '='.repeat((4 - b64.length % 4) % 4);
  const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from([...raw].map(c => c.charCodeAt(0)));
}
async function registerPushSubscription(userId) {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
  try {
    const reg = await navigator.serviceWorker.register('/sw.js');
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return;
    const existing = await reg.pushManager.getSubscription();
    const sub = existing || await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    });
    // Goes through an RPC, not a plain upsert — on a shared browser this
    // exact subscription may already belong to a DIFFERENT signed-out
    // account's row (same device, same push endpoint), and RLS's own-row
    // check would otherwise block reassigning it to whoever's logged in now.
    await supabase.rpc('upsert_push_subscription', { p_subscription: sub.toJSON() });
  } catch (e) { /* silent — push not supported or denied */ }
}
// Mirrors mobile's unregisterPushToken — on a shared device, a signed-out
// account must stop receiving push immediately rather than staying the
// device's "owner" until someone else happens to sign in and re-subscribes.
async function unregisterPushSubscription() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
  try {
    const reg = await navigator.serviceWorker.getRegistration('/sw.js');
    const sub = await reg?.pushManager.getSubscription();
    if (!sub) return;
    await supabase.from('push_subscriptions').delete().eq('endpoint', sub.toJSON().endpoint);
  } catch (e) { /* silent */ }
}

const CARD_BG_CYCLE = [
  { bg:'#FFCB74', ic:'rgba(17,17,17,0.12)', fg:'#111111', txt:'#111111', sub:'rgba(17,17,17,0.55)', div:'rgba(17,17,17,0.10)' },
  { bg:'#722F37', ic:'rgba(255,203,116,0.15)', fg:'#FFCB74', txt:'#ffffff', sub:'rgba(255,255,255,0.60)', div:'rgba(255,255,255,0.08)' },
];
// right card big / left card small, flipping every row (mobile 3-col grid)
const SPAN_CYCLE = [1, 2, 2, 1];
// Services not live yet — still shown on the home/services grid (so
// customers know they're coming) but flagged with a "Coming Soon" overlay
// instead of silently looking bookable like the ones that actually work.
const COMING_SOON_CAT_NAMES = new Set([
  'إصلاح حوادث', 'Collision Repair',
  'إكسسوارات', 'Accessories',
]);
// Car registration renewal is its own flow (RenewalFlowView) — authorization
// letter + two signatures + a fixed fee — not a sub-services accordion, so
// its tile/row routes straight into that instead of expanding, same way
// spare parts does.
// "العناية بالسيارات" is its own card-grid page (CarCareView) instead of the
// generic accordion — same routing idea as parts/renewal above.
const CARE_CAT_NAMES = new Set(['العناية بالسيارات', 'Car Care']);
// "صيانة دورية" and "إصلاح وتشخيص أعطال" also get their own card-grid page
// (reusing CarCareView itself, generalized with catNames/showUnsureCard
// props) instead of falling into the generic accordion — same routing idea
// as Car Care above.
const PERIODIC_CAT_NAMES = new Set(['صيانة دورية', 'Periodic Maintenance']);
const DIAGNOSIS_CAT_NAMES = new Set(['إصلاح وتشخيص أعطال', 'Fault Diagnosis']);
// Popular-only swatch lists for an upholstery option's color picker — keyed
// off the option's own `color_type` (set in سندك-admin), not name-matching,
// so this scales cleanly to any future leather/fabric option.
const LEATHER_COLORS = [
  { key:'black', hex:'#1a1a1a', ar:'أسود', en:'Black' },
  { key:'brown', hex:'#5c3a21', ar:'بني', en:'Brown' },
  { key:'dark-brown', hex:'#3b2314', ar:'بني غامق', en:'Dark Brown' },
  { key:'tan', hex:'#c19a6b', ar:'بيج فاتح', en:'Tan' },
  { key:'beige', hex:'#e8dcc8', ar:'بيج', en:'Beige' },
  { key:'burgundy', hex:'#6d1b2e', ar:'عنابي', en:'Burgundy' },
  { key:'grey', hex:'#808080', ar:'رمادي', en:'Grey' },
  { key:'white', hex:'#f5f5f0', ar:'أبيض', en:'White' },
];
const FABRIC_COLORS = [
  { key:'black', hex:'#1a1a1a', ar:'أسود', en:'Black' },
  { key:'charcoal', hex:'#36454f', ar:'رمادي غامق', en:'Charcoal' },
  { key:'grey', hex:'#9a9a9a', ar:'رمادي', en:'Grey' },
  { key:'beige', hex:'#e3d5b8', ar:'بيج', en:'Beige' },
  { key:'navy', hex:'#1b2a4a', ar:'كحلي', en:'Navy Blue' },
  { key:'maroon', hex:'#6d1b2e', ar:'عنابي', en:'Maroon' },
  { key:'brown', hex:'#5c3a21', ar:'بني', en:'Brown' },
  { key:'cream', hex:'#f2e8d5', ar:'كريمي', en:'Cream' },
];
// PPF (Paint Protection Film) options have their own two-step customization:
// a finish (clear/matte-clear/colored/matte-colored), then — only for the
// two colored finishes — a color from the matching gloss/matte palette, then
// a separate, unrelated single-pick for the film's origin/brand country.
const PPF_FINISHES = [
  { key:'clear', ar:'شفاف', en:'Clear' },
  { key:'matte_clear', ar:'شفاف مطفي', en:'Matte Clear' },
  { key:'color', ar:'ألوان', en:'Colored' },
  { key:'matte_color', ar:'ألوان مطفي', en:'Matte Colored' },
];
const PPF_COLORS = [
  { key:'black', hex:'#0a0a0a', ar:'أسود', en:'Black' },
  { key:'white', hex:'#f5f5f5', ar:'أبيض', en:'White' },
  { key:'pearl-white', hex:'#f0ece0', ar:'أبيض لؤلؤي', en:'Pearl White' },
  { key:'snow-white', hex:'#fdfeff', ar:'أبيض ثلجي', en:'Snow White' },
  { key:'silver', hex:'#c0c0c0', ar:'فضي', en:'Silver' },
  { key:'gunmetal', hex:'#4b4b4d', ar:'رمادي غانميتال', en:'Gunmetal Grey' },
  { key:'red', hex:'#c21807', ar:'أحمر', en:'Red' },
  { key:'navy', hex:'#1b2a4a', ar:'كحلي', en:'Navy Blue' },
  { key:'blue', hex:'#1565c0', ar:'أزرق', en:'Blue' },
  { key:'green', hex:'#1b5e20', ar:'أخضر', en:'Green' },
  { key:'yellow', hex:'#f4d03f', ar:'أصفر', en:'Yellow' },
  { key:'orange', hex:'#e67e22', ar:'برتقالي', en:'Orange' },
  { key:'gold', hex:'#c9a227', ar:'ذهبي', en:'Gold' },
];
const PPF_MATTE_COLORS = [
  { key:'matte-black', hex:'#1c1c1c', ar:'أسود مطفي', en:'Matte Black' },
  { key:'matte-grey', hex:'#6e6e6e', ar:'رمادي مطفي', en:'Matte Grey' },
  { key:'matte-white', hex:'#d9d9d4', ar:'أبيض مطفي', en:'Matte White' },
  { key:'matte-blue', hex:'#35495e', ar:'أزرق مطفي', en:'Matte Blue' },
  { key:'matte-red', hex:'#7a2e2e', ar:'أحمر مطفي', en:'Matte Red' },
  { key:'matte-green', hex:'#3b5e42', ar:'أخضر مطفي', en:'Matte Green' },
  { key:'matte-gunmetal', hex:'#3a3b3c', ar:'رمادي غانميتال مطفي', en:'Matte Gunmetal' },
  { key:'matte-bronze', hex:'#6b4e2e', ar:'برونزي مطفي', en:'Matte Bronze' },
];

// Staff-editable content (app_content table, edited in the admin panel):
// colour palettes and short notes. The constants above are the fallback if
// the table can't be read, so the site never shows an empty palette.
const APP_CONTENT_FALLBACK = {
  leather_colors: LEATHER_COLORS, fabric_colors: FABRIC_COLORS,
  ppf_colors: PPF_COLORS, ppf_matte_colors: PPF_MATTE_COLORS,
  parts_price_note: { ar: 'السعر شامل الشحن والجمارك والضرائب والتوصيل إلى موقعك.', en: 'The price includes shipping, customs, taxes and delivery to your location.' },
};
let appContentCache = null;
let appContentPromise = null;
const loadAppContent = () => {
  appContentPromise = appContentPromise || supabase.from('app_content').select('key, value')
    .then(({ data }) => { appContentCache = Object.fromEntries((data || []).map(r => [r.key, r.value])); return appContentCache; })
    .catch(() => { appContentPromise = null; return {}; });
  return appContentPromise;
};
const pickAppContent = (c, key) => {
  const v = c?.[key], fb = APP_CONTENT_FALLBACK[key];
  if (Array.isArray(fb)) {
    const ok = Array.isArray(v) ? v.filter(s => s && s.key && s.hex && (s.ar || s.en)) : [];
    return ok.length ? ok : fb;
  }
  return v && (v.ar || v.en) ? v : fb;
};
function useAppContent() {
  const [c, setC] = useState(appContentCache);
  useEffect(() => { if (!appContentCache) loadAppContent().then(setC); }, []);
  return key => pickAppContent(c, key);
}
const PPF_CAR_SIZES = [
  { key:'sedan', ar:'سيدان', en:'Sedan' },
  { key:'suv', ar:'سيارة كبيرة / دفع رباعي', en:'Large / SUV' },
];
// A fixed maroon for the PPF picker's selected state — the card's own
// cc.fg flips to near-black on half the grid's cards (CARD_BG_CYCLE), which
// read as a plain on/off toggle instead of a deliberate brand color.
const PPF_ACCENT = '#722F37';
// A unique-enough storage path for a customer-uploaded photo — pulled out
// to module scope so components calling it don't read as directly calling
// Date.now()/Math.random() from inside their own render path.
const randomUploadPath = (prefix, ext) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
// Was a TEMPORARY flag during Skip Cash / Qatar Central Bank's payment-
// gateway review, showing not-logged-in visitors a page describing only
// the two licensed Commercial Registration activities instead of the
// normal home/services/about pages. Approval came through — left false.
const COMPLIANCE_MODE = false;
const RENEWAL_CAT_NAMES = new Set(['تجديد استمارة السيارة', 'Car Registration Renewal']);
const RENEWAL_FEE = 250;
const RENEWAL_FAIL_DISCOUNT = 50;
// Informational only — shown to the customer during booking so they know
// the insurance cost upfront if the car passes; staff still type the real
// price on the insurance line by hand once they actually add it.
const RENEWAL_INSURANCE_PRICES = { 4: 401, 6: 601, 8: 801 };
// True for an order_item's service_name — used to detect staff having added
// the renewal service straight onto a job card (walk-in) rather than the
// customer having booked it through RenewalFlowView above, which is the
// only other place an appointment's renewal_request normally comes from.
const isRenewalServiceName = (sn) => sn?.en === 'Car Registration Renewal' || sn?.ar === 'تجديد استمارة السيارة';
const enrichCat = (cat, idx) => {
  const style = CAT_STYLE[cat.name?.ar] || CAT_STYLE[cat.name?.en]
    || DEFAULT_CAT_STYLES[idx % DEFAULT_CAT_STYLES.length];
  const color = CARD_BG_CYCLE[idx % 2];
  const span = SPAN_CYCLE[idx % SPAN_CYCLE.length];
  const comingSoon = COMING_SOON_CAT_NAMES.has(cat.name?.ar) || COMING_SOON_CAT_NAMES.has(cat.name?.en);
  return { ...style, ...color, span, fg:'#ffffff', id:cat.id, ar:cat.name?.ar||'', en:cat.name?.en||'', key:String(cat.id), comingSoon };
};
// ── Helpers ────────────────────────────────────────────────────────────
const getBrand   = k => CAR_BRANDS.find(b => b.key === k);
const getCat     = (bk,ck) => getBrand(bk)?.cats.find(c => c.key === ck);

const BOOKING_YEAR_OPTIONS = (() => {
  const yr = new Date().getFullYear();
  return Array.from({ length: yr - 1930 + 1 }, (_, i) => yr - i);
})();

// Registration-image storage keys are named after the car's plate number so
// staff and the customer both land on the exact same file. Whitelists rather
// than blacklists unsafe characters — plate numbers are typed on Arabic
// keyboards, which routinely insert invisible bidi marks (RLM/ALM) around
// digits; those pass right through a blacklist but make Supabase Storage
// reject the key outright with an opaque "Invalid key" error.
const sanitizeForPath = s => (s || '').trim().replace(/[^\w.-]+/g, '-').replace(/^-+|-+$/g, '');

// Print windows are built as raw HTML strings and rendered via document.write()
// — any free text the customer typed themselves (their name, a typed
// signature) interpolated into them unescaped is a stored-XSS vector that
// can run in a staff member's browser too when they open the same document.
const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));

// car-registration and transfer-receipts are private buckets (car
// registration photos, bank-transfer receipt screenshots) — every stored
// URL on file is still the old getPublicUrl() string (upload code never
// changed), so this parses the object path back out of that string and
// trades it for a short-lived signed URL at the moment something is
// actually about to be shown, instead of storing/caching a link that
// would just go stale. Any URL not matching this exact shape (e.g. a
// still-public bucket like invoices) is returned unchanged.
async function resolveSignedUrl(url, bucket) {
  if (!url) return url;
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return url;
  const path = decodeURIComponent(url.slice(idx + marker.length));
  const { data } = await supabase.storage.from(bucket).createSignedUrl(path, 3600);
  return data?.signedUrl || url;
}

const sortByEn = arr => [...arr].sort((a, b) =>
  (a.name_en || a.name_ar || '').localeCompare(b.name_en || b.name_ar || '', 'en', { sensitivity: 'base' })
);
// Always both languages together, regardless of UI language — a car type
// name should read the same to whichever staff/customer looks at it next.
// (lang kept as a no-op param so every existing call site — brandLabel(b, lang) —
// still works unchanged.)
const brandLabel = (b, _lang) => b.name_en && b.name_ar ? `${b.name_en} · ${b.name_ar}` : (b.name_ar || b.name_en || '');
const catLabel = (c, _lang) => c.name_en && c.name_ar ? `${c.name_en} · ${c.name_ar}` : (c.name_ar || c.name_en || '');

// A saved car's car_type/car_category (and formData's carBrandKey/carCategoryKey,
// which is seeded from the same column) are stored as a single fixed string —
// whichever language was picked at save time, almost always Arabic since
// BrandSearchSelect prefers name_ar. Displaying that raw string means the
// English site still shows Arabic car names — look the brand/category back
// up by matching either language column so the label always follows the
// site's current language instead of the one it happened to be saved in.
const resolveLangName = (rawValue, refList = [], lang = 'ar') => {
  if (!rawValue) return '';
  const match = refList.find(r => r.name_ar === rawValue || r.name_en === rawValue);
  if (!match) return rawValue;
  return (lang === 'ar' ? match.name_ar : match.name_en) || match.name_ar || match.name_en || rawValue;
};
const carTypeLabel     = (car, carBrands = [], lang = 'ar') => resolveLangName(car?.car_type, carBrands, lang);
const carCategoryLabel = (car, carCats = [], lang = 'ar')   => resolveLangName(car?.car_category, carCats, lang);
// car.car_type is saved as whichever language the brand was picked in — look
// it up against either name column to get the English name carBrandLogoUrl needs.
const carLogoUrlFor = (car, carBrands = []) => {
  const match = carBrands.find(b => b.name_ar === car?.car_type || b.name_en === car?.car_type);
  return carBrandLogoUrl(match?.name_en || car?.car_type);
};

// A job card's live status/videos change the moment staff act on them (so
// other staff stay in sync), but the customer should only see whatever
// staff last explicitly published via "Save All" in the admin app — not a
// half-finished edit in progress. customer_snapshot is written only by that
// save, so every customer-facing read goes through this instead of the raw
// columns. Falls back to a safe 'waiting' state for rows saved before this
// snapshot existed.
const publishedJobCard = (jc) => {
  if (!jc) return jc;
  const snap = jc.customer_snapshot || {};
  return {
    ...jc,
    job_status: snap.job_status || 'waiting',
    status_history: snap.status_history || [],
    reception_videos: snap.reception_videos || '[]',
    reception_video_url: snap.reception_video_url || null,
    workshop_notes_videos: snap.workshop_notes_videos || '[]',
    computer_scan_urls: snap.computer_scan_urls || '[]',
    customer_complaints: snap.customer_complaints || null,
    inspection_result: snap.inspection_result || null,
    inspection_image_urls: snap.inspection_image_urls || '[]',
  };
};

// Manufacturer logos from a public, MIT-licensed dataset (Karim confirmed
// he has the rights to use these) — looked up by English brand name, no
// per-brand upload needed. A few of our brand names don't match the
// dataset's slug exactly (typos, abbreviations); everything else falls
// back to a straightforward lowercase-and-hyphenate of the name.
const CAR_BRAND_LOGO_ALIASES = {
  'Baic': 'baic-motor',
  'Chirey': 'chery',
  'GAC': 'gac-group',
  'GWM': 'great-wall',
  'Mercedes': 'mercedes-benz',
};
const carBrandLogoUrl = (nameEn) => {
  if (!nameEn) return null;
  const slug = CAR_BRAND_LOGO_ALIASES[nameEn] || nameEn.trim().toLowerCase().replace(/\s+/g, '-');
  return `https://cdn.jsdelivr.net/gh/filippofilip95/car-logos-dataset@master/logos/optimized/${slug}.png`;
};

// Searchable car-brand picker — the customer can type in Arabic or English
// regardless of which language the site is currently displayed in, since
// brand names are matched against both name_ar and name_en at once.
function BrandSearchSelect({ value, onSelect, brands, lang, placeholder, disabled }) {
  const [query, setQuery]   = useState('');
  const [open, setOpen]     = useState(false);
  const wrapRef             = useRef(null);
  const isRtl = lang === 'ar';

  useEffect(() => {
    const onOutside = e => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const selectedBrand = brands.find(b => (b.name_ar||b.name_en) === value);
  const q = query.trim().toLowerCase();
  const filtered = q
    ? sortByEn(brands).filter(b => (b.name_ar||'').toLowerCase().includes(q) || (b.name_en||'').toLowerCase().includes(q))
    : sortByEn(brands);

  return (
    <div className="relative" ref={wrapRef}>
      <div className="relative">
        {!open && selectedBrand && (
          <img key={selectedBrand.id} src={carBrandLogoUrl(selectedBrand.name_en)} alt=""
            onError={e => { e.target.style.display = 'none'; }}
            className="absolute top-1/2 -translate-y-1/2 w-11 h-11 object-contain pointer-events-none"
            style={{ [isRtl?'right':'left']:'6px' }}/>
        )}
        <input
          value={open ? query : (selectedBrand ? brandLabel(selectedBrand, lang) : '')}
          onChange={e => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => { setQuery(''); setOpen(true); }}
          placeholder={placeholder}
          disabled={disabled}
          dir="auto"
          className={`${C.inputCls} ${C.phCls}`}
          style={{
            background:C.input, border:`1px solid ${C.border}`, opacity: disabled?0.4:1,
            paddingInlineEnd:'2.5rem', paddingInlineStart: (!open && selectedBrand) ? '3.5rem' : undefined,
          }}
          onBlurCapture={e=>e.target.style.borderColor=C.border}
        />
        <Search size={15} className="absolute top-1/2 -translate-y-1/2 pointer-events-none" style={{ [isRtl?'left':'right']:'14px', color:C.muted }}/>
      </div>
      {open && !disabled && (
        <div className="absolute z-20 mt-1.5 w-full rounded-xl overflow-hidden max-h-56 overflow-y-auto shadow-lg" style={{ background:C.input, border:`1px solid ${C.border}` }}>
          {filtered.length === 0 ? (
            <div className="px-4 py-3 text-sm" style={{ color:C.muted }}>{isRtl?'لا توجد نتائج':'No results'}</div>
          ) : filtered.map(b => (
            <button key={b.id} type="button"
              onMouseDown={e => e.preventDefault()}
              onClick={() => { onSelect(b); setQuery(''); setOpen(false); }}
              className="w-full flex items-center gap-3 text-start px-4 py-2 text-sm hover:bg-white/10 transition-colors" style={{ color:C.text }}>
              <img key={b.id} src={carBrandLogoUrl(b.name_en)} alt=""
                onError={e => { e.target.style.display = 'none'; }}
                className="w-11 h-11 object-contain flex-shrink-0"/>
              {brandLabel(b, lang)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const DARK_THEME = {
  bg:'#111111', panel:'#1A1A1A', card:'#FFCB74', cardText:'#1C1300', cardMuted:'rgba(28,19,0,0.62)', input:'#3A3A3A',
  border:'rgba(255,203,116,0.18)', borderFocus:'rgba(255,203,116,0.70)',
  gold:'#FFCB74', goldL:'#FFD990', text:'#F6F6F6',
  muted:'rgba(246,246,246,0.45)', dim:'rgba(246,246,246,0.22)',
  inputCls:'w-full px-4 py-3.5 rounded-xl text-[#F6F6F6] placeholder:text-[#F6F6F6]/30 outline-none text-sm font-cairo transition-all',
  selectCls:'text-[#F6F6F6]',
  phCls:'placeholder:text-[#F6F6F6]/30',
  colorScheme:'[color-scheme:dark]',
  btnTxt:'#111111',
  textAccent:'#FFCB74',
  navActiveBg:'#FFCB74', navActiveTxt:'#111111',
  heroBg:'linear-gradient(135deg, #722F37 0%, #4A1F24 100%)',
  heroShadow:'rgba(114,47,55,0.45)',
  heroOverlay:(r)=>r?'linear-gradient(to left, transparent 30%, #722F37 75%)':'linear-gradient(to right, transparent 30%, #722F37 75%)',
};
const LIGHT_THEME = {
  bg:'#FFFFFF', panel:'#FFFFFF', card:'#722F37', cardText:'#FFFFFF', cardMuted:'rgba(255,255,255,0.68)', input:'#ECECEC',
  border:'rgba(255,203,116,0.45)', borderFocus:'rgba(255,203,116,0.90)',
  gold:'#FFCB74', goldL:'#FFD990', text:'#111111',
  muted:'rgba(17,17,17,0.48)', dim:'rgba(17,17,17,0.22)',
  inputCls:'w-full px-4 py-3.5 rounded-xl text-[#111111] placeholder:text-[#111111]/35 outline-none text-sm font-cairo transition-all',
  selectCls:'text-[#111111]',
  phCls:'placeholder:text-[#111111]/35',
  colorScheme:'[color-scheme:light]',
  btnTxt:'#111111',
  textAccent:'#722F37',
  navActiveBg:'#722F37', navActiveTxt:'#FFCB74',
  heroBg:'linear-gradient(135deg, #722F37 0%, #4A1F24 100%)',
  heroShadow:'rgba(114,47,55,0.45)',
  heroOverlay:(r)=>r?'linear-gradient(to left, transparent 30%, #722F37 75%)':'linear-gradient(to right, transparent 30%, #722F37 75%)',
};
const C = { ...DARK_THEME };

const labelCls = 'block text-[11px] font-semibold tracking-widest uppercase mb-1.5';

const APPT_STATUS_LABELS = {
  ar: { pending:'قيد الانتظار', confirmed:'مؤكد', in_progress:'في الورشة', completed:'مكتمل', cancelled:'ملغي' },
  en: { pending:'Pending', confirmed:'Confirmed', in_progress:'In Progress', completed:'Completed', cancelled:'Cancelled' },
};

// Picks the starting language: whatever the customer chose last time
// (persisted in localStorage), or — the very first time they visit — the
// language their browser/device is set to, so an English-configured phone
// lands on the English UI instead of always defaulting to Arabic.
function detectDefaultLang() {
  const saved = localStorage.getItem('sndk_lang');
  if (saved) return saved;
  const browserLang = (navigator.language || navigator.languages?.[0] || 'ar').toLowerCase();
  return browserLang.startsWith('ar') ? 'ar' : 'en';
}

// A thin top banner offering the native app — shown only on a phone (real
// OS sniffing, not a CSS breakpoint, since this same layout already adapts
// to viewport width for its own desktop-sidebar/mobile-nav split) and
// pointed at whichever store that OS actually has. Desktop gets nothing:
// there's no SNDK desktop app to offer it. Dismissing it is remembered per
// browser (localStorage), same as every other "don't ask again" preference
// in this app.
function SmartAppBanner({ isRtl }) {
  const [dismissed, setDismissed] = useState(() => {
    try { return localStorage.getItem('sndk_app_banner_dismissed') === '1'; } catch { return false; }
  });
  const ua = navigator.userAgent || '';
  const isAndroid = /Android/i.test(ua);
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  if (dismissed || (!isAndroid && !isIOS)) return null;
  const storeUrl = isAndroid
    ? 'https://play.google.com/store/apps/details?id=com.sndk.customer'
    : 'https://apps.apple.com/qa/app/sndk-%D8%B3%D9%86%D8%AF%D9%83/id6815413803';
  const dismiss = () => {
    setDismissed(true);
    try { localStorage.setItem('sndk_app_banner_dismissed', '1'); } catch { /* fine, just won't persist */ }
  };
  // Tries the app's own custom URL scheme first (already registered on both
  // platforms for the password-reset deep link — reused here bare, with no
  // recognized path, which the app's Linking handler just silently ignores,
  // so it opens to whatever screen it's already on). If nothing intercepts
  // it within a beat, the tab is still here and still visible, so this
  // falls back to the store listing instead of leaving the customer stuck
  // on a blank/error page.
  const openOrInstall = () => {
    const fallback = setTimeout(() => { window.location.href = storeUrl; }, 1500);
    const onVisibility = () => {
      if (document.hidden) {
        clearTimeout(fallback);
        document.removeEventListener('visibilitychange', onVisibility);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.location.href = 'sndkcustomer://open';
  };
  return (
    <div className="fixed top-0 inset-x-0 z-[110] flex items-center gap-3 px-4 py-2.5" style={{ background:'#8A1538' }}>
      <img src="/favicon-512.png" alt="" className="w-9 h-9 rounded-xl flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-black text-white leading-tight">SNDK</p>
        <p className="text-[11px] text-white/80 leading-tight">
          {isRtl ? 'حمّل تطبيق سندك لتجربة أسرع وأسهل' : 'Get the SNDK app for a faster, easier experience'}
        </p>
      </div>
      <button onClick={openOrInstall}
        className="flex-shrink-0 px-3 py-1.5 rounded-lg text-[12px] font-black" style={{ background:'#D4AF37', color:'#1e293b' }}>
        {isRtl ? 'فتح' : 'Open'}
      </button>
      <button onClick={dismiss} className="flex-shrink-0 text-white/70 hover:text-white" aria-label={isRtl ? 'إغلاق' : 'Close'}>
        <X size={16}/>
      </button>
    </div>
  );
}

// ── APP ────────────────────────────────────────────────────────────────
export default function App() {
  const [lang, setLang]         = useState(detectDefaultLang);
  // Wraps setLang so a language switch also persists — to localStorage for
  // guests/before login resolves, and to the account's own profile row so it
  // follows the customer to any device the next time they log in.
  const changeLang = (next) => {
    setLang(prev => {
      const value = typeof next === 'function' ? next(prev) : next;
      localStorage.setItem('sndk_lang', value);
      if (user) supabase.from('profiles').update({ language_preference: value }).eq('id', user.id).then(({ error }) => { if (error) console.error('save language_preference failed:', error); });
      return value;
    });
  };
  const [page, setPage]         = useState('home'); // 'home' | 'services' | 'profile' | 'booking' | 'orders'
  const [step, setStep]         = useState(1);
  const [expandedService, setExpandedService] = useState(null);
  const [loading, setLoading]   = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [authModal, setAuthModal] = useState(null);
  const [authReason, setAuthReason] = useState(null);
  const [showBelongingsNotice, setShowBelongingsNotice] = useState(false); // personal-belongings disclaimer, shown fresh on every booking entry
  const [user, setUser]         = useState(null);
  const [profile, setProfile]   = useState(null);
  const [carBrands, setCarBrands]           = useState([]);
  const [carCategories, setCarCategories]   = useState([]);
  const [brandCategories, setBrandCategories] = useState([]); // [{brand_id, category_id}]
  const [serviceCategories, setServiceCategories] = useState([]);
  const [allSubServices, setAllSubServices]       = useState([]);
  const [timeSlots, setTimeSlots]                 = useState([]); // staff-controlled, from time_slots
  const [cart, setCart] = useState([]); // [{id, name, catId, catName}]
  const [cartOpen, setCartOpen] = useState(false);
  const [homeAnnouncements, setHomeAnnouncements] = useState([]);
  const [pendingQuotCount, setPendingQuotCount] = useState(0);
  const [pendingReviewCount, setPendingReviewCount] = useState(0);
  const [pendingReviewJobCardId, setPendingReviewJobCardId] = useState(null);
  // A staff-shared review link (?review=<review_share_token>, sent via
  // WhatsApp from the staff Reviews screen) — deliberately the one link in
  // this app a customer can act on with no login at all (see
  // PublicReviewView): the token itself is the only thing that gates it,
  // resolved entirely through the public_review_status/submit_public_review
  // RPCs, never through job_cards'/reviews' normal RLS.
  const [publicReviewToken, setPublicReviewToken] = useState(null);
  // A staff-shared signing link (?jc=JC-2026-0011) — jumps straight to that
  // job card's quotation in Orders once auth resolves (login-gated rather
  // than a public token link, so it reuses the app's existing RLS/auth
  // instead of a new unauthenticated surface). authChecked guards against
  // flashing the sign-in modal at an already-logged-in customer before the
  // initial session restore finishes.
  const [deepLinkJobNumber, setDeepLinkJobNumber] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  // A friend's referral invite link (https://www.sndkqa.com/invite/<CODE>,
  // see vercel.json's rewrite for that path) — opens straight into sign-up
  // with the code already filled in, only for a guest (an already-logged-in
  // customer has no use for someone else's referral code).
  const [deepLinkReferralCode, setDeepLinkReferralCode] = useState(null);
  // A staff-shared parts-quote link (?po=<share_token>) — unlike ?jc= above,
  // this one does NOT wait for authChecked or require login: it's a public,
  // read-only preview (see part-order-public), the same sensitivity as a
  // PDF quote already sent by email/WhatsApp. Login is only required once
  // the customer actually tries to approve (see PublicPartOrderView) — at
  // that point highlightRequestNumber carries them into the normal
  // authenticated MyOrdersView flow for this exact request, same mechanism
  // deepLinkJobNumber/highlightJobNumber already uses for job cards.
  const [publicShareToken, setPublicShareToken] = useState(null);
  const [highlightRequestNumber, setHighlightRequestNumber] = useState(null);
  // A staff-shared "quick quote" link (?qq=<share_token>) — built for a car
  // with no job card or customer on file yet (see sndk-admin's Quick Quote
  // screen). Same public-preview-then-login-to-act shape as ?po= above, but
  // the login step itself is the write: approving is what actually creates
  // the real appointment/job card (or part request) under whichever account
  // logs in, auto-adding the car to it first if it isn't already there.
  const [publicQuoteToken, setPublicQuoteToken] = useState(null);
  // price/extra are only ever passed for a Car Care option (see CarCareView)
  // — everything else (the normal accordion, etc.) keeps calling this with
  // 4 args, so both stay undefined there and the cart item looks exactly
  // like it always has. extra.extraLabel is a ready-to-display {ar,en}
  // suffix (chosen colors, or a PPF finish/color/origin combo — whatever
  // the customize step built it as) and extra.photoUrls is any uploaded
  // design-photo URLs.
  const addToCart    = (catId, subId, subName, catName, price, extra) => {
    setCart(p => p.find(x => x.id === subId) ? p : [...p, { id: subId, name: subName, catId, catName,
      ...(price > 0 ? { price } : {}),
      ...(extra?.extraLabel ? { extraLabel: extra.extraLabel } : {}),
      ...(extra?.photoUrls?.length ? { photoUrls: extra.photoUrls } : {}),
    }]);
    // Opens the cart drawer right away so the customer sees the item
    // actually landed in the cart, instead of having to notice/tap the
    // cart icon themselves — it already has "add another service" and
    // "confirm" actions built in (see cartOpen's render below).
    setCartOpen(true);
  };
  const removeFromCart = (subId) => setCart(p => p.filter(x => x.id !== subId));
  const clearCart = () => setCart([]);
  const [formData, setFormData] = useState({
    name:'', phone:'', carBrandKey:'', carBrandId: null, carCategoryKey:'',
    carModel:'', carId: null, carPlateNumber:'', carChassisNumber:'', carRegistrationFile: null, carRegistrationFile2: null,
    serviceKey:'', serviceName:'', subServiceKey:'', subServiceName:'', date:'', timeKey:'', notes:'',
    isQuoteOnly: false,
  });

  const [theme, setTheme] = useState(() => {
    const h = new Date().getHours();
    return h >= 6 && h < 18 ? 'light' : 'dark';
  });
  Object.assign(C, theme === 'light' ? LIGHT_THEME : DARK_THEME);
  const toggleTheme = () => setTheme(t => {
    const next = t === 'dark' ? 'light' : 'dark';
    localStorage.setItem('sndk_theme', next);
    return next;
  });

  const tr    = T[lang];
  const isRtl = lang === 'ar';
  const resetForm = () => setFormData({ name:'',phone:'',carBrandKey:'',carBrandId:null,carCategoryKey:'',carModel:'',carId:null,carPlateNumber:'',carChassisNumber:'',carRegistrationFile:null,carRegistrationFile2:null,serviceKey:'',serviceName:'',subServiceKey:'',subServiceName:'',date:'',timeKey:'',notes:'',isQuoteOnly:false });

  const fetchProfile = async (userId) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (data) {
      setProfile(data);
      setFormData(p => ({ ...p, name: data.full_name || p.name, phone: data.phone_number || p.phone }));
      if (data.language_preference === 'ar' || data.language_preference === 'en') {
        setLang(data.language_preference);
        localStorage.setItem('sndk_lang', data.language_preference);
      }
      // A referral code entered at signup can't be resolved right away (no
      // session exists yet pre-email-confirmation) — it's carried on the
      // new profile row instead (pending_referral_code, set by the
      // handle_new_user DB trigger) and only turned into a real referrals
      // row the first time the customer actually has an active session.
      // Best-effort: never blocks profile loading either way.
      if (data.pending_referral_code) {
        processPendingReferral(userId, data.pending_referral_code).catch(() => {});
      }
    }
  };

  const processPendingReferral = async (userId, code) => {
    const { data: referrerId } = await supabase.rpc('resolve_referral_code', { p_code: code });
    if (referrerId && referrerId !== userId) {
      await supabase.from('referrals').insert({ referrer_id: referrerId, referred_id: userId, code_used: code });
    }
    await supabase.from('profiles').update({ pending_referral_code: null }).eq('id', userId);
  };

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [authLinkNotice, setAuthLinkNotice] = useState(null); // { ok, text } after an email link
  const [emailConfirmedBanner, setEmailConfirmedBanner] = useState(false);

  useEffect(() => {
    if (window.location.hash.includes('type=signup')) {
      setEmailConfirmedBanner(true);
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  useEffect(() => {
    if (!emailConfirmedBanner) return;
    const t = setTimeout(() => setEmailConfirmedBanner(false), 8000);
    return () => clearTimeout(t);
  }, [emailConfirmedBanner]);

  // Live visitor tracking for the staff dashboard (سندك-admin's "Live
  // Visitors Now") — one row per browser session (cached in sessionStorage,
  // so a reload doesn't start a new one), country/city read once from
  // api/geo.js (a Vercel serverless function — every request to it already
  // carries Vercel's own x-vercel-ip-country/-city headers, no third-party
  // geo-IP lookup needed), then a heartbeat keeps last_seen_at fresh so the
  // admin side can tell who's actually still here vs. gone. Best-effort
  // throughout — any failure here must never affect the app itself.
  useEffect(() => {
    let sessionId;
    try {
      sessionId = sessionStorage.getItem('sndk_session_id');
      if (!sessionId) {
        sessionId = crypto.randomUUID();
        sessionStorage.setItem('sndk_session_id', sessionId);
      }
    } catch { sessionId = crypto.randomUUID(); }

    let geo = { country: null, city: null };
    let cancelled = false;
    // supabase-js's .upsert() (INSERT ... ON CONFLICT DO UPDATE) gets
    // rejected by RLS here even on a session_id that has no existing row at
    // all — seemingly a PostgREST/RLS quirk with ON CONFLICT specifically
    // (plain INSERT and plain UPDATE both work fine on their own, confirmed
    // directly against the REST API). Insert-once-then-always-update sidesteps
    // it entirely: the first beat tries a plain insert (23505 = someone/some
    // earlier tab already created this session's row — fine, ignore it),
    // every beat (including that first one) then does a plain update.
    let inserted = false;
    const beat = () => {
      const row = {
        profile_id: user?.id ?? null,
        country: geo.country,
        city: geo.city,
        platform: 'web',
        current_page: page,
        last_seen_at: new Date().toISOString(),
      };
      if (inserted) {
        supabase.from('site_visits').update(row).eq('session_id', sessionId).then(() => {});
        return;
      }
      supabase.from('site_visits').insert({ session_id: sessionId, ...row }).then(({ error }) => {
        inserted = true;
        // 23505 = a row for this session_id already exists (an earlier tab/
        // reload in the same sessionStorage session beat us to it) — just
        // fall back to updating it instead.
        if (error?.code === '23505') {
          supabase.from('site_visits').update(row).eq('session_id', sessionId).then(() => {});
        }
      });
    };

    fetch('/api/geo').then(r => r.json()).then(data => {
      if (cancelled) return;
      geo = data || geo;
      beat();
    }).catch(() => beat());

    const interval = setInterval(beat, 30000);
    return () => { cancelled = true; clearInterval(interval); };
  }, [user?.id]);

  // Beats current_page immediately on every page change instead of waiting
  // up to 30s for the next heartbeat — a plain update (not the full
  // insert-once dance above), since by the time `page` can change the
  // session row already exists. No-ops silently if it doesn't yet (very
  // first render, before the effect above has created it).
  useEffect(() => {
    let sessionId;
    try { sessionId = sessionStorage.getItem('sndk_session_id'); } catch { sessionId = null; }
    if (!sessionId) return;
    supabase.from('site_visits')
      .update({ current_page: page, last_seen_at: new Date().toISOString() })
      .eq('session_id', sessionId)
      .then(() => {});
  }, [page]);

  // Staff-shared signing link — waits for the initial session check
  // (authChecked) so an already-logged-in customer never sees a login
  // prompt flash before their session restores.
  useEffect(() => {
    if (!authChecked) return;
    const jc = new URLSearchParams(window.location.search).get('jc');
    if (!jc) return;
    window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    setDeepLinkJobNumber(jc);
    setPendingQuotCount(0);
    setPage('orders');
    setMenuOpen(false);
    if (!user) setAuthModal('signin');
    // user is read deliberately without being a dep — this must only run once
    // per authChecked flip, not re-run (and re-open the signin modal) every
    // time user changes afterward.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authChecked]);

  // Spare-part request link (?pr=<request_number>) — what a push
  // notification about a parts request opens; same auth wait as ?jc=.
  useEffect(() => {
    if (!authChecked) return;
    const pr = new URLSearchParams(window.location.search).get('pr');
    if (!pr) return;
    window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    setHighlightRequestNumber(pr);
    setPage('orders');
    setMenuOpen(false);
    if (!user) setAuthModal('signin');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authChecked]);

  // Referral invite link (/invite/<CODE>) — waits for authChecked for the
  // same reason ?jc= does: an already-logged-in customer should never see
  // the sign-up modal flash open with someone else's code.
  useEffect(() => {
    if (!authChecked || user) return;
    const match = window.location.pathname.match(/\/invite\/([^/?#]+)/i);
    if (!match) return;
    window.history.replaceState(null, '', '/');
    setDeepLinkReferralCode(match[1].toUpperCase());
    setAuthModal('signup');
    setMenuOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authChecked]);

  // Public parts-quote link — opens immediately, no auth wait (see the
  // publicShareToken comment above for why this one's different from ?jc=).
  useEffect(() => {
    const po = new URLSearchParams(window.location.search).get('po');
    if (!po) return;
    window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    setPublicShareToken(po);
    setPage('part-quote');
    setMenuOpen(false);
  }, []);

  // Staff-shared quick-quote link (?qq=<share_token>) — opens immediately,
  // no auth wait, same reasoning as ?po= above: a public preview first,
  // login only required to actually approve (see PublicQuickQuoteView).
  useEffect(() => {
    const qq = new URLSearchParams(window.location.search).get('qq');
    if (!qq) return;
    window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    setPublicQuoteToken(qq);
    setPage('quick-quote');
    setMenuOpen(false);
  }, []);

  // Staff-shared review link (?review=<review_share_token>) — opens
  // immediately, no auth wait, no login required at all (see
  // publicShareToken above for the same reasoning): a page of its own
  // (PublicReviewView) handles everything through the token alone.
  useEffect(() => {
    const reviewToken = new URLSearchParams(window.location.search).get('review');
    if (!reviewToken) return;
    window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    setPublicReviewToken(reviewToken);
    setPage('public-review');
    setMenuOpen(false);
  }, []);

  // Returning from a SkipCash hosted-checkout redirect — "the browser came
  // back" doesn't by itself mean the card was actually charged (a decline
  // or the customer just backing out on SkipCash's own page looks
  // identical), so this asks SkipCash directly what really happened instead
  // of assuming success. The payments row itself still only ever gets
  // written by skipcash-webhook server-to-server — this call is read-only,
  // purely to pick the right message to show.
  useEffect(() => {
    if (!authChecked) return;
    const params = new URLSearchParams(window.location.search);
    const skipcashOrder = params.get('skipcash_order');
    if (!skipcashOrder) return;
    let skipcashId = null;
    try { skipcashId = sessionStorage.getItem('skipcash_pending_id') || null; sessionStorage.removeItem('skipcash_pending_id'); } catch { /* fine, falls back below */ }
    window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    setPendingQuotCount(0);
    setPage('orders');
    setMenuOpen(false);

    const fallbackMsg = isRtl
      ? '⏳ جارٍ التحقق من عملية الدفع. ستظهر الدفعة في طلبك فور تأكيدها، وإذا لم تكتمل يبقى المبلغ مستحقًا ويمكنك المحاولة مرة أخرى.'
      : '⏳ We are verifying your payment. It will appear on your order once confirmed; if it did not go through, the amount stays due and you can try again.';
    if (!skipcashId) { alert(fallbackMsg); return; }

    (async () => {
      // A couple of retries — right after redirect SkipCash can briefly
      // still report the pre-checkout "new" status before settling.
      for (let attempt = 0; attempt < 8; attempt++) {
        const { data } = await supabase.functions.invoke('skipcash-payment', {
          body: { action: 'status', orderId: skipcashOrder, skipcashId },
        });
        const statusId = data?.statusId;
        if (statusId === 2) {
          alert(isRtl ? '✅ تم الدفع بنجاح' : '✅ Payment successful');
          return;
        }
        if ([3, 4, 5].includes(statusId)) {
          alert(isRtl
            ? '⚠️ لم يكتمل الدفع (تم إلغاؤه أو رفضه) — حاول مرة أخرى'
            : '⚠️ Payment was not completed (cancelled or declined) — please try again');
          return;
        }
        if (attempt < 7) await new Promise(r => setTimeout(r, 2000));
      }
      // Inconclusive after retrying (still "new"/pending, or the check
      // itself failed) — same reassuring fallback as before; the webhook
      // will still settle this on its own if it does go through.
      alert(fallbackMsg);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authChecked]);

  // Same as the job-card return-handler above, but for a spare-parts
  // request's SkipCash checkout (see PartOrderPaymentModal's paySkipcash) —
  // a distinct query param and sessionStorage key so the two can never
  // collide. part_order_payments only ever gets written by
  // skipcash-parts-webhook server-to-server; this is read-only.
  useEffect(() => {
    if (!authChecked) return;
    const params = new URLSearchParams(window.location.search);
    const poSkipcashOrder = params.get('po_skipcash_order');
    if (!poSkipcashOrder) return;
    let skipcashId = null;
    try { skipcashId = sessionStorage.getItem('skipcash_parts_pending_id') || null; sessionStorage.removeItem('skipcash_parts_pending_id'); } catch { /* fine, falls back below */ }
    window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    setPendingQuotCount(0);
    setPage('orders');
    setMenuOpen(false);

    const fallbackMsg = isRtl
      ? '⏳ جارٍ التحقق من عملية الدفع. ستظهر الدفعة في طلبك فور تأكيدها، وإذا لم تكتمل يبقى المبلغ مستحقًا ويمكنك المحاولة مرة أخرى.'
      : '⏳ We are verifying your payment. It will appear on your request once confirmed; if it did not go through, the amount stays due and you can try again.';
    if (!skipcashId) { alert(fallbackMsg); return; }

    (async () => {
      for (let attempt = 0; attempt < 8; attempt++) {
        const { data } = await supabase.functions.invoke('skipcash-parts-payment', {
          body: { action: 'status', partOrderId: poSkipcashOrder, skipcashId },
        });
        const statusId = data?.statusId;
        if (statusId === 2) {
          alert(isRtl ? '✅ تم الدفع بنجاح' : '✅ Payment successful');
          return;
        }
        if ([3, 4, 5].includes(statusId)) {
          alert(isRtl
            ? '⚠️ لم يكتمل الدفع (تم إلغاؤه أو رفضه) — حاول مرة أخرى'
            : '⚠️ Payment was not completed (cancelled or declined) — please try again');
          return;
        }
        if (attempt < 7) await new Promise(r => setTimeout(r, 2000));
      }
      alert(fallbackMsg);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authChecked]);

  // Same pattern again, for a wallet top-up's SkipCash checkout (see
  // ProfileView's paySkipcashTopup) — its own query param/sessionStorage
  // key/function, so it can never collide with the other two.
  // wallet_transactions only ever gets its confirmed row written by
  // skipcash-wallet-webhook server-to-server; this is read-only.
  useEffect(() => {
    if (!authChecked) return;
    const params = new URLSearchParams(window.location.search);
    const walletSkipcashOrder = params.get('wallet_skipcash_order');
    if (!walletSkipcashOrder) return;
    let skipcashId = null;
    try { skipcashId = sessionStorage.getItem('skipcash_wallet_pending_id') || null; sessionStorage.removeItem('skipcash_wallet_pending_id'); } catch { /* fine, falls back below */ }
    window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    setPage('profile');
    setMenuOpen(false);

    const fallbackMsg = isRtl
      ? '⏳ جارٍ التحقق من عملية الدفع. سيُضاف المبلغ إلى محفظتك فور تأكيده، وإذا لم تكتمل العملية يمكنك المحاولة مرة أخرى.'
      : '⏳ We are verifying your payment. It will be added to your wallet once confirmed; if it did not go through, you can try again.';
    if (!skipcashId) { alert(fallbackMsg); return; }

    (async () => {
      for (let attempt = 0; attempt < 8; attempt++) {
        const { data } = await supabase.functions.invoke('skipcash-wallet-payment', {
          body: { action: 'status', skipcashId },
        });
        const statusId = data?.statusId;
        if (statusId === 2) {
          alert(isRtl ? '✅ تم الدفع بنجاح' : '✅ Payment successful');
          return;
        }
        if ([3, 4, 5].includes(statusId)) {
          alert(isRtl
            ? '⚠️ لم يكتمل الدفع (تم إلغاؤه أو رفضه) — حاول مرة أخرى'
            : '⚠️ Payment was not completed (cancelled or declined) — please try again');
          return;
        }
        if (attempt < 7) await new Promise(r => setTimeout(r, 2000));
      }
      alert(fallbackMsg);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authChecked]);

  // One at a time — picks the oldest closed job card this customer hasn't
  // reviewed yet, so the Home banner always has a single, well-defined
  // target to open the rating form for.
  const loadPendingReviewCount = async (userId) => {
    const { data } = await supabase.from('appointments')
      .select('job_cards(id, is_closed, closed_at)')
      .eq('profile_id', userId);
    const closed = (data || [])
      .flatMap(a => a.job_cards || [])
      .filter(jc => jc.is_closed)
      .sort((a, b) => new Date(a.closed_at || 0) - new Date(b.closed_at || 0));
    if (!closed.length) { setPendingReviewCount(0); setPendingReviewJobCardId(null); return; }
    const { data: existing } = await supabase.from('reviews').select('job_card_id').in('job_card_id', closed.map(c => c.id));
    const reviewedIds = new Set((existing || []).map(r => r.job_card_id));
    const pending = closed.filter(c => !reviewedIds.has(c.id));
    setPendingReviewCount(pending.length);
    setPendingReviewJobCardId(pending[0]?.id || null);
  };

  const loadReferenceData = () => {
    // Load dynamic car brands, categories, and brand-category links
    supabase.from('car_brands').select('id,name_ar,name_en').or('is_active.eq.true,is_active.is.null').order('sort_order').order('id')
      .then(({ data }) => { if (data?.length) setCarBrands(data); });
    supabase.from('car_categories').select('id,name_ar,name_en').or('is_active.eq.true,is_active.is.null').order('sort_order').order('id')
      .then(({ data }) => { if (data?.length) setCarCategories(data); });
    supabase.from('brand_categories').select('brand_id,category_id')
      .then(({ data }) => { if (data) setBrandCategories(data); });
    // Load service categories and sub-services from Supabase
    supabase.from('service_categories').select('*').eq('is_active', true)
      .order('sort_order', { ascending:true, nullsFirst:false }).order('id')
      .then(({ data }) => { if (data) setServiceCategories(data); });
    supabase.from('services').select('*').eq('is_active', true)
      .order('sort_order', { ascending:true, nullsFirst:false }).order('id')
      .then(({ data }) => { if (data) setAllSubServices(data); });
    // Load all active announcements for slideshow
    supabase.from('announcements').select('*').eq('is_active', true).order('id', { ascending:false })
      .then(({ data }) => { if (data?.length) setHomeAnnouncements(data); });
    // Staff-controlled appointment time slots (capacity, open/closed)
    supabase.from('time_slots').select('*').eq('is_active', true).order('sort_order').order('slot_key')
      .then(({ data }) => { if (data) setTimeSlots(data); });
  };
  useEffect(() => {
    // Email links (signup confirmation, password reset) point at sndkqa.com
    // itself — /?token_hash=…&type=signup|recovery — instead of the Supabase
    // project domain, which made Outlook/Hotmail treat them as phishing.
    // Verify the token here; success signs the customer in (and, for a
    // reset, the PASSWORD_RECOVERY event below opens NewPasswordModal).
    const qp = new URLSearchParams(window.location.search);
    const linkToken = qp.get('token_hash'), linkType = qp.get('type');
    if (linkToken && linkType) {
      qp.delete('token_hash'); qp.delete('type');
      window.history.replaceState(null, '', window.location.pathname + (qp.toString() ? `?${qp}` : '') + window.location.hash);
      supabase.auth.verifyOtp({ token_hash: linkToken, type: linkType }).then(({ error }) => {
        const ar = (localStorage.getItem('sndk_lang') || document.documentElement.lang || 'ar') !== 'en';
        if (error) {
          setAuthLinkNotice({ ok: false, text: linkType === 'recovery'
            ? (ar ? 'رابط إعادة تعيين كلمة المرور منتهي الصلاحية أو سبق استخدامه. يُرجى طلب رابط جديد من "نسيت كلمة المرور".' : 'This password reset link has expired or was already used. Please request a new one from "Forgot password".')
            : (ar ? 'رابط التفعيل منتهي الصلاحية أو سبق استخدامه. إذا كان حسابك مفعّلًا يمكنك تسجيل الدخول مباشرةً، وإلا يُرجى طلب رسالة تفعيل جديدة.' : 'This confirmation link has expired or was already used. If your account is already active, just sign in; otherwise request a new confirmation email.') });
        } else if (linkType === 'recovery') {
          setShowNewPassword(true);
        } else {
          setAuthLinkNotice({ ok: true, text: ar ? 'تم تفعيل بريدك الإلكتروني بنجاح. مرحبًا بك في سندك!' : 'Your email is confirmed. Welcome to SNDK!' });
        }
      });
    }
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) { fetchProfile(session.user.id); registerPushSubscription(session.user.id); loadPendingReviewCount(session.user.id); }
      setAuthChecked(true);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') { setShowNewPassword(true); return; }
      setUser(session?.user ?? null);
      if (session?.user) { fetchProfile(session.user.id); if (event === 'SIGNED_IN') { registerPushSubscription(session.user.id); loadPendingReviewCount(session.user.id); } }
      else { setProfile(null); setPendingReviewCount(0); setPendingReviewJobCardId(null); }
    });
    loadReferenceData();
    return () => subscription.unsubscribe();
  }, []);
  useLiveTables(['car_brands', 'car_categories', 'brand_categories', 'service_categories', 'services', 'announcements', 'time_slots'], loadReferenceData);

  const handleSignOut = async () => {
    // Before signOut() invalidates the session — the delete's RLS check
    // needs auth.uid() to still match this row's user_id.
    await unregisterPushSubscription();
    await supabase.auth.signOut();
    setUser(null); setProfile(null); resetForm(); clearCart(); setMenuOpen(false);
    setPage('home');
  };

  // Called after successful login
  const handleAuthSuccess = () => {
    setAuthModal(null);
    if (authReason === 'book' || authReason === 'quote') {
      // formData.isQuoteOnly was already set by startBooking/startQuoteRequest
      // before the auth modal opened, so both reasons land on the same step.
      setAuthReason(null);
      setShowBelongingsNotice(true);
    }
  };

  // الانتقال لصفحة الخدمات (مع اختياري تحديد سيارة مسبقاً)
  const handleBookNow = () => goServices?.();
  const bookFromProfile = (car) => {
    if (car) {
      const brand = carBrands.find(b => b.name_ar === car.car_type || b.name_en === car.car_type);
      setFormData(p => ({
        ...p,
        carId: car.id,
        carBrandKey: car.car_type || '',
        carBrandId: brand?.id || null,
        carCategoryKey: car.car_category || '',
        carModel: car.production_year?.toString() || '',
      }));
    }
    goServices();
  };

  // بدء الحجز من سلة الخدمات — every entry into the booking flow shows the
  // personal-belongings disclaimer first (see showBelongingsNotice), fresh
  // each time, before landing on DetailsStep.
  const startBooking = () => {
    if (cart.length === 0) return;
    setFormData(p => ({ ...p, isQuoteOnly: false }));
    if (!user) { setAuthReason('book'); setAuthModal('signup'); return; }
    setShowBelongingsNotice(true);
  };

  // Same flow as booking, minus scheduling — for a customer who just wants
  // a price before committing to bring the car in at all.
  const startQuoteRequest = () => {
    if (cart.length === 0) return;
    setFormData(p => ({ ...p, isQuoteOnly: true }));
    if (!user) { setAuthReason('quote'); setAuthModal('signup'); return; }
    setShowBelongingsNotice(true);
  };
  const acknowledgeBelongingsNotice = () => {
    setShowBelongingsNotice(false);
    setPage('booking'); setStep(2);
  };

  const goHome     = () => { setPage('home'); setStep(1); resetForm(); setMenuOpen(false); };
  // No standalone "services" page anymore — everything it showed now lives
  // inline on Home itself (see ServicesView's embedded render in HomeView),
  // so this just takes you there with a clean slate (nothing expanded).
  const goServices = () => { setPage('home'); setExpandedService(null); setMenuOpen(false); };
  const goCare     = () => { setPage('care'); setMenuOpen(false); };
  const goPeriodic  = () => { setPage('periodic'); setMenuOpen(false); };
  const goDiagnosis = () => { setPage('diagnosis'); setMenuOpen(false); };
  const goContact  = () => { setPage('contact'); setMenuOpen(false); };
  const goFaq      = () => { setPage('faq'); setMenuOpen(false); };
  const goParts    = () => {
    if (!user) { setAuthModal('signin'); return; }
    setPage('parts'); setMenuOpen(false);
  };
  const goRenewal  = () => {
    if (!user) { setAuthModal('signin'); return; }
    setPage('renewal'); setMenuOpen(false);
  };
  const goProfile  = () => {
    if (!user) { setAuthModal('signin'); return; }
    setPage('profile'); setMenuOpen(false);
  };
  const goOrders   = () => {
    if (!user) { setAuthModal('signin'); return; }
    setPendingQuotCount(0); // clear badge when user opens orders
    setPage('orders'); setMenuOpen(false);
  };

  const shared = { lang, tr, formData, setFormData, setStep, isRtl, user, profile, setAuthModal, carBrands, carCategories, brandCategories, serviceCategories, allSubServices, cart, addToCart, removeFromCart, startBooking, startQuoteRequest, timeSlots };

  const isBooking = page === 'booking' && step >= 2;

  return (
    <div dir={isRtl?'rtl':'ltr'} className="font-cairo" style={{ minHeight:'100vh', background:C.bg, color:C.text }}>
      <SmartAppBanner isRtl={isRtl}/>
      {emailConfirmedBanner && (
        <div className="fixed top-0 inset-x-0 z-[100] flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-white"
          style={{ background:'#16a34a' }}>
          <CheckCircle2 size={18}/>
          <span>{tr.emailConfirmedMsg}</span>
          <button onClick={()=>setEmailConfirmedBanner(false)} className="ms-2 opacity-80 hover:opacity-100"><X size={16}/></button>
        </div>
      )}
      <div className="md:flex md:h-screen md:overflow-hidden">

        {/* ══ DESKTOP SIDEBAR ══ */}
        <aside className="hidden md:flex md:flex-col md:w-72 md:flex-shrink-0 md:h-full"
          style={{ background:C.panel, borderInlineEnd:`1px solid ${C.border}` }}>
          <div className="flex items-center justify-center px-2 py-1" style={{ borderBottom:`1px solid ${C.border}` }}>
            <AnimatedLogo style={{ width:'100%', height:'auto' }} onClick={goHome}/>
          </div>
          <nav className="flex-1 px-3 py-5 space-y-1">
            {[
              { icon:Home,          label:tr.navHome,    active:page==='home',     action:goHome },
              { icon:ClipboardList, label:tr.navOrders,  active:page==='orders',   action:goOrders },
              { icon:User,          label:tr.navProfile,  active:page==='profile',  action:goProfile },
              { icon:Phone,         label:tr.navContact,  active:page==='contact', action:goContact },
              { icon:HelpCircle,    label:isRtl?'الأسئلة الشائعة':'FAQ', active:page==='faq', action:goFaq },
            ].map((item,i) => (
              <button key={i} onClick={item.action}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all"
                style={item.active ? { background:C.navActiveBg, color:C.navActiveTxt, boxShadow:`0 0 20px ${C.navActiveBg}50` } : { color:C.muted }}>
                <item.icon size={17}/>{item.label}
              </button>
            ))}
          </nav>

          {/* ── Sidebar Cart Widget (always visible, clickable) ── */}
          <div className="px-3 pb-3">
            <div onClick={() => setCartOpen(true)} className="rounded-2xl p-3 transition-all cursor-pointer" style={{
              background: cart.length > 0 ? `${C.gold}18` : `${C.gold}0A`,
              border: `1px solid ${cart.length > 0 ? `${C.gold}55` : `${C.gold}28`}`,
              boxShadow: cart.length > 0 ? `0 2px 14px ${C.gold}22` : 'none',
            }}>
              <div className="flex items-center gap-2 mb-2">
                <ShoppingCart size={14} style={{ color: cart.length > 0 ? C.gold : `${C.gold}80` }}/>
                <span className="text-xs font-black" style={{ color: cart.length > 0 ? C.gold : C.muted }}>
                  {isRtl ? 'سلة الخدمات' : 'Service Cart'}
                </span>
                {cart.length > 0 && (
                  <span className="ms-auto text-[10px] font-black px-1.5 py-0.5 rounded-full"
                    style={{ background:C.gold, color:C.btnTxt }}>{cart.length}</span>
                )}
              </div>
              {cart.length === 0 ? (
                <p className="text-[11px]" style={{ color:C.muted }}>
                  {isRtl ? 'سلتك فارغة، يرجى اختيار خدمة للحجز أو لطلب عرض سعر' : 'Your cart is empty, please choose a service to book or request a quote'}
                </p>
              ) : (
                <>
                  <div className="space-y-1.5 mb-3">
                    {cart.slice(0, 4).map(item => (
                      <div key={item.id} className="flex items-center gap-2">
                        <div className="w-1 h-1 rounded-full flex-shrink-0" style={{ background:C.gold }}/>
                        <span className="text-[11px] truncate flex-1 font-semibold" style={{ color:C.text }}>{item.name}</span>
                        <button onClick={e => { e.stopPropagation(); removeFromCart(item.id); }}
                          className="flex-shrink-0 p-0.5 rounded transition-colors hover:opacity-70"
                          style={{ color:C.muted }}>
                          <X size={10}/>
                        </button>
                      </div>
                    ))}
                    {cart.length > 4 && (
                      <p className="text-[10px] ps-3" style={{ color:C.muted }}>
                        +{cart.length - 4} {isRtl ? 'خدمات أخرى' : 'more'}
                      </p>
                    )}
                  </div>
                  <button onClick={e => { e.stopPropagation(); startBooking(); }}
                    className="w-full py-2 rounded-xl text-xs font-black transition-all active:scale-95"
                    style={{ background:C.gold, color:C.btnTxt, boxShadow:`0 2px 10px ${C.gold}50` }}>
                    {!user && <Lock size={10} className="inline me-1.5"/>}
                    {isRtl ? 'احجز الكل ←' : 'Book All →'}
                  </button>
                  <button onClick={e => { e.stopPropagation(); startQuoteRequest(); }}
                    className="w-full mt-1.5 py-1.5 rounded-xl text-[10px] font-bold transition-all active:scale-95"
                    style={{ background:'transparent', color:C.muted, border:`1px dashed ${C.border}` }}>
                    {!user && <Lock size={9} className="inline me-1"/>}
                    {isRtl ? 'طلب عرض سعر فقط' : 'Request a quote only'}
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="px-3 py-4 space-y-2" style={{ borderTop:`1px solid ${C.border}` }}>
            {user ? (
              <div className="space-y-2">
                <button onClick={goProfile} className="w-full px-3 py-2 rounded-xl text-start transition-all" style={{ background:`${C.gold}12` }}>
                  <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color:`${C.textAccent}88` }}>{tr.loggedAs}</p>
                  <p className="text-sm font-bold truncate" style={{ color:C.textAccent }}>{profile?.full_name||user.email}</p>
                </button>
                <button onClick={handleSignOut}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all"
                  style={{ border:`1px solid rgba(255,100,100,0.25)`, color:'rgba(255,120,120,0.8)' }}>
                  {tr.signOut}
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <button onClick={()=>setAuthModal('signin')} className="w-full py-2.5 rounded-xl text-sm font-black transition-all" style={{ background:C.gold, color:C.btnTxt }}>{tr.signIn}</button>
                <button onClick={()=>setAuthModal('signup')} className="w-full py-2.5 rounded-xl text-sm font-semibold transition-all" style={{ border:`1px solid ${C.border}`, color:C.gold }}>{tr.signUp}</button>
              </div>
            )}
            <div className="flex gap-2">
              <button onClick={()=>changeLang(l=>l==='ar'?'en':'ar')}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all"
                style={{ color:C.muted }}>
                <Globe size={12}/>{tr.switchLang}
              </button>
              <button onClick={toggleTheme}
                className="flex items-center justify-center px-3 py-2 rounded-xl transition-all"
                style={{ color:C.muted, border:`1px solid ${C.border}` }}
                title={theme==='dark'?(isRtl?'النمط الفاتح':'Light Mode'):(isRtl?'النمط الداكن':'Dark Mode')}>
                {theme==='dark' ? <Sun size={14}/> : <Moon size={14}/>}
              </button>
            </div>
          </div>
        </aside>

        {/* ══ MAIN COLUMN ══ */}
        <div className="flex-1 flex flex-col md:h-full md:overflow-hidden">

          {/* Mobile Header */}
          <header className="md:hidden sticky top-0 z-40 flex items-center justify-between px-4 py-3"
            style={{ background:`${C.panel}F5`, backdropFilter:'blur(16px)', borderBottom:`1px solid ${C.border}` }}>
            <button onClick={()=>setMenuOpen(true)} className="p-2 rounded-lg transition-colors" style={{ color:C.gold }}>
              <Menu size={22}/>
            </button>
            <AnimatedLogo style={{ height:112, width:'auto' }} onClick={goHome}/>
            <div className="flex items-center gap-1">
              <button onClick={toggleTheme} className="p-2 rounded-lg transition-colors" style={{ color:C.gold }}>
                {theme==='dark' ? <Sun size={17}/> : <Moon size={17}/>}
              </button>
              <button onClick={()=>changeLang(l=>l==='ar'?'en':'ar')} className="px-2 py-1 rounded-lg text-xs font-bold" style={{ color:C.gold }}>{tr.switchLang}</button>
              {user ? (
                <button onClick={goProfile} className="w-8 h-8 rounded-full flex items-center justify-center font-black text-sm" style={{ background:C.gold, color:C.btnTxt }}>
                  {(profile?.full_name||user.email||'?')[0].toUpperCase()}
                </button>
              ) : (
                <button onClick={()=>setAuthModal('signin')} className="px-3 py-1.5 rounded-lg text-xs font-black transition-all" style={{ background:C.gold, color:C.btnTxt }}>
                  {tr.signIn}
                </button>
              )}
            </div>
          </header>

          {/* Desktop back bar during booking */}
          {isBooking && (
            <div className="hidden md:flex items-center gap-4 px-8 py-4" style={{ borderBottom:`1px solid ${C.border}`, background:`${C.panel}80` }}>
              <button onClick={()=>setStep(s=>Math.max(2,s-1))}
                className="flex items-center gap-1.5 text-sm font-semibold transition-colors" style={{ color:C.muted }}>
                {isRtl?<ChevronRight size={15}/>:<ChevronLeft size={15}/>}{tr.back}
              </button>
              <div className="flex-1 flex items-center justify-center gap-2">
                {tr.steps.map((s,i) => (
                  <React.Fragment key={i}>
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black transition-all"
                        style={step===i+2 ? { background:C.gold, color:C.btnTxt, boxShadow:`0 0 12px ${C.gold}80` }
                          : step>i+2 ? { background:`${C.gold}25`, color:C.gold }
                          : { background:'rgba(255,255,255,0.06)', color:C.dim }}>
                        {step>i+2?'✓':i+1}
                      </div>
                      <span className="text-xs font-semibold" style={{ color:step===i+2?C.gold:C.dim }}>{s}</span>
                    </div>
                    {i<3&&<div className="w-8 h-px" style={{ background:step>i+2?`${C.gold}40`:'rgba(255,255,255,0.08)' }}/>}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}

          {/* Page Content */}
          <main className="flex-1 overflow-y-auto pb-24 md:pb-8">
            {page==='home'    && (COMPLIANCE_MODE && !user
              ? <ComplianceLandingView isRtl={isRtl} setAuthModal={setAuthModal}/>
              : <HomeView {...shared} onBookNow={handleBookNow} goServices={goServices} homeAnnouncements={homeAnnouncements} goOrders={goOrders} goParts={goParts} goRenewal={goRenewal} goCare={goCare} goPeriodic={goPeriodic} goDiagnosis={goDiagnosis} pendingQuotCount={pendingQuotCount} pendingReviewCount={pendingReviewCount} pendingReviewJobCardId={pendingReviewJobCardId} onReviewSubmitted={()=>loadPendingReviewCount(user.id)} expanded={expandedService} setExpanded={setExpandedService} theme={theme}/>)}
            {page==='care'    && <CarCareView lang={lang} isRtl={isRtl} serviceCategories={serviceCategories} allSubServices={allSubServices} cart={cart} addToCart={addToCart} removeFromCart={removeFromCart} goHome={goHome}/>}
            {page==='periodic'  && <CarCareView lang={lang} isRtl={isRtl} serviceCategories={serviceCategories} allSubServices={allSubServices} cart={cart} addToCart={addToCart} removeFromCart={removeFromCart} goHome={goHome} catNames={PERIODIC_CAT_NAMES} showUnsureCard/>}
            {page==='diagnosis' && <CarCareView lang={lang} isRtl={isRtl} serviceCategories={serviceCategories} allSubServices={allSubServices} cart={cart} addToCart={addToCart} removeFromCart={removeFromCart} goHome={goHome} catNames={DIAGNOSIS_CAT_NAMES} showUnsureCard/>}
            {page==='renewal' && user && <RenewalFlowView key="renewal" lang={lang} tr={tr} isRtl={isRtl} user={user} profile={profile} carBrands={carBrands} carCategories={carCategories} brandCategories={brandCategories} timeSlots={timeSlots} serviceCategories={serviceCategories} allSubServices={allSubServices} goHome={goHome} goOrders={goOrders}/>}
            {page==='profile' && user && <ProfileView lang={lang} tr={tr} isRtl={isRtl} profile={profile} user={user} onBook={(car)=>bookFromProfile(car)} goServices={goServices} goOrders={goOrders} onProfileUpdated={()=>fetchProfile(user.id)} carBrands={carBrands} carCategories={carCategories} brandCategories={brandCategories}/>}
            {page==='orders'  && <MyOrdersView lang={lang} tr={tr} isRtl={isRtl} user={user} profile={profile} onCountChange={setPendingQuotCount} theme={theme} highlightJobNumber={deepLinkJobNumber} highlightRequestNumber={highlightRequestNumber}/>}
            {page==='contact' && <ContactView isRtl={isRtl} user={user}/>}
            {page==='faq' && <FaqPageView isRtl={isRtl}/>}
            {page==='part-quote' && <PublicPartOrderView isRtl={isRtl} user={user} token={publicShareToken}
              onApproveClick={(requestNumber)=>{ setHighlightRequestNumber(requestNumber); setPage('orders'); if (!user) setAuthModal('signin'); }}/>}
            {page==='public-review' && <PublicReviewView isRtl={isRtl} token={publicReviewToken}/>}
            {page==='quick-quote' && <PublicQuickQuoteView isRtl={isRtl} user={user} token={publicQuoteToken} carBrands={carBrands} carCategories={carCategories}
              onNeedsAuth={()=>setAuthModal('signin')}
              onApproved={(result)=>{
                if (result.kind === 'service') setDeepLinkJobNumber(result.job_number);
                else setHighlightRequestNumber(result.request_number);
                setPage('orders');
              }}/>}
            {page==='parts'   && <PartsFlowView lang={lang} isRtl={isRtl} user={user} profile={profile} goHome={goHome} carBrands={carBrands} carCategories={carCategories}/>}
            {page==='booking' && step===2 && <DetailsStep {...shared} prevStep={()=>setPage('home')}/>}
            {page==='booking' && step===3 && <ScheduleStep {...shared} prevStep={()=>setStep(2)}/>}
            {page==='booking' && step===4 && <ReviewStep   {...shared} prevStep={()=>setStep(formData.isQuoteOnly ? 2 : 3)} loading={loading} setLoading={setLoading}/>}
            {page==='booking' && step===5 && <SuccessStep  tr={tr} isRtl={isRtl} name={formData.name} isQuoteOnly={formData.isQuoteOnly} date={formData.date} timeKey={formData.timeKey} resetAll={()=>{ resetForm(); clearCart(); setPage('home'); setStep(1); }} goOrders={()=>{ resetForm(); clearCart(); setStep(1); goOrders(); }}/>}
          </main>

          {/* Mobile Bottom Nav — matches the app's floating rounded glass
              capsule (maroon-tinted blur, gold pill behind the active item)
              instead of the old flush full-width bar. */}
          <nav className="bottom-nav-glass md:hidden fixed bottom-3 inset-x-3 z-40 flex items-center justify-around px-2 py-2 rounded-[28px]"
            style={{ background:'rgba(114,47,55,0.32)', backdropFilter:'blur(20px)', WebkitBackdropFilter:'blur(20px)', border:'1px solid rgba(255,255,255,0.16)', boxShadow:'0 8px 28px rgba(0,0,0,0.35)' }}>
            <MobNavItem icon={Home}         label={tr.navHome}    active={page==='home'}    onClick={goHome}/>
            <button onClick={()=>handleBookNow()}
              className="fab-glass relative -top-5 w-14 h-14 rounded-full flex items-center justify-center transition-all active:scale-95"
              style={{ background:C.gold, boxShadow:`0 0 24px ${C.gold}90` }}>
              <Plus size={24} color={C.bg} strokeWidth={2.5}/>
            </button>
            <MobNavItem icon={ClipboardList} label={tr.navOrders} active={page==='orders'}  onClick={goOrders} badge={page==='orders'?0:pendingQuotCount}/>
            <button onClick={() => setCartOpen(true)} className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-2xl"
              style={{ background: cart.length > 0 ? 'rgba(255,203,116,0.20)' : 'transparent' }}>
              <div className="relative">
                <ShoppingCart size={18} color={cart.length > 0 ? C.gold : 'rgba(255,255,255,0.55)'}/>
                {cart.length > 0 && (
                  <span className="absolute -top-1.5 -end-1.5 min-w-[14px] h-[14px] px-0.5 rounded-full text-[8px] font-black flex items-center justify-center"
                    style={{ background:'#ef4444', color:'#fff' }}>
                    {cart.length > 9 ? '9+' : cart.length}
                  </span>
                )}
              </div>
              <span className="text-[9px] font-semibold" style={{ color: cart.length > 0 ? C.gold : 'rgba(255,255,255,0.55)' }}>
                {isRtl ? 'سلتي' : 'Cart'}
              </span>
            </button>
          </nav>
        </div>
      </div>

      {/* ── App-level Cart Drawer ── */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end" style={{ background:'rgba(0,0,0,0.65)', direction:isRtl?'rtl':'ltr' }}
          onClick={() => setCartOpen(false)}>
          <div className="rounded-t-3xl p-5 pb-10 flex flex-col gap-4 max-h-[80vh]"
            style={{ background:C.panel, border:`1px solid ${C.gold}25` }}
            onClick={e => e.stopPropagation()}>
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingCart size={18} style={{ color:C.gold }}/>
                <h3 className={`font-black ${C.selectCls} text-base`}>
                  {isRtl ? 'سلة الخدمات' : 'Service Cart'}
                </h3>
                {cart.length > 0 && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background:`${C.gold}22`, color:C.gold }}>
                    {cart.length}
                  </span>
                )}
              </div>
              <button onClick={() => setCartOpen(false)} className="p-1 rounded-lg" style={{ color:C.muted }}>
                <X size={18}/>
              </button>
            </div>
            {/* Items or empty state */}
            {cart.length === 0 ? (
              <div className="py-10 flex flex-col items-center gap-3">
                <ShoppingCart size={40} style={{ color:`${C.gold}30` }}/>
                <p className="text-sm" style={{ color:C.muted }}>
                  {isRtl ? 'سلتك فارغة، يرجى اختيار خدمة للحجز أو لطلب عرض سعر' : 'Your cart is empty, please choose a service to book or request a quote'}
                </p>
                <button onClick={() => { setCartOpen(false); goServices(); }}
                  className="mt-2 px-5 py-2.5 rounded-xl text-sm font-bold"
                  style={{ background:`${C.gold}18`, color:C.gold, border:`1px solid ${C.gold}30` }}>
                  {isRtl ? '← تصفح الخدمات' : 'Browse services →'}
                </button>
              </div>
            ) : (
              <>
                <div className="overflow-y-auto flex-1 space-y-2" style={{ maxHeight:'45vh' }}>
                  {cart.map(item => (
                    <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl"
                      style={{ background:`${C.gold}10`, border:`1px solid ${C.gold}20` }}>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-bold ${C.selectCls} truncate`}>{item.name}</p>
                        <p className="text-xs mt-0.5" style={{ color:C.muted }}>{item.catName}</p>
                      </div>
                      <button onClick={() => removeFromCart(item.id)}
                        className="p-2 rounded-lg flex-shrink-0 transition-all active:scale-90"
                        style={{ background:'rgba(220,50,50,0.12)', color:'#ff6b6b' }}>
                        <Trash2 size={14}/>
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3 pt-1">
                  <button onClick={() => { setCartOpen(false); goServices(); }}
                    className="flex-1 py-3 rounded-xl text-sm font-bold"
                    style={{ background:`${C.gold}15`, color:C.gold, border:`1px solid ${C.gold}25` }}>
                    {isRtl ? '+ إضافة المزيد' : '+ Add more'}
                  </button>
                  <button onClick={() => { setCartOpen(false); startBooking(); }}
                    className="flex-1 py-3 rounded-xl text-sm font-black transition-all active:scale-95"
                    style={{ background:C.gold, color:C.btnTxt, boxShadow:`0 0 16px ${C.gold}40` }}>
                    {!user && <Lock size={10} className="inline me-1.5"/>}
                    {isRtl ? 'احجز الكل ←' : 'Book All →'}
                  </button>
                </div>
                <button onClick={() => { setCartOpen(false); startQuoteRequest(); }}
                  className="w-full py-2.5 rounded-xl text-xs font-bold transition-all active:scale-95"
                  style={{ background:'transparent', color:C.muted, border:`1px dashed ${C.border}` }}>
                  {!user && <Lock size={9} className="inline me-1.5"/>}
                  {isRtl ? 'طلب عرض سعر فقط' : 'Request a quote only'}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex" style={{ direction:isRtl?'rtl':'ltr' }}>
          <div className="absolute inset-0" style={{ background:'rgba(0,0,0,0.65)', backdropFilter:'blur(4px)' }} onClick={()=>setMenuOpen(false)}/>
          <div className="relative w-72 h-full flex flex-col shadow-2xl" style={{ background:C.panel }}>
            <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom:`1px solid ${C.border}` }}>
              <AnimatedLogo style={{ height:96, width:'auto' }} onClick={goHome}/>
              <button onClick={()=>setMenuOpen(false)} style={{ color:C.muted }}><X size={20}/></button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {user && (
                <div className="px-4 py-3 mb-2 rounded-xl" style={{ background:`${C.gold}12` }}>
                  <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color:`${C.textAccent}88` }}>{tr.loggedAs}</p>
                  <p className="text-sm font-bold" style={{ color:C.textAccent }}>{profile?.full_name||user.email}</p>
                </div>
              )}
              {[
                { icon:Home,          label:tr.navHome,    action:goHome },
                { icon:ClipboardList, label:tr.navOrders,  action:goOrders },
                { icon:User,          label:tr.navProfile,  action:goProfile },
                { icon:Phone,         label:tr.navContact,  action:goContact },
                { icon:HelpCircle,    label:isRtl?'الأسئلة الشائعة':'FAQ', action:goFaq },
              ].map((item,i)=>(
                <button key={i} onClick={item.action} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all" style={{ color:C.muted }}>
                  <item.icon size={17}/>{item.label}
                </button>
              ))}
            </nav>
            <div className="p-3 space-y-2" style={{ borderTop:`1px solid ${C.border}` }}>
              {user ? (
                <button onClick={handleSignOut} className="w-full py-2.5 rounded-xl text-sm font-semibold" style={{ border:`1px solid rgba(255,100,100,0.25)`, color:'rgba(255,120,120,0.8)' }}>
                  {tr.signOut}
                </button>
              ) : (
                <>
                  <button onClick={()=>{setAuthModal('signin');setMenuOpen(false);}} className="w-full py-2.5 rounded-xl text-sm font-black" style={{ background:C.gold, color:C.btnTxt }}>{tr.signIn}</button>
                  <button onClick={()=>{setAuthModal('signup');setMenuOpen(false);}} className="w-full py-2.5 rounded-xl text-sm font-semibold" style={{ border:`1px solid ${C.border}`, color:C.gold }}>{tr.signUp}</button>
                </>
              )}
              <div className="flex gap-2">
                <button onClick={()=>{changeLang(l=>l==='ar'?'en':'ar');setMenuOpen(false);}} className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-bold" style={{ color:C.muted }}>
                  <Globe size={12}/>{tr.switchLang}
                </button>
                <button onClick={toggleTheme} className="flex items-center justify-center px-3 py-2 rounded-xl transition-all" style={{ color:C.muted, border:`1px solid ${C.border}` }}>
                  {theme==='dark' ? <Sun size={14}/> : <Moon size={14}/>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {authModal && (
        <AuthModal mode={authModal} setMode={setAuthModal} tr={tr} isRtl={isRtl}
          reason={authReason} onSuccess={handleAuthSuccess} initialReferralCode={deepLinkReferralCode}/>
      )}
      {showNewPassword && (
        <NewPasswordModal tr={tr} isRtl={isRtl} onClose={() => setShowNewPassword(false)}/>
      )}
      {authLinkNotice && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" style={{ background:'rgba(0,0,0,0.75)' }} onClick={() => setAuthLinkNotice(null)}>
          <div className="w-full max-w-sm rounded-2xl p-6 text-center space-y-4" style={{ background:C.panel, border:`1px solid ${C.border}` }} onClick={e => e.stopPropagation()}>
            {authLinkNotice.ok ? <CheckCircle2 size={48} color="#22c55e" className="mx-auto"/> : <AlertCircle size={48} color="#f87171" className="mx-auto"/>}
            <p className="font-bold" style={{ color:C.text }}>{authLinkNotice.text}</p>
            <button onClick={() => setAuthLinkNotice(null)} className="w-full py-3 rounded-xl font-black text-sm" style={{ background:'#722F37', color:'#ffffff' }}>
              {isRtl ? 'حسنًا' : 'OK'}
            </button>
          </div>
        </div>
      )}
      {user && profile && !profile.terms_accepted_at && (
        <TermsGateModal isRtl={isRtl} user={user} onAccepted={setProfile}/>
      )}
      {showBelongingsNotice && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4" style={{ background:'rgba(0,0,0,0.7)' }}>
          <div className="rounded-2xl p-6 max-w-sm w-full text-center space-y-4" style={{ background:C.card, border:`1px solid ${C.gold}30` }}>
            <AlertCircle size={36} style={{ color:C.gold }} className="mx-auto"/>
            <h3 className="font-black text-lg" style={{ color:C.cardText }}>{isRtl?'تنبيه هام':'Important Notice'}</h3>
            <p className="text-sm leading-relaxed" style={{ color:C.cardMuted }}>
              {isRtl
                ? 'فريقنا والورشة غير مسؤولين عن أي متعلقات شخصية تُترك داخل السيارة.'
                : 'Our team and the workshop are not responsible for any personal belongings left inside the car.'}
            </p>
            <button onClick={acknowledgeBelongingsNotice}
              className="w-full py-3 rounded-xl font-black text-sm transition-all active:scale-95"
              style={{ background:C.gold, color:C.btnTxt }}>
              {isRtl?'تم':'OK'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── MY ORDERS VIEW ────────────────────────────────────────────────────
function PaymentRow({ label, amount, status, canPay, disabledHint, onPay, tr, isRtl, cc }) {
  const PAY_ST = {
    paid:    { bg:'rgba(34,197,94,0.15)',  text:'#22c55e', label: tr.ordPaid },
    pending: { bg:'rgba(234,179,8,0.15)',  text:'#eab308', label: tr.ordPayPending },
    unpaid:  { bg:'rgba(100,116,139,0.12)', text:'#94a3b8', label: tr.ordPayReq },
  };
  const st = PAY_ST[status] || PAY_ST.unpaid;
  const labelColor = cc ? cc.sub : C.muted;
  const amountColor = cc ? cc.fg  : C.gold;
  const divColor    = cc ? cc.div : C.border;
  const btnBg       = cc ? cc.fg  : C.gold;
  const btnTxt      = cc ? cc.bg  : C.btnTxt;
  return (
    <div className="px-4 py-3 flex items-center justify-between gap-3"
      style={{ borderTop:`1px solid ${divColor}` }}>
      <div>
        <p className="text-[11px] font-semibold" style={{ color:labelColor }}>{label}</p>
        <p className="text-base font-black" style={{ color:amountColor }}>
          {amount.toFixed(3)} {tr.ordQar}
        </p>
      </div>
      {status === 'paid' && (
        <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ background:st.bg, color:st.text }}>
          {st.label}
        </span>
      )}
      {status === 'pending' && (
        <span className="text-xs font-semibold px-3 py-1 rounded-full" style={{ background:st.bg, color:st.text }}>
          {st.label}
        </span>
      )}
      {status === 'unpaid' && canPay && (
        <button onClick={onPay}
          className="px-4 py-2 rounded-xl text-xs font-black transition-all active:scale-95 hover:brightness-110"
          style={{ background:btnBg, color:btnTxt }}>
          {tr.ordPayReq}
        </button>
      )}
      {status === 'unpaid' && !canPay && disabledHint && (
        <span className="text-[10px] text-end" style={{ color:labelColor, opacity:0.55, maxWidth:'100px' }}>{disabledHint}</span>
      )}
    </div>
  );
}

const parseServices = (st) => {
  if (!st) return null;
  if (st.startsWith('[')) {
    try { return JSON.parse(st); } catch {}
  }
  return null;
};

function SignatureModal({ isRtl, theme, hasParts, onConfirm, onClose, title, subtitle, confirmLabel }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [mode, setMode] = useState('draw');
  const [typedName, setTypedName] = useState('');
  const [saving, setSaving] = useState(false);
  const [wantsOldParts, setWantsOldParts] = useState(null); // null | true | false — required when hasParts
  const lastPos = useRef({ x:0, y:0 });

  useEffect(() => {
    // Runs once — the canvas now stays mounted across mode switches (see
    // render below), so re-running this on every mode change would wipe out
    // whatever the customer already drew each time they just glance at the
    // "type name" option and come back.
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    canvas.width  = Math.round(rect.width)  || 300;
    canvas.height = Math.round(rect.height) || 150;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect   = canvas.getBoundingClientRect();
    const scaleX = canvas.width  / rect.width;
    const scaleY = canvas.height / rect.height;
    const src    = e.touches ? e.touches[0] : e;
    return { x:(src.clientX - rect.left)*scaleX, y:(src.clientY - rect.top)*scaleY };
  };

  const startDraw = (e) => { e.preventDefault(); lastPos.current = getPos(e); setIsDrawing(true); };
  const draw = (e) => {
    if (!isDrawing) return; e.preventDefault();
    const canvas = canvasRef.current;
    const ctx    = canvas.getContext('2d');
    const pos    = getPos(e);
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1e293b'; ctx.stroke();
    lastPos.current = pos;
  };
  const endDraw = () => setIsDrawing(false);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx    = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const confirm = async () => {
    if (saving) return;
    if (hasParts && wantsOldParts === null) {
      alert(isRtl ? 'من فضلك حدد إجابتك على سؤال قطع الغيار القديمة أولاً' : 'Please answer the old parts question first');
      return;
    }
    let sigData = null, sigName = null;
    if (mode === 'draw') {
      const canvas = canvasRef.current;
      const imgData = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      const hasContent = Array.from({ length: imgData.length/4 }, (_, i) =>
        imgData[i*4] < 250 || imgData[i*4+1] < 250 || imgData[i*4+2] < 250
      ).some(Boolean);
      if (!hasContent) { alert(isRtl ? 'ارسم توقيعك أولاً' : 'Please draw your signature first'); return; }
      sigData = canvas.toDataURL('image/png');
    } else {
      if (!typedName.trim()) { alert(isRtl ? 'أدخل اسمك أولاً' : 'Please enter your name first'); return; }
      sigName = typedName.trim();
    }
    setSaving(true);
    try {
      await onConfirm(sigData, sigName, hasParts ? wantsOldParts : null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={onClose}>
      {(() => {
        const mc = CARD_BG_CYCLE[0]; // always gold
        return (
      <div className="rounded-2xl w-full max-w-sm" onClick={e => e.stopPropagation()}
        style={{ background:mc.bg, border:'1px solid rgba(138,21,56,0.45)', boxShadow:'0 25px 60px rgba(0,0,0,0.6)' }}>
        <div className="px-5 py-4 flex items-center justify-between border-b" style={{ borderColor:mc.div }}>
          <div>
            <h3 className="font-black text-base" style={{ color:mc.txt }}>{title || (isRtl ? 'توقيع الموافقة' : 'Approval Signature')}</h3>
            <p className="text-xs mt-0.5" style={{ color:mc.sub }}>{subtitle || (isRtl ? 'وقّع للتأكيد على موافقتك' : 'Sign to confirm your approval')}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg transition-all" style={{ color:mc.sub }}>
            <X size={18}/>
          </button>
        </div>
        {hasParts && (
          <div className="px-5 pt-4">
            <p className="text-sm font-bold mb-2" style={{ color:mc.txt }}>
              {isRtl ? 'هل تريد استرجاع قطع الغيار القديمة؟' : 'Do you want to keep the old spare parts?'}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={()=>setWantsOldParts(true)}
                className="py-2.5 rounded-xl text-sm font-bold transition-all active:scale-95"
                style={wantsOldParts===true ? { background:'#16a34a', color:'#fff' } : { background:'rgba(0,0,0,0.12)', color:mc.sub }}>
                {isRtl?'نعم':'Yes'}
              </button>
              <button onClick={()=>setWantsOldParts(false)}
                className="py-2.5 rounded-xl text-sm font-bold transition-all active:scale-95"
                style={wantsOldParts===false ? { background:'#ef4444', color:'#fff' } : { background:'rgba(0,0,0,0.12)', color:mc.sub }}>
                {isRtl?'لا':'No'}
              </button>
            </div>
          </div>
        )}
        <div className="px-5 pt-4 flex gap-2">
          {[{ k:'draw', ar:'✍️ رسم التوقيع', en:'✍️ Draw' }, { k:'type', ar:'⌨️ كتابة الاسم', en:'⌨️ Type Name' }].map(m => (
            <button key={m.k} onClick={() => setMode(m.k)} className="flex-1 py-2 rounded-xl text-xs font-bold transition-all"
              style={{ background:mode===m.k?'#8A1538':'rgba(0,0,0,0.12)', color:mode===m.k?'#fff':mc.sub }}>
              {isRtl ? m.ar : m.en}
            </button>
          ))}
        </div>
        <div className="p-5 space-y-3">
          {/* Both stay mounted (just hidden) instead of one replacing the other in
              the tree — switching to "type" and back used to wipe out whatever
              the customer had already drawn, since unmounting/remounting the
              canvas element resets its bitmap. */}
          <div style={{ display: mode === 'draw' ? 'block' : 'none' }}>
            <canvas ref={canvasRef} className="w-full rounded-xl touch-none block"
              style={{ height:150, border:'2px dashed rgba(138,21,56,0.50)', cursor:'crosshair', background:'#fff' }}
              onMouseDown={startDraw} onMouseMove={draw} onMouseUp={endDraw} onMouseLeave={endDraw}
              onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={endDraw}
            />
            <div className="flex items-center justify-between mt-2">
              <p className="text-xs" style={{ color:C.muted }}>{isRtl ? '↑ وقّع بإصبعك على الشاشة أو بالماوس' : '↑ Sign with finger or mouse above'}</p>
              <button onClick={clearCanvas} className="text-xs font-bold px-2 py-1 rounded-lg" style={{ color:'#ef4444', background:'rgba(239,68,68,0.1)' }}>
                {isRtl ? 'مسح' : 'Clear'}
              </button>
            </div>
          </div>
          <div style={{ display: mode === 'draw' ? 'none' : 'block' }}>
            <input value={typedName} onChange={e => setTypedName(e.target.value)}
              placeholder={isRtl ? 'أدخل اسمك الكامل...' : 'Enter your full name...'}
              className={`w-full px-4 py-3.5 rounded-xl ${C.selectCls} outline-none`}
              style={{ background:C.input, border:'1px solid rgba(138,21,56,0.45)', fontSize:20, fontFamily:'Georgia, serif', fontStyle:'italic' }}
              dir="rtl"
            />
            <p className="text-xs mt-2" style={{ color:C.muted }}>
              {isRtl ? 'سيظهر اسمك كتوقيع على وثيقة الموافقة' : 'Your name will appear as signature on the approval document'}
            </p>
          </div>
          <button onClick={confirm} disabled={saving} className="w-full py-3.5 rounded-xl font-black text-sm transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-60" style={{ background:'#8A1538', color:'#fff' }}>
            {saving
              ? <><span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"/>{isRtl ? 'جاري الحفظ...' : 'Saving...'}</>
              : confirmLabel || (isRtl ? '✅ تأكيد الموافقة والتوقيع' : '✅ Confirm Approval & Sign')
            }
          </button>
        </div>
      </div>
        );
      })()}
    </div>
  );
}

// Small accepted-card-network marks shown on the card-payment option —
// simplified redraws (not the exact licensed artwork), same spirit as the
// WhatsApp/Facebook/etc. glyphs elsewhere in this codebase: just enough to
// read instantly as "Visa", "Apple Pay", etc. at badge size.
const VisaMark = () => (
  <div className="h-6 px-2 rounded flex items-center justify-center bg-white flex-shrink-0">
    <span style={{ color:'#1A1F71', fontWeight:900, fontStyle:'italic', fontSize:13, letterSpacing:'-0.5px' }}>VISA</span>
  </div>
);
const MastercardMark = () => (
  <div className="h-6 px-1.5 rounded flex items-center justify-center bg-white flex-shrink-0">
    <svg width="26" height="16" viewBox="0 0 26 16">
      <circle cx="9" cy="8" r="7.5" fill="#EB001B"/>
      <circle cx="17" cy="8" r="7.5" fill="#F79E1B" fillOpacity="0.85"/>
    </svg>
  </div>
);
const ApplePayMark = () => (
  <div className="h-6 px-2.5 rounded flex items-center justify-center gap-1 bg-black flex-shrink-0">
    <svg width="12" height="14" viewBox="0 0 384 512" fill="#fff">
      <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/>
    </svg>
    <span style={{ color:'#fff', fontWeight:700, fontSize:12, fontStyle:'italic' }}>Pay</span>
  </div>
);
const NapsMark = () => (
  <div className="h-6 px-2 rounded flex items-center gap-1 bg-white flex-shrink-0">
    <svg width="10" height="11" viewBox="0 0 10 11"><path d="M0 0 L10 0 L5 5.5 L10 11 L0 11 Z" fill="#8A1538"/></svg>
    <span style={{ color:'#8A1538', fontWeight:900, fontSize:11, letterSpacing:'0.5px' }}>NAPS</span>
  </div>
);

// Lets the customer pick how they want to pay (parts, labor, or both at once
// for the "pay what's left" case) — payment methods come from the admin's
// طرق الدفع control panel. "Manual" methods (cash on pickup / instant
// transfer) just record the choice and flag staff via the existing
// request_payment mechanism. "Gateway" methods (PayPal) run a real checkout
// via the paypal-payment Edge Function and insert a payments row themselves
// the moment PayPal confirms the charge — no staff step needed.
function PaymentMethodModal({ orderId, types, amount, user, customerName, isRtl, tr, onClose, onDone }) {
  const [methods, setMethods] = useState([]);
  const [loadingMethods, setLoadingMethods] = useState(true);
  const [chosenKey, setChosenKey] = useState(null);
  const [receiptFile, setReceiptFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const receiptFileRef = useRef(null);
  const paypalContainerRef = useRef(null);
  const needsReceipt = chosenKey === 'instant_transfer';
  const chosenMethod = methods.find(m => m.key === chosenKey);
  const isSkipcash = chosenKey === 'skipcash';
  const [skipcashLoading, setSkipcashLoading] = useState(false);
  const [skipcashError, setSkipcashError] = useState(null);

  // SkipCash is a hosted-redirect checkout, not an SDK popup like PayPal —
  // this just creates the payment and sends the browser to its payUrl.
  // SkipCash confirms completion to skipcash-webhook server-to-server, which
  // is the only place the payments row actually gets inserted; the "orders"
  // page's live subscription (useLiveTables(['payments'],...) in
  // MyOrdersView) then reflects it automatically once that lands — this tab
  // never has to poll or be trusted to report success itself.
  const paySkipcash = async () => {
    if (skipcashLoading) return;
    setSkipcashLoading(true);
    setSkipcashError(null);
    // Built via URL/searchParams rather than string concatenation — a stray
    // pre-existing query param on this page (e.g. an unstripped ?jc= deep
    // link) would otherwise produce a double "?", which the top-level
    // return-effect's URLSearchParams parse could then mis-read.
    const returnUrlObj = new URL(window.location.origin + window.location.pathname);
    returnUrlObj.searchParams.set('skipcash_order', orderId);
    const returnUrl = returnUrlObj.toString();
    const { data, error } = await supabase.functions.invoke('skipcash-payment', { body: { orderId, types, returnUrl } });
    if (error || !data?.payUrl) {
      const msg = data?.error || error?.message || (isRtl ? 'تعذر بدء الدفع' : 'Could not start payment');
      setSkipcashError(msg);
      setSkipcashLoading(false);
      return;
    }
    // SkipCash's own payment id only exists once create() returns, but
    // ReturnUrl has to be decided and SENT as part of that same create
    // call — so it can't be embedded in the URL itself. sessionStorage
    // survives the full-page round trip (same tab) and lets the
    // return-effect below ask SkipCash directly what actually happened,
    // instead of treating "the browser came back" as "it was charged".
    try { sessionStorage.setItem('skipcash_pending_id', data.skipcashId || ''); } catch { /* private browsing, etc. — degrades to the neutral fallback message */ }
    window.location.href = data.payUrl;
  };

  // What's still owed drops locally the moment a wallet payment goes
  // through, so the modal (and the PayPal button below it, which always
  // recomputes server-side anyway) reflect the new remaining balance without
  // needing to close and reopen.
  const [remainingAmount, setRemainingAmount] = useState(amount);
  const [walletBalance, setWalletBalance] = useState(0);
  const [walletAmt, setWalletAmt] = useState('');
  const [payingWallet, setPayingWallet] = useState(false);
  const [walletError, setWalletError] = useState(null);

  useEffect(() => {
    supabase.from('wallet_transactions').select('amount').eq('profile_id', user.id).eq('status', 'confirmed')
      .then(({ data }) => {
        const bal = (data || []).reduce((s, w) => s + Number(w.amount || 0), 0);
        setWalletBalance(bal);
        setWalletAmt(Math.max(Math.min(bal, amount), 0).toFixed(3));
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const confirmWallet = async () => {
    const amt = Number(walletAmt);
    if (!amt || amt <= 0 || payingWallet) return;
    setPayingWallet(true);
    setWalletError(null);
    const { data, error } = await supabase.functions.invoke('wallet-payment', { body: { orderId, types, amount: amt } });
    setPayingWallet(false);
    if (error || !data?.success) {
      setWalletError(data?.error || error?.message || (isRtl ? 'تعذر الدفع من المحفظة' : 'Could not pay from wallet'));
      return;
    }
    setWalletBalance(b => Math.max(b - data.amountQAR, 0));
    const newRemaining = Math.max(data.remainingQAR ?? (remainingAmount - data.amountQAR), 0);
    setRemainingAmount(newRemaining);
    if (newRemaining <= 0.001) {
      alert(isRtl ? `تم الدفع بالكامل من محفظتك (${data.amountQAR.toFixed(3)} ر.ق)` : `Fully paid from your wallet (${data.amountQAR.toFixed(3)} QAR)`);
      onDone(types, { gateway: true });
      return;
    }
    setWalletAmt(Math.max(Math.min(walletBalance - data.amountQAR, newRemaining), 0).toFixed(3));
    alert(isRtl
      ? `تم خصم ${data.amountQAR.toFixed(3)} ر.ق من محفظتك. المتبقي: ${newRemaining.toFixed(3)} ر.ق`
      : `${data.amountQAR.toFixed(3)} QAR deducted from your wallet. Remaining: ${newRemaining.toFixed(3)} QAR`);
  };

  // orderId/types/isRtl/onDone are read from this ref inside the PayPal
  // button callbacks below instead of the effect's dependency array — types
  // is a fresh array reference and onDone a fresh function on every parent
  // re-render, and depending on them was tearing down and recreating the
  // PayPal Buttons widget mid-checkout, breaking the popup's connection to
  // its opener (PayPal's "re-launch the window" recovery screen flickering).
  const latestRef = useRef({ orderId, types, isRtl, onDone });
  useEffect(() => { latestRef.current = { orderId, types, isRtl, onDone }; });

  useEffect(() => {
    supabase.from('payment_methods').select('*').eq('is_active', true).order('sort_order')
      .then(({ data }) => { setMethods((data || []).filter(pm => pm.show_to_customer !== false)); setLoadingMethods(false); });
  }, []);

  // Loads the PayPal JS SDK once and renders its Smart Buttons into
  // paypalContainerRef whenever a gateway method with a client_id is chosen.
  // createOrder/onApprove call the paypal-payment Edge Function, which
  // recomputes the amount server-side and inserts the payments row itself —
  // this modal never touches money directly.
  useEffect(() => {
    if (chosenKey !== 'paypal' || !chosenMethod?.client_id) return;
    let cancelled = false;
    let buttons = null;

    const renderButtons = () => {
      if (cancelled || !window.paypal || !paypalContainerRef.current) return;
      paypalContainerRef.current.innerHTML = '';
      // supabase-js's functions.invoke() nulls out `data` and only gives a
      // generic "non-2xx status code" message on `error` when the function
      // returns an error status — the actual { error: "..." } JSON body we
      // return from paypal-payment lives on error.context (the raw
      // Response), so it has to be read explicitly to show anything useful.
      const extractInvokeError = async (data, error, fallback) => {
        if (data?.error) return data.error;
        if (error?.context?.json) {
          try { const body = await error.context.json(); if (body?.error) return body.error; } catch { /* not JSON */ }
        }
        return error?.message || fallback;
      };

      buttons = window.paypal.Buttons({
        createOrder: async () => {
          const { orderId: oid, types: t, isRtl: rtl } = latestRef.current;
          const { data, error } = await supabase.functions.invoke('paypal-payment', { body: { action: 'create', orderId: oid, types: t } });
          if (error || !data?.id) {
            const msg = await extractInvokeError(data, error, rtl ? 'تعذر بدء الدفع' : 'Could not start payment');
            alert((rtl ? 'خطأ: ' : 'Error: ') + msg);
            throw new Error('create failed');
          }
          return data.id;
        },
        onApprove: async (data) => {
          const { orderId: oid, types: t, isRtl: rtl, onDone: done } = latestRef.current;
          setSaving(true);
          const { data: capRes, error } = await supabase.functions.invoke('paypal-payment', { body: { action: 'capture', orderId: oid, types: t, paypalOrderId: data.orderID } });
          setSaving(false);
          if (error || !capRes?.success) {
            const msg = await extractInvokeError(capRes, error, rtl ? 'تعذر إتمام الدفع' : 'Could not complete payment');
            alert((rtl ? 'خطأ: ' : 'Error: ') + msg);
            return;
          }
          alert(rtl ? 'تم الدفع بنجاح' : 'Payment successful');
          done(t, { gateway: true });
        },
        onError: () => { alert(latestRef.current.isRtl ? 'حدث خطأ أثناء الدفع عبر PayPal' : 'An error occurred during PayPal payment'); },
      });
      buttons.render(paypalContainerRef.current);
    };

    if (window.paypal) {
      renderButtons();
    } else {
      const existing = document.getElementById('paypal-sdk-script');
      if (existing) {
        existing.addEventListener('load', renderButtons, { once: true });
      } else {
        const script = document.createElement('script');
        script.id = 'paypal-sdk-script';
        script.src = `https://www.paypal.com/sdk/js?client-id=${chosenMethod.client_id}&currency=USD&intent=capture`;
        script.onload = renderButtons;
        document.body.appendChild(script);
      }
    }

    return () => { cancelled = true; if (buttons?.close) buttons.close(); };
    // orderId/types/isRtl/onDone are intentionally excluded — read live via
    // latestRef inside the callbacks above instead, so this effect (and the
    // PayPal Buttons widget it creates) only re-runs when the chosen method
    // actually changes, not on every unrelated parent re-render.
  }, [chosenKey, chosenMethod?.client_id]);

  const confirm = async () => {
    if (!chosenKey || saving) return;
    if (needsReceipt && !receiptFile) return;
    setSaving(true);
    try {
      const order = (await supabase.from('orders').select('appointment_id').eq('id', orderId).single()).data;
      // orders has no profile_id of its own — re-verify ownership through the
      // linked appointment as a defense-in-depth check independent of RLS,
      // same pattern used in approveWithSignature. Also grabs job_number for
      // the staff notification fired below once the method is recorded.
      const { data: apptCheck } = await supabase.from('appointments').select('id, job_cards(job_number)').eq('id', order?.appointment_id).eq('profile_id', user.id).maybeSingle();
      if (!apptCheck) {
        alert(isRtl ? 'حدث خطأ — لا يمكن التحقق من ملكية هذا الطلب' : 'Something went wrong — could not verify ownership of this order');
        setSaving(false);
        return;
      }
      let receiptUrl = null;
      if (needsReceipt) {
        const ext = receiptFile.name.split('.').pop() || (receiptFile.type === 'application/pdf' ? 'pdf' : 'jpg');
        const path = `${orderId}-${types.join('-')}-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage.from('transfer-receipts').upload(path, receiptFile, { contentType: receiptFile.type });
        if (upErr) { alert('خطأ: ' + upErr.message); setSaving(false); return; }
        const { data: urlData } = supabase.storage.from('transfer-receipts').getPublicUrl(path);
        receiptUrl = urlData.publicUrl;
      }
      // request_payment doesn't actually exist in the DB — confirmed directly
      // (PGRST202, "no matches were found in the schema cache") — so every
      // manual payment request has always failed right here, before ever
      // reaching the update below. Its only known effect (mirrored from the
      // now-dead client-side requestPayment() above) was flipping
      // parts/labor_payment_status to 'pending', which is also what feeds
      // staff's "pending payment" badge in the admin app — so that's set
      // directly instead of going through the missing RPC.
      const updatePayload = {};
      types.forEach(type => {
        updatePayload[`${type}_payment_method`] = chosenKey;
        if (receiptUrl) updatePayload[`${type}_payment_receipt_url`] = receiptUrl;
        if (type === 'parts') updatePayload.parts_payment_status = 'pending';
        if (type === 'labor') updatePayload.labor_payment_status = 'pending';
      });
      const { error: updErr } = await supabase.from('orders').update(updatePayload).eq('id', orderId);
      if (updErr) { alert('خطأ: ' + updErr.message); setSaving(false); return; }
      supabase.functions.invoke('clever-endpoint', {
        body: {
          event: 'payment_method_chosen',
          jobNumber: apptCheck.job_cards?.job_number,
          customerName,
          amountQAR: remainingAmount,
          methodAr: chosenMethod?.display_name_ar,
          methodEn: chosenMethod?.display_name_en,
          receiptUrl,
        },
      }).catch(() => {});
      onDone(types);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={onClose}>
      {(() => {
        const mc = CARD_BG_CYCLE[0]; // always gold
        return (
      <div className="rounded-2xl w-full max-w-sm" onClick={e => e.stopPropagation()}
        style={{ background:mc.bg, border:'1px solid rgba(138,21,56,0.45)', boxShadow:'0 25px 60px rgba(0,0,0,0.6)' }}>
        <div className="px-5 py-4 flex items-center justify-between border-b" style={{ borderColor:mc.div }}>
          <div>
            <h3 className="font-black text-base" style={{ color:mc.txt }}>{tr.pmModalTitle}</h3>
            <p className="text-xs mt-0.5" style={{ color:mc.sub }}>{tr.pmModalSub}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg transition-all" style={{ color:mc.sub }}>
            <X size={18}/>
          </button>
        </div>
        <div className="p-5 space-y-2.5">
          {walletBalance > 0.001 && remainingAmount > 0.001 && (
            <div className="p-3.5 rounded-xl space-y-2" style={{ background:'rgba(0,0,0,0.12)', border:'1px dashed rgba(255,255,255,0.25)' }}>
              <div className="flex items-center justify-between">
                <p className="font-bold text-sm" style={{ color:mc.txt }}>{tr.pmWalletTitle}</p>
                <p className="text-xs font-bold" style={{ color:mc.sub }}>{tr.pmWalletBalance}: {walletBalance.toFixed(3)} {isRtl?'ر.ق':'QAR'}</p>
              </div>
              <div className="flex items-center gap-2">
                <input type="number" min="0.001" step="0.001" max={Math.min(walletBalance, remainingAmount)}
                  value={walletAmt} onChange={e=>setWalletAmt(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg text-sm font-bold outline-none"
                  style={{ background:'rgba(255,255,255,0.08)', color:mc.txt }}/>
                <button onClick={confirmWallet} disabled={payingWallet || !Number(walletAmt) || Number(walletAmt) <= 0}
                  className="px-3.5 py-2 rounded-lg text-xs font-black transition-all active:scale-95 disabled:opacity-60"
                  style={{ background:'#8A1538', color:'#fff' }}>
                  {payingWallet ? tr.pmWalletPaying : tr.pmWalletButton}
                </button>
              </div>
              {walletError && <p className="text-xs font-bold" style={{ color:'#fca5a5' }}>{walletError}</p>}
              <p className="text-[11px]" style={{ color:mc.sub }}>{tr.pmWalletOr}</p>
            </div>
          )}
          {loadingMethods ? (
            <div className="flex justify-center py-6"><Loader2 size={22} className="animate-spin" style={{ color:mc.fg }}/></div>
          ) : methods.length === 0 ? (
            <p className="text-sm text-center py-4" style={{ color:mc.sub }}>{tr.pmModalEmpty}</p>
          ) : (
            methods.map(m => (
              <button key={m.id} onClick={()=>setChosenKey(m.key)}
                className="w-full text-start p-3.5 rounded-xl transition-all active:scale-[0.98]"
                style={chosenKey===m.key ? { background:'#8A1538', color:'#fff' } : { background:'rgba(0,0,0,0.12)', color:mc.txt }}>
                <p className="font-bold text-sm">{isRtl ? m.display_name_ar : m.display_name_en}</p>
                {m.method_type === 'manual' && (isRtl ? m.notes_ar : (m.notes_en || m.notes_ar)) && (
                  <p className="text-xs mt-0.5 opacity-80">{isRtl ? m.notes_ar : (m.notes_en || m.notes_ar)}</p>
                )}
              </button>
            ))
          )}
          {needsReceipt && (
            <div className="pt-1">
              {(isRtl ? chosenMethod?.notes_ar : (chosenMethod?.notes_en || chosenMethod?.notes_ar)) && (() => {
                const noteText = isRtl ? chosenMethod.notes_ar : (chosenMethod.notes_en || chosenMethod.notes_ar);
                const parsed = extractNoteNumber(noteText);
                return (
                  <div className="flex items-start gap-2 mb-2 p-2.5 rounded-lg" style={{ color:mc.txt, background:'rgba(0,0,0,0.08)' }}>
                    <p className="text-xs font-bold flex-1">
                      {parsed ? <>{parsed.before}<span className="text-base font-black">{parsed.number}</span>{parsed.after}</> : noteText}
                    </p>
                    <button type="button"
                      onClick={() => copyText(parsed ? parsed.number : noteText, isRtl)}
                      className="flex-shrink-0 text-[10px] font-black px-2 py-1 rounded-lg transition-all active:scale-95"
                      style={{ background:'#8A1538', color:'#fff' }}>
                      {isRtl?'نسخ':'Copy'}
                    </button>
                  </div>
                );
              })()}
              <input ref={receiptFileRef} type="file" accept="image/*,application/pdf" className="hidden"
                onChange={e => setReceiptFile(e.target.files?.[0] || null)}/>
              <button onClick={()=>receiptFileRef.current?.click()}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold border transition-all"
                style={{ borderColor:'rgba(138,21,56,0.35)', color:mc.txt, background:'rgba(0,0,0,0.06)' }}>
                📎 {receiptFile ? receiptFile.name : tr.pmReceiptUpload}
              </button>
              <p className="text-[11px] mt-1.5" style={{ color:mc.sub }}>{tr.pmReceiptHint}</p>
            </div>
          )}
        </div>
        {chosenKey === 'paypal' ? (
          <div className="p-5 pt-0 space-y-2">
            <div ref={paypalContainerRef}/>
            {saving && (
              <div className="flex justify-center py-1"><Loader2 size={18} className="animate-spin" style={{ color:mc.fg }}/></div>
            )}
            <p className="text-[11px] text-center" style={{ color:mc.sub }}>
              {isRtl ? 'سيتم تحويل المبلغ تلقائيًا لدولار أمريكي بسعر الصرف الثابت (٣.٦٥ ر.ق = ١$)' : 'The amount is automatically converted to US Dollars at the fixed exchange rate (3.65 QAR = $1)'}
            </p>
          </div>
        ) : isSkipcash ? (
          <div className="p-5 pt-0 space-y-3">
            <div className="rounded-xl p-3 space-y-2.5" style={{ background:'rgba(0,0,0,0.12)', border:'1px dashed rgba(255,255,255,0.25)' }}>
              <p className="font-bold text-sm" style={{ color:mc.txt }}>{isRtl?'الدفع بالبطاقة':'Pay by Card'}</p>
              <div className="flex items-center gap-1.5 flex-wrap">
                <VisaMark/><MastercardMark/><ApplePayMark/><NapsMark/>
              </div>
            </div>
            <button onClick={paySkipcash} disabled={skipcashLoading}
              className="w-full py-3.5 rounded-xl font-black text-sm transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-60"
              style={{ background:'#8A1538', color:'#fff' }}>
              {skipcashLoading
                ? <><span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"/>{isRtl ? 'جاري التحويل...' : 'Redirecting...'}</>
                : <><CreditCard size={16}/>{isRtl ? 'متابعة الدفع بالبطاقة' : 'Continue to Card Payment'}</>
              }
            </button>
            <p className="text-[11px] text-center flex items-center justify-center gap-1" style={{ color:mc.sub }}>
              <Lock size={11} className="flex-shrink-0"/>{isRtl ? 'دفع آمن ومشفّر عبر بوابة SkipCash، ولا نطّلع على بيانات بطاقتك ولا نحتفظ بها.' : 'Secure, encrypted payment through SkipCash — we never see or store your card details.'}
            </p>
            {skipcashError && <p className="text-xs font-bold text-center" style={{ color:'#fca5a5' }}>{skipcashError}</p>}
          </div>
        ) : (
          <div className="p-5 pt-0">
            <button onClick={confirm} disabled={!chosenKey || saving || (needsReceipt && !receiptFile)}
              className="w-full py-3.5 rounded-xl font-black text-sm transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-60"
              style={{ background:'#8A1538', color:'#fff' }}>
              {saving
                ? <><span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"/>{isRtl ? 'جاري الإرسال...' : 'Sending...'}</>
                : tr.pmModalConfirm
              }
            </button>
          </div>
        )}
      </div>
        );
      })()}
    </div>
  );
}

// Near-verbatim copy of PaymentMethodModal targeting the independent
// part_orders/part_order_payments/paypal-parts-payment flow instead of
// orders/payments/paypal-payment — always exactly one line item, so there's
// no `types` array. part_orders.profile_id is direct, so (unlike orders)
// there's no need for a defense-in-depth ownership join before writing —
// RLS already scopes both the row and (via the column-level GRANT) which
// columns a customer can touch.
function PartOrderPaymentModal({ partOrderId, amount, requestNumber, customerName, isRtl, tr, onClose, onDone }) {
  const [methods, setMethods] = useState([]);
  const [loadingMethods, setLoadingMethods] = useState(true);
  const [chosenKey, setChosenKey] = useState(null);
  const [receiptFile, setReceiptFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const receiptFileRef = useRef(null);
  const paypalContainerRef = useRef(null);
  const needsReceipt = chosenKey === 'instant_transfer';
  const chosenMethod = methods.find(m => m.key === chosenKey);
  const isPaypal = chosenKey === 'paypal';
  const isSkipcash = chosenKey === 'skipcash';
  const [skipcashLoading, setSkipcashLoading] = useState(false);
  const [skipcashError, setSkipcashError] = useState(null);

  const latestRef = useRef({ partOrderId, isRtl, onDone });
  useEffect(() => { latestRef.current = { partOrderId, isRtl, onDone }; });

  useEffect(() => {
    supabase.from('payment_methods').select('*').eq('is_active', true).order('sort_order')
      .then(({ data }) => { setMethods((data || []).filter(pm => pm.show_to_customer !== false)); setLoadingMethods(false); });
  }, []);

  // Same pattern as PaymentMethodModal's own paySkipcash — distinct query
  // param (po_skipcash_order) and sessionStorage key from the job-card
  // flow's, so the two return-handlers (both live in App()) can never
  // collide or consume each other's pending id.
  const paySkipcash = async () => {
    if (skipcashLoading) return;
    setSkipcashLoading(true);
    setSkipcashError(null);
    const returnUrlObj = new URL(window.location.origin + window.location.pathname);
    returnUrlObj.searchParams.set('po_skipcash_order', partOrderId);
    const returnUrl = returnUrlObj.toString();
    const { data, error } = await supabase.functions.invoke('skipcash-parts-payment', { body: { action: 'create', partOrderId, returnUrl } });
    if (error || !data?.payUrl) {
      const msg = data?.error || error?.message || (isRtl ? 'تعذر بدء الدفع' : 'Could not start payment');
      setSkipcashError(msg);
      setSkipcashLoading(false);
      return;
    }
    try { sessionStorage.setItem('skipcash_parts_pending_id', data.skipcashId || ''); } catch { /* private browsing, etc. — degrades to the neutral fallback message */ }
    window.location.href = data.payUrl;
  };

  useEffect(() => {
    if (!isPaypal || !chosenMethod?.client_id) return;
    let cancelled = false;
    let buttons = null;

    const renderButtons = () => {
      if (cancelled || !window.paypal || !paypalContainerRef.current) return;
      paypalContainerRef.current.innerHTML = '';
      const extractInvokeError = async (data, error, fallback) => {
        if (data?.error) return data.error;
        if (error?.context?.json) {
          try { const body = await error.context.json(); if (body?.error) return body.error; } catch { /* not JSON */ }
        }
        return error?.message || fallback;
      };

      buttons = window.paypal.Buttons({
        createOrder: async () => {
          const { partOrderId: pid, isRtl: rtl } = latestRef.current;
          const { data, error } = await supabase.functions.invoke('paypal-parts-payment', { body: { action: 'create', partOrderId: pid } });
          if (error || !data?.id) {
            const msg = await extractInvokeError(data, error, rtl ? 'تعذر بدء الدفع' : 'Could not start payment');
            alert((rtl ? 'خطأ: ' : 'Error: ') + msg);
            throw new Error('create failed');
          }
          return data.id;
        },
        onApprove: async (data) => {
          const { partOrderId: pid, isRtl: rtl, onDone: done } = latestRef.current;
          setSaving(true);
          const { data: capRes, error } = await supabase.functions.invoke('paypal-parts-payment', { body: { action: 'capture', partOrderId: pid, paypalOrderId: data.orderID } });
          setSaving(false);
          if (error || !capRes?.success) {
            const msg = await extractInvokeError(capRes, error, rtl ? 'تعذر إتمام الدفع' : 'Could not complete payment');
            alert((rtl ? 'خطأ: ' : 'Error: ') + msg);
            return;
          }
          alert(rtl ? 'تم الدفع بنجاح' : 'Payment successful');
          done({ gateway: true });
        },
        onError: () => { alert(latestRef.current.isRtl ? 'حدث خطأ أثناء الدفع عبر PayPal' : 'An error occurred during PayPal payment'); },
      });
      buttons.render(paypalContainerRef.current);
    };

    if (window.paypal) {
      renderButtons();
    } else {
      const existing = document.getElementById('paypal-sdk-script');
      if (existing) {
        existing.addEventListener('load', renderButtons, { once: true });
      } else {
        const script = document.createElement('script');
        script.id = 'paypal-sdk-script';
        script.src = `https://www.paypal.com/sdk/js?client-id=${chosenMethod.client_id}&currency=USD&intent=capture`;
        script.onload = renderButtons;
        document.body.appendChild(script);
      }
    }

    return () => { cancelled = true; if (buttons?.close) buttons.close(); };
  }, [isPaypal, chosenMethod?.client_id]);

  const confirm = async () => {
    if (!chosenKey || saving) return;
    if (needsReceipt && !receiptFile) return;
    setSaving(true);
    try {
      let receiptUrl = null;
      if (needsReceipt) {
        const ext = receiptFile.name.split('.').pop() || (receiptFile.type === 'application/pdf' ? 'pdf' : 'jpg');
        const path = `part-${partOrderId}-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage.from('transfer-receipts').upload(path, receiptFile, { contentType: receiptFile.type });
        if (upErr) { alert('خطأ: ' + upErr.message); setSaving(false); return; }
        const { data: urlData } = supabase.storage.from('transfer-receipts').getPublicUrl(path);
        receiptUrl = urlData.publicUrl;
      }
      const { error: updErr } = await supabase.from('part_orders').update({
        payment_method: chosenKey,
        ...(receiptUrl ? { payment_receipt_url: receiptUrl } : {}),
        payment_status: 'pending',
        updated_at: new Date().toISOString(),
      }).eq('id', partOrderId);
      if (updErr) { alert('خطأ: ' + updErr.message); setSaving(false); return; }
      supabase.functions.invoke('clever-endpoint', {
        body: {
          event: 'part_order_payment_method_chosen',
          requestNumber,
          customerName,
          amountQAR: amount,
          methodAr: chosenMethod?.display_name_ar,
          methodEn: chosenMethod?.display_name_en,
          receiptUrl,
        },
      }).catch(() => {});
      onDone({ gateway: false });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={onClose}>
      {(() => {
        const mc = CARD_BG_CYCLE[0]; // always gold
        return (
      <div className="rounded-2xl w-full max-w-sm" onClick={e => e.stopPropagation()}
        style={{ background:mc.bg, border:'1px solid rgba(138,21,56,0.45)', boxShadow:'0 25px 60px rgba(0,0,0,0.6)' }}>
        <div className="px-5 py-4 flex items-center justify-between border-b" style={{ borderColor:mc.div }}>
          <div>
            <h3 className="font-black text-base" style={{ color:mc.txt }}>{tr.pmModalTitle}</h3>
            <p className="text-xs mt-0.5" style={{ color:mc.sub }}>{tr.pmModalSub}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg transition-all" style={{ color:mc.sub }}>
            <X size={18}/>
          </button>
        </div>
        <div className="p-5 space-y-2.5">
          {loadingMethods ? (
            <div className="flex justify-center py-6"><Loader2 size={22} className="animate-spin" style={{ color:mc.fg }}/></div>
          ) : methods.length === 0 ? (
            <p className="text-sm text-center py-4" style={{ color:mc.sub }}>{tr.pmModalEmpty}</p>
          ) : (
            methods.map(m => (
              <button key={m.id} onClick={()=>setChosenKey(m.key)}
                className="w-full text-start p-3.5 rounded-xl transition-all active:scale-[0.98]"
                style={chosenKey===m.key ? { background:'#8A1538', color:'#fff' } : { background:'rgba(0,0,0,0.12)', color:mc.txt }}>
                <p className="font-bold text-sm">{isRtl ? m.display_name_ar : m.display_name_en}</p>
                {m.method_type === 'manual' && (isRtl ? m.notes_ar : (m.notes_en || m.notes_ar)) && (
                  <p className="text-xs mt-0.5 opacity-80">{isRtl ? m.notes_ar : (m.notes_en || m.notes_ar)}</p>
                )}
              </button>
            ))
          )}
          {needsReceipt && (
            <div className="pt-1">
              {(isRtl ? chosenMethod?.notes_ar : (chosenMethod?.notes_en || chosenMethod?.notes_ar)) && (() => {
                const noteText = isRtl ? chosenMethod.notes_ar : (chosenMethod.notes_en || chosenMethod.notes_ar);
                const parsed = extractNoteNumber(noteText);
                return (
                  <div className="flex items-start gap-2 mb-2 p-2.5 rounded-lg" style={{ color:mc.txt, background:'rgba(0,0,0,0.08)' }}>
                    <p className="text-xs font-bold flex-1">
                      {parsed ? <>{parsed.before}<span className="text-base font-black">{parsed.number}</span>{parsed.after}</> : noteText}
                    </p>
                    <button type="button"
                      onClick={() => copyText(parsed ? parsed.number : noteText, isRtl)}
                      className="flex-shrink-0 text-[10px] font-black px-2 py-1 rounded-lg transition-all active:scale-95"
                      style={{ background:'#8A1538', color:'#fff' }}>
                      {isRtl?'نسخ':'Copy'}
                    </button>
                  </div>
                );
              })()}
              <input ref={receiptFileRef} type="file" accept="image/*,application/pdf" className="hidden"
                onChange={e => setReceiptFile(e.target.files?.[0] || null)}/>
              <button onClick={()=>receiptFileRef.current?.click()}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold border transition-all"
                style={{ borderColor:'rgba(138,21,56,0.35)', color:mc.txt, background:'rgba(0,0,0,0.06)' }}>
                📎 {receiptFile ? receiptFile.name : tr.pmReceiptUpload}
              </button>
              <p className="text-[11px] mt-1.5" style={{ color:mc.sub }}>{tr.pmReceiptHint}</p>
            </div>
          )}
        </div>
        {isPaypal ? (
          <div className="p-5 pt-0 space-y-2">
            <div ref={paypalContainerRef}/>
            {saving && (
              <div className="flex justify-center py-1"><Loader2 size={18} className="animate-spin" style={{ color:mc.fg }}/></div>
            )}
            <p className="text-[11px] text-center" style={{ color:mc.sub }}>
              {isRtl ? 'سيتم تحويل المبلغ تلقائيًا لدولار أمريكي بسعر الصرف الثابت (٣.٦٥ ر.ق = ١$)' : 'The amount is automatically converted to US Dollars at the fixed exchange rate (3.65 QAR = $1)'}
            </p>
          </div>
        ) : isSkipcash ? (
          <div className="p-5 pt-0 space-y-3">
            <div className="rounded-xl p-3 space-y-2.5" style={{ background:'rgba(0,0,0,0.12)', border:'1px dashed rgba(255,255,255,0.25)' }}>
              <p className="font-bold text-sm" style={{ color:mc.txt }}>{isRtl?'الدفع بالبطاقة':'Pay by Card'}</p>
              <div className="flex items-center gap-1.5 flex-wrap">
                <VisaMark/><MastercardMark/><ApplePayMark/><NapsMark/>
              </div>
            </div>
            <button onClick={paySkipcash} disabled={skipcashLoading}
              className="w-full py-3.5 rounded-xl font-black text-sm transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-60"
              style={{ background:'#8A1538', color:'#fff' }}>
              {skipcashLoading
                ? <><span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"/>{isRtl ? 'جاري التحويل...' : 'Redirecting...'}</>
                : <><CreditCard size={16}/>{isRtl ? 'متابعة الدفع بالبطاقة' : 'Continue to Card Payment'}</>
              }
            </button>
            <p className="text-[11px] text-center flex items-center justify-center gap-1" style={{ color:mc.sub }}>
              <Lock size={11} className="flex-shrink-0"/>{isRtl ? 'دفع آمن ومشفّر عبر بوابة SkipCash، ولا نطّلع على بيانات بطاقتك ولا نحتفظ بها.' : 'Secure, encrypted payment through SkipCash — we never see or store your card details.'}
            </p>
            {skipcashError && <p className="text-xs font-bold text-center" style={{ color:'#fca5a5' }}>{skipcashError}</p>}
          </div>
        ) : (
          <div className="p-5 pt-0">
            <button onClick={confirm} disabled={!chosenKey || saving || (needsReceipt && !receiptFile)}
              className="w-full py-3.5 rounded-xl font-black text-sm transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-60"
              style={{ background:'#8A1538', color:'#fff' }}>
              {saving
                ? <><span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"/>{isRtl ? 'جاري الإرسال...' : 'Sending...'}</>
                : tr.pmModalConfirm
              }
            </button>
          </div>
        )}
      </div>
        );
      })()}
    </div>
  );
}

// The actual "page" for a requested spare part — built by staff (photos +
// description) once they've priced the request, viewed here by the customer.
// Everything staff hasn't filled in yet just doesn't render.
// A branded, SNDK-owned tracking timeline for a sourced/imported part —
// shown instead of sending the customer out to a courier's own site.
const TRACKING_STAGES = ['ordered', 'shipped', 'customs', 'arrived', 'ready'];
const TRACKING_STAGE_LABELS = {
  ordered: { ar: 'تم الطلب من المورد', en: 'Ordered from Supplier' },
  shipped: { ar: 'تم شحن القطعة', en: 'Part Shipped' },
  customs: { ar: 'في الجمرك', en: 'In Customs' },
  arrived: { ar: 'وصلت مستودع سندك', en: 'Arrived at SNDK Warehouse' },
  ready: { ar: 'جاهزة للاستلام', en: 'Ready for Pickup' },
};

// Request-level parts progress (tracking is set once per request — see
// sndk-admin PartOrdersView). Four steps the customer can read at a glance;
// customs and the courier's own checkpoints show as the caption under it.
// "Add to calendar" for an upcoming booked appointment (not quote-only, not
// past, not cancelled/completed) — same .ics endpoint as the booking
// confirmation screen (api/calendar-event.ics.js).
function appointmentCalendarUrl(a, isRtl) {
  if (!a?.appointment_date || !/^\d{2}:\d{2}$/.test(a?.appointment_time || '') || a.is_quote_request) return null;
  if (['cancelled','completed'].includes(a.status)) return null;
  const todayQa = new Date(Date.now() + 3 * 3600 * 1000).toISOString().slice(0, 10);
  if (a.appointment_date < todayQa) return null;
  return `https://www.sndkqa.com/api/calendar-event.ics?${new URLSearchParams({
    title: isRtl ? 'موعد سندك لصيانة السيارة' : 'SNDK Car Service Appointment',
    date: a.appointment_date, time: a.appointment_time, durationMinutes: '60',
    location: isRtl ? 'سندك - قطر' : 'SNDK - Qatar',
  }).toString()}`;
}

function partsProgress(po) {
  if (!po || ['cancelled','declined'].includes(po.status)) return null;
  const items = po.part_order_items || [];
  const src = [...items].filter(it => it.tracking_stage)
    .sort((a, b) => new Date(b.tracking_updated_at || 0) - new Date(a.tracking_updated_at || 0))[0];
  const stage = src?.tracking_stage;
  const STEP = { ordered: 0, shipped: 1, customs: 1, arrived: 2, ready: 3 };
  let step = null;
  if (po.status === 'delivered') step = 4;
  else if (stage && stage in STEP) step = STEP[stage];
  else if (po.status === 'ready') step = 3;
  else if (po.status === 'sourcing') step = 0;
  if (step === null) return null;
  const customSteps = [...(src?.custom_tracking_steps || [])].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  const times = [src?.tracking_updated_at, customSteps[customSteps.length - 1]?.created_at, po.status === 'delivered' ? po.delivered_at : null]
    .filter(Boolean).map(t => new Date(t).getTime());
  return { step, stage, customSteps, src, lastUpdate: times.length ? new Date(Math.max(...times)) : null, linked: !!po.source_job_card_id };
}
function relTimeAr(d, isRtl) {
  const m = Math.max(0, Math.round((Date.now() - d.getTime()) / 60000));
  if (isRtl) {
    if (m < 2) return 'الآن';
    if (m < 60) return `منذ ${m} ${m <= 10 ? 'دقائق' : 'دقيقة'}`;
    const h = Math.round(m / 60);
    if (h < 24) return h === 1 ? 'منذ ساعة' : h === 2 ? 'منذ ساعتين' : `منذ ${h} ${h <= 10 ? 'ساعات' : 'ساعة'}`;
    const dd = Math.round(h / 24);
    return dd === 1 ? 'منذ يوم' : dd === 2 ? 'منذ يومين' : `منذ ${dd} ${dd <= 10 ? 'أيام' : 'يومًا'}`;
  }
  if (m < 2) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}
// A staff tracking step in the customer's language (staff type one language,
// the admin stores both); older steps only have `text`.
const trackStepText = (st, isRtl) => (isRtl ? st?.ar : st?.en) || st?.text || '';
function PartsProgressBar({ po, isRtl, accent = '#722F37', text = C.text, muted = C.muted, track = 'rgba(148,163,184,0.35)', compact = false, showDetails = false }) {
  const [open, setOpen] = useState(false);
  const pr = partsProgress(po);
  if (!pr) return null;
  const labels = [
    isRtl ? 'تم الطلب' : 'Ordered',
    isRtl ? 'في الطريق' : 'On the way',
    pr.linked ? (isRtl ? 'وصلت إلى الورشة' : 'At the workshop') : (isRtl ? 'وصلت إلى سندك' : 'At SNDK'),
    pr.linked ? (isRtl ? 'جاهزة للتركيب' : 'Ready to fit') : (isRtl ? 'جاهزة للاستلام' : 'Ready for pickup'),
  ];
  const caption = pr.step === 4 ? (isRtl ? 'تم تسليم القطع ✓' : 'Parts delivered ✓')
    : pr.stage === 'customs' ? (isRtl ? 'الشحنة في الجمرك حاليًا' : 'The shipment is in customs')
    : (pr.stage === 'shipped' && pr.customSteps.length) ? trackStepText(pr.customSteps[pr.customSteps.length - 1], isRtl)
    : null;
  const pct = Math.min(pr.step, 3) / 3 * 100;
  return (
    <div className={compact ? 'space-y-1.5' : 'space-y-2'}>
      <div className="relative" style={{ height: compact ? 18 : 22 }}>
        <div className="absolute top-1/2 -translate-y-1/2 rounded-full" style={{ insetInlineStart: 8, insetInlineEnd: 8, height: 4, background: track }}/>
        <div className="absolute top-1/2 -translate-y-1/2 rounded-full transition-all duration-700"
          style={{ insetInlineStart: 8, width: `calc((100% - 16px) * ${pct / 100})`, height: 4, background: accent }}/>
        <div className="absolute inset-0 flex items-center justify-between">
          {labels.map((_, i) => {
            const done = i <= pr.step, current = i === pr.step && pr.step < 4;
            const size = compact ? 12 : 16;
            return (
              <span key={i} className={`rounded-full flex items-center justify-center ${current ? 'animate-pulse' : ''}`}
                style={{ width: size, height: size, background: done ? accent : '#fff', border: `2px solid ${done ? accent : track}`, boxShadow: current ? `0 0 0 4px ${accent}33` : 'none' }}>
                {done && !current && <svg width={size - 6} height={size - 6} viewBox="0 0 10 8" fill="none"><path d="M1 4L4 7L9 1" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
              </span>
            );
          })}
        </div>
      </div>
      <div className="flex justify-between gap-1">
        {labels.map((l, i) => (
          <span key={i} className={`${compact ? 'text-[10px]' : 'text-[11px]'} leading-tight text-center`}
            style={{ width: '25%', color: i <= pr.step ? text : muted, fontWeight: i === pr.step ? 800 : (i < pr.step ? 600 : 500) }}>{l}</span>
        ))}
      </div>
      {(caption || pr.lastUpdate) && (
        <p className={`${compact ? 'text-[11px]' : 'text-xs'} flex items-center gap-1.5 flex-wrap`} style={{ color: muted }}>
          {caption && <span className="font-bold" style={{ color: text }} dir="auto">{caption}</span>}
          {caption && pr.lastUpdate && <span>·</span>}
          {pr.lastUpdate && <span>{isRtl ? 'آخر تحديث ' : 'Updated '}{relTimeAr(pr.lastUpdate, isRtl)}</span>}
        </p>
      )}
      {showDetails && pr.src?.tracking_stage && (
        <div>
          <button type="button" onClick={() => setOpen(v => !v)} className="text-xs font-bold underline" style={{ color: accent }}>
            {open ? (isRtl ? 'إخفاء تفاصيل التتبع' : 'Hide tracking details') : (isRtl ? 'عرض تفاصيل التتبع' : 'Show tracking details')}
          </button>
          {open && (
            <div className="pt-2">
              <TrackingTimeline stage={pr.src.tracking_stage} isRtl={isRtl} customSteps={pr.src.custom_tracking_steps}/>
              {pr.src.tracking_number && <p className="text-xs font-mono mt-1" style={{ color: muted }}>{isRtl ? 'رقم الشحنة' : 'Shipment No.'}: {pr.src.tracking_number}</p>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function TrackingTimeline({ stage, isRtl, customSteps }) {
  const idx = TRACKING_STAGES.indexOf(stage);
  if (idx === -1) return null;
  // Staff-written free-text checkpoints (whatever words they want, e.g.
  // copied from the courier's own tracking page) nested between the fixed
  // "Shipped"/"In Customs" stages — that stretch has no fixed checkpoints
  // of its own and is what customers ask about most. Only shown once
  // shipping has actually been marked reached, so a filled sub-step never
  // appears above a still-grey "Shipped" dot.
  const shippedIdx = TRACKING_STAGES.indexOf('shipped');
  const steps = (idx >= shippedIdx && customSteps?.length)
    ? [...customSteps].sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    : [];
  const nodes = [];
  TRACKING_STAGES.forEach((s, i) => {
    nodes.push({ key: s, label: TRACKING_STAGE_LABELS[s][isRtl ? 'ar' : 'en'], done: i <= idx, custom: false });
    if (i === shippedIdx) {
      steps.forEach((step, si) => nodes.push({ key: `custom-${si}`, label: trackStepText(step, isRtl), done: true, custom: true }));
    }
  });
  return (
    <div className="flex flex-col gap-0">
      {nodes.map((n, i) => {
        const isLast = i === nodes.length - 1;
        const lineDone = n.done && nodes[i + 1]?.done;
        return (
          <div key={n.key} className="flex gap-2.5" style={{ flexDirection: isRtl ? 'row-reverse' : 'row' }}>
            <div className="flex flex-col items-center">
              <div className="rounded-full flex-shrink-0" style={{
                width: n.custom ? 6 : 10, height: n.custom ? 6 : 10,
                background: n.done ? (n.custom ? '#C9A227' : '#722F37') : '#D1D5DB',
              }}/>
              {!isLast && <div className="w-0.5 flex-1" style={{ background: lineDone ? '#722F37' : '#D1D5DB', minHeight: n.custom ? 10 : 16 }}/>}
            </div>
            <p className={n.custom ? 'text-xs pb-2' : 'text-sm pb-3'}
              style={{ color: n.done ? (n.custom ? '#8a6d1f' : '#722F37') : '#9CA3AF', fontWeight: n.done ? (n.custom ? 600 : 700) : 500 }}
              dir={n.custom ? 'auto' : undefined}>
              {n.label}
            </p>
          </div>
        );
      })}
    </div>
  );
}

// Parts inside one request are listed alphabetically by name in the language
// being shown (Arabic order for Arabic and for the bilingual PDF, English
// order for English). Returns a new array.
const sortPartItems = (items, lang = 'ar') => {
  const nameOf = it => (it?.part_snapshot?.name?.[lang] || it?.part_snapshot?.name?.ar || it?.part_snapshot?.name?.en || '').trim();
  return [...(items || [])].sort((a, b) => nameOf(a).localeCompare(nameOf(b), lang === 'ar' ? 'ar' : 'en', { sensitivity: 'base', numeric: true }));
};

// ── Parts request details redesign (same 3D section-card language as the
// service order page) ────────────────────────────────────────────────────
// One 9-step strip covering the whole parts journey: review → quote →
// approval → payment → the four shipping stages → delivered.
function partsJourney(po, isApproved, approvedAt) {
  const pr = partsProgress(po);
  const linked = !!po.source_job_card_id;
  const steps = [
    { label: 'قيد المراجعة', en: 'Under review', at: po.created_at },
    { label: 'عرض السعر جاهز', en: 'Quote ready', at: po.priced_at },
    { label: 'الموافقة والتوقيع', en: 'Approved & signed', at: approvedAt },
    { label: 'الدفع', en: 'Payment', at: [...(po.part_order_payments || [])].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0]?.created_at },
    { label: 'تم الطلب', en: 'Ordered' },
    { label: 'في الطريق', en: 'On the way' },
    { label: linked ? 'وصلت إلى الورشة' : 'وصلت إلى سندك', en: linked ? 'At the workshop' : 'At SNDK' },
    { label: linked ? 'جاهزة للتركيب' : 'جاهزة للاستلام', en: linked ? 'Ready to fit' : 'Ready for pickup' },
    { label: 'تم التسليم', en: 'Delivered', at: po.delivered_at },
  ];
  let cur;
  if (po.status === 'delivered') cur = 9; // everything done
  else if (pr) cur = 4 + Math.min(pr.step, 3);
  else if (['paid', 'sourcing', 'ready'].includes(po.status) || po.payment_status === 'paid') cur = 4;
  else if (isApproved) cur = 3;
  else if (po.status === 'priced' || po.status === 'awaiting_payment') cur = 1;
  else cur = 0;
  if (pr && cur >= 4 && cur <= 7 && pr.lastUpdate) steps[cur].at = pr.lastUpdate.toISOString();
  return { steps, cur, pr };
}

// The latest shipping note under the parts strip: "in customs" / staff's
// own custom step text + how long ago, with the full shipment timeline
// behind a toggle. (The strip itself already shows the four stages.)
function PartsTrackingNote({ pr, isRtl }) {
  const [open, setOpen] = useState(false);
  const caption = pr.step === 4 ? (isRtl ? 'تم تسليم القطع ✓' : 'Parts delivered ✓')
    : pr.stage === 'customs' ? (isRtl ? '📦 الشحنة في الجمرك حاليًا' : '📦 The shipment is in customs')
    : (pr.stage === 'shipped' && pr.customSteps.length) ? `📦 ${trackStepText(pr.customSteps[pr.customSteps.length - 1], isRtl)}`
    : null;
  return (
    <div>
      {caption && <p className="text-[13px] font-extrabold" style={{ color:'#92400e' }} dir="auto">{caption}</p>}
      {pr.lastUpdate && <p className="text-[11.5px] mt-0.5" style={{ color:'#a16207' }}>{isRtl ? 'آخر تحديث: ' : 'Last update: '}{relTimeAr(pr.lastUpdate, isRtl)}</p>}
      {pr.src?.tracking_stage && (
        <>
          <button type="button" onClick={() => setOpen(v => !v)} className="text-xs font-bold underline mt-1.5" style={{ color:'#b45309', background:'none', border:0, boxShadow:'none' }}>
            {open ? (isRtl ? 'إخفاء تفاصيل الشحنة' : 'Hide shipment details') : (isRtl ? 'عرض تفاصيل الشحنة' : 'Show shipment details')}
          </button>
          {open && (
            <div className="pt-2">
              <TrackingTimeline stage={pr.src.tracking_stage} isRtl={isRtl} customSteps={pr.src.custom_tracking_steps}/>
              {pr.src.tracking_number && <p className="text-xs font-mono mt-1" style={{ color:'#a16207' }}>{isRtl ? 'رقم الشحنة' : 'Shipment No.'}: {pr.src.tracking_number}</p>}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// A part's name in the customer's OTHER language, shown smaller under the
// main one (parts only), so both are visible in full. Empty when the two are
// the same (e.g. a name that hasn't been translated yet).
const partOtherName = (name, lang) => {
  const main = (name?.[lang] || name?.ar || name?.en || '').trim();
  const other = ((lang === 'ar' ? name?.en : name?.ar) || '').trim();
  return other && other !== main ? other : '';
};
function PartAltName({ name, lang }) {
  const t = partOtherName(name, lang);
  if (!t) return null;
  const ar = lang !== 'ar';
  return <span dir={ar ? 'rtl' : 'ltr'} className="block font-semibold mt-0.5"
    style={{ fontSize:'0.8em', opacity:0.65, textAlign: ar ? 'left' : 'right', overflowWrap:'anywhere' }}>{t}</span>;
}

// Shown under every spare-parts price total: the quoted price is final.
function PartsAllInclusiveNote({ isRtl }) {
  const note = useAppContent()('parts_price_note');
  return (
    <div className="flex items-start gap-2 rounded-xl px-3 py-2.5 mt-2" style={{ background:'#ecfdf3', border:'1px solid #86efac' }}>
      <span className="font-black text-[15px] leading-5" style={{ color:'#15803d' }}>✓</span>
      <p className="text-[13px] font-extrabold leading-5" style={{ color:'#166534' }}>
        {(isRtl ? note.ar : note.en) || note.ar || note.en}
      </p>
    </div>
  );
}

function PartsJourneyStrip({ steps, cur, isRtl }) {
  const curRef = useRef(null);
  useEffect(() => {
    const el = curRef.current; const box = el?.parentElement?.parentElement;
    if (!el || !box) return;
    box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2, behavior: 'auto' });
  }, [cur]);
  const fmt = iso => iso ? new Date(iso).toLocaleDateString(isRtl ? 'ar-QA' : 'en-QA', { day:'numeric', month:'numeric', timeZone:'Asia/Qatar' }) : '';
  return (
    <div>
      <div className="overflow-x-auto -mx-3.5 px-3.5 pb-1" style={{ scrollbarWidth:'none', WebkitMaskImage:'linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)' }}>
        <div className="flex items-start" style={{ width:'max-content', padding:'6px 4px 2px' }}>
          {steps.map((st, idx) => {
            const done = idx < cur, isCur = idx === cur;
            return (
              <React.Fragment key={idx}>
                <div ref={isCur || (cur === 9 && idx === 8) ? curRef : null} className="text-center flex-shrink-0" style={{ width:78 }}>
                  <span className="flex items-center justify-center mx-auto rounded-full font-black"
                    style={{
                      width: isCur ? 34 : 28, height: isCur ? 34 : 28, marginTop: isCur ? -3 : 0, marginBottom:5, fontSize:12,
                      background: done ? 'linear-gradient(180deg,#34d399,#15803d)' : isCur ? 'linear-gradient(180deg,#f0d270,#c9a02c)' : 'linear-gradient(180deg,#f3f4f6,#d1d5db)',
                      color: done ? '#fff' : isCur ? '#3b2a00' : '#6b7280',
                      boxShadow: isCur ? '0 0 0 6px rgba(212,175,55,0.2), 0 3px 0 #9c7a18, 0 10px 16px rgba(201,160,44,0.55)' : '0 3px 0 rgba(0,0,0,0.15), 0 5px 8px rgba(0,0,0,0.15), inset 0 1px 0 #fff',
                    }}>
                    {done ? <Check size={13}/> : idx + 1}
                  </span>
                  <p className="leading-snug px-0.5" style={{ fontSize:10.5, color: isCur ? '#92400e' : done ? '#166534' : '#6b7280', fontWeight: isCur ? 900 : done ? 700 : 500 }}>{isRtl ? st.label : st.en}</p>
                  {(done || isCur) && st.at && <p className="mt-0.5" style={{ fontSize:9.5, color:'#9ca3af' }}>{fmt(st.at)}</p>}
                </div>
                {idx < steps.length - 1 && (
                  <span className="flex-shrink-0 rounded-full" style={{ width:20, height:5, margin:'12px -10px 0', position:'relative', zIndex:0,
                    background: done ? 'linear-gradient(90deg,#34d399,#15803d)' : '#e5e7eb', boxShadow:'inset 0 1px 2px rgba(0,0,0,0.2)' }}/>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
      <p className="text-center mt-1" style={{ fontSize:11, color:'#9ca3af' }}>
        {cur >= 9
          ? (isRtl ? 'اكتملت جميع المراحل ✓' : 'All stages complete ✓')
          : (isRtl ? `المرحلة ${cur + 1} من ${steps.length} · اسحب لرؤية باقي المراحل` : `Stage ${cur + 1} of ${steps.length} · swipe to see all stages`)}
      </p>
    </div>
  );
}

// Full-screen photo viewer for every part photo on the request: swipe (or
// arrows / keyboard) between all of them, "photo 2 of 5 · part name",
// download. Pinch-zoom is the browser's own on phones.
function PhotoGalleryViewer({ photos, index, isRtl, onClose }) {
  const [i, setI] = useState(index);
  const touch = useRef(null);
  const n = photos.length;
  const go = d => setI(v => (v + d + n) % n);
  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(isRtl ? -1 : 1);
      if (e.key === 'ArrowLeft') go(isRtl ? 1 : -1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [n, isRtl]); // eslint-disable-line react-hooks/exhaustive-deps
  const ph = photos[i];
  if (!ph) return null;
  const ext = /\.([a-zA-Z0-9]{2,5})(\?|$)/.exec(ph.url || '')?.[1] || 'jpg';
  const btn = { background:'rgba(255,255,255,0.15)', color:'#fff' };
  return (
    <div className="fixed inset-0 z-[130] flex flex-col" style={{ background:'rgba(0,0,0,0.95)' }} onClick={onClose}>
      <div className="flex items-center justify-between gap-2 p-3" onClick={e => e.stopPropagation()}>
        <p className="text-white font-bold text-sm" dir="auto">
          {isRtl ? `صورة ${i + 1} من ${n}` : `Photo ${i + 1} of ${n}`}{ph.name ? ` · ${ph.name}` : ''}
        </p>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button onClick={() => downloadMedia(ph.url, `${ph.name || 'part'}-${i + 1}.${ext}`)} className="w-9 h-9 rounded-full flex items-center justify-center" style={btn} title={isRtl ? 'تحميل' : 'Download'}>
            <Download size={16}/>
          </button>
          <button onClick={onClose} className="w-9 h-9 rounded-full flex items-center justify-center" style={btn}><X size={18}/></button>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center relative px-2 min-h-0 overflow-hidden"
        onTouchStart={e => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={e => {
          if (touch.current == null) return;
          const dx = e.changedTouches[0].clientX - touch.current; touch.current = null;
          if (Math.abs(dx) > 45) go(dx < 0 ? (isRtl ? -1 : 1) : (isRtl ? 1 : -1));
        }}>
        <img src={ph.url} alt="" className="absolute inset-0 w-full h-full object-contain select-none p-2" onClick={e => e.stopPropagation()}/>
        {n > 1 && (
          <>
            <button onClick={e => { e.stopPropagation(); go(-1); }} className="absolute z-10 w-10 h-10 rounded-full flex items-center justify-center" style={{ ...btn, position:'absolute', top:'50%', marginTop:-20, ...(isRtl ? { right:10 } : { left:10 }) }}>
              {isRtl ? <ChevronRight size={22}/> : <ChevronLeft size={22}/>}
            </button>
            <button onClick={e => { e.stopPropagation(); go(1); }} className="absolute z-10 w-10 h-10 rounded-full flex items-center justify-center" style={{ ...btn, position:'absolute', top:'50%', marginTop:-20, ...(isRtl ? { left:10 } : { right:10 }) }}>
              {isRtl ? <ChevronLeft size={22}/> : <ChevronRight size={22}/>}
            </button>
          </>
        )}
      </div>
      {n > 1 && (
        <div className="flex gap-2 overflow-x-auto p-3 justify-center" onClick={e => e.stopPropagation()}>
          {photos.map((p, k) => (
            <img key={k} src={p.url} alt="" onClick={() => setI(k)} className="w-12 h-12 rounded-lg object-cover flex-shrink-0 cursor-pointer"
              style={{ opacity: k === i ? 1 : 0.45, outline: k === i ? '2px solid #D4AF37' : 'none' }}/>
          ))}
        </div>
      )}
    </div>
  );
}

function PartOrderDetailModal({ partOrder: po, lang, isRtl, profile, carBrands = [], carCategories = [], onClose, onPay }) {
  const [galleryAt, setGalleryAt] = useState(null);
  const [sigOpen, setSigOpen] = useState(false);
  // Local override so the "sign to approve" step reflects instantly without
  // waiting for the parent list to refetch — merged over `po` below.
  const [localApproval, setLocalApproval] = useState({
    customer_approved_at: po.customer_approved_at,
    approval_signature_data: po.approval_signature_data,
    approval_signed_by: po.approval_signed_by,
  });
  const isApproved = !!localApproval.customer_approved_at;
  // Per-item approve/reject, decided before signing — seeded from whatever
  // was already saved (re-opening an already-signed request), otherwise
  // starts empty so every item needs an explicit tap. Kept as the single
  // source of truth for decisions even right after signing (po itself only
  // refreshes once the parent refetches).
  const [localDecisions, setLocalDecisions] = useState(po.item_decisions || {});
  const setItemDecision = (itemId, decision) => setLocalDecisions(prev => ({ ...prev, [itemId]: decision }));
  const confirmApproval = async (sigData, sigName) => {
    const nowIso = new Date().toISOString();
    const patch = {
      customer_approved_at: nowIso, approval_signature_data: sigData || null, approval_signed_by: sigName || null,
      item_decisions: localDecisions,
    };
    if (po.status === 'priced') patch.status = 'awaiting_payment';
    const { error } = await supabase.from('part_orders').update(patch).eq('id', po.id);
    if (error) {
      alert(/quote_expired/.test(error.message || '')
        ? (isRtl ? 'انتهت صلاحية عرض السعر هذا، وسيقوم فريقنا بتحديث الأسعار وإرسال عرض جديد إليك قريبًا.' : 'This quote has expired. Our team will update the prices and send you a new quote shortly.')
        : (isRtl ? 'فشل حفظ الموافقة: ' : 'Failed to save approval: ') + error.message);
      return;
    }
    setLocalApproval({ customer_approved_at: nowIso, approval_signature_data: sigData || null, approval_signed_by: sigName || null });
    setSigOpen(false);
  };
  const ST = {
    pending:          { label: isRtl ? 'قيد المراجعة' : 'Pending review',      bg:'rgba(59,130,246,0.15)',  text:'#60a5fa' },
    reviewing:        { label: isRtl ? 'قيد المراجعة' : 'Under review',        bg:'rgba(59,130,246,0.15)',  text:'#60a5fa' },
    priced:           { label: isRtl ? 'تم تحديد السعر' : 'Price set',         bg:'rgba(234,179,8,0.15)',   text:'#eab308' },
    awaiting_payment: { label: isRtl ? 'بانتظار الدفع' : 'Awaiting payment',   bg:'rgba(234,179,8,0.15)',   text:'#eab308' },
    paid:             { label: isRtl ? 'تم الدفع' : 'Paid',                    bg:'rgba(34,197,94,0.15)',   text:'#22c55e' },
    sourcing:         { label: isRtl ? 'جاري التجهيز' : 'Sourcing',            bg:'rgba(249,115,22,0.15)',  text:'#f97316' },
    ready:            { label: isRtl ? 'جاهزة للاستلام' : 'Ready',             bg:'rgba(34,197,94,0.15)',   text:'#22c55e' },
    delivered:        { label: isRtl ? 'تم التسليم' : 'Delivered',             bg:'rgba(168,85,247,0.15)',  text:'#a855f7' },
    cancelled:        { label: isRtl ? 'ملغي' : 'Cancelled',                   bg:'rgba(239,68,68,0.15)',   text:'#ef4444' },
    declined:         { label: isRtl ? 'مرفوض' : 'Declined',                   bg:'rgba(239,68,68,0.15)',   text:'#ef4444' },
  };
  const st = ST[po.status] || ST.pending;
  // Parts staff marked unavailable have no price and nothing to decide —
  // shown on their own with the reason, outside approve/reject and totals.
  const unavailableItems = sortPartItems(po.part_order_items, lang).filter(it => it.is_unavailable);
  const items = sortPartItems(po.part_order_items, lang).filter(it => !it.is_unavailable);
  const lineTotal = i => Number(i.quoted_sell_price||0)*Number(i.quantity||1);
  const validUntil = po.status === 'priced' && !isApproved && po.quote_valid_until ? new Date(po.quote_valid_until) : null;
  const validDaysLeft = validUntil ? (validUntil.getTime() - Date.now()) / 86400000 : null;
  const fmtValid = d => d.toLocaleDateString(isRtl ? 'ar-QA' : 'en-GB', { timeZone:'Asia/Qatar', weekday:'long', day:'numeric', month:'long' });
  // Before signing, the customer sees what's being asked for in full —
  // decisions only narrow the total down once they're final (signed).
  const approvedItems = isApproved ? items.filter(it => localDecisions[it.id] === 'approved') : items;
  const rejectedItems = isApproved ? items.filter(it => localDecisions[it.id] === 'rejected') : [];
  const totalQuoted = approvedItems.reduce((s,i)=>s+lineTotal(i), 0);
  const paidSoFar = (po.part_order_payments || []).reduce((s,p)=>s+Number(p.amount||0), 0);
  const amountDue = Math.max(totalQuoted - paidSoFar, 0);
  const allDecided = items.length > 0 && items.every(it => localDecisions[it.id] === 'approved' || localDecisions[it.id] === 'rejected');
  const needsApproval = ['priced','awaiting_payment'].includes(po.status) && !isApproved && items.reduce((s,i)=>s+lineTotal(i),0) > 0.01;
  const canPay = ['priced','awaiting_payment'].includes(po.status) && po.payment_status !== 'paid' && amountDue > 0.01 && isApproved;
  const title = items.length > 1
    ? (isRtl ? `${items.length} قطع غيار` : `${items.length} spare parts`)
    : (items[0]?.part_snapshot?.name?.[lang] || items[0]?.part_snapshot?.name?.ar || '—');

  const partName = it => it.part_snapshot?.name?.[lang] || it.part_snapshot?.name?.ar || '';
  const photosOf = it => it.admin_image_urls?.length ? it.admin_image_urls : (it.part_snapshot?.image_url ? [it.part_snapshot.image_url] : []);
  const allPhotos = [...items, ...unavailableItems].flatMap(it => photosOf(it).map(url => ({ url, name: partName(it) })));
  const openPhoto = url => { const k = allPhotos.findIndex(p => p.url === url); setGalleryAt(k < 0 ? 0 : k); };
  const journey = partsJourney(po, isApproved, localApproval.customer_approved_at);
  const closed = ['cancelled', 'declined'].includes(po.status);
  const car = po.car_snapshot || {};
  const carLabel = [carTypeLabel(car, carBrands, lang), carCategoryLabel(car, carCategories, lang), car.production_year].filter(Boolean).join(' ');
  const payments = [...(po.part_order_payments || [])].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  const methodLabel = m => ({ instant_transfer: isRtl ? 'تحويل فوري' : 'Instant transfer', cash_on_pickup: isRtl ? 'نقدًا عند الاستلام' : 'Cash on pickup',
    skipcash: isRtl ? 'بطاقة' : 'Card', paypal: 'PayPal', wallet: isRtl ? 'المحفظة' : 'Wallet' }[m] || (isRtl ? 'دفعة' : 'Payment'));
  const qar = isRtl ? 'ر.ق' : 'QAR';
  const fmtD = iso => iso ? new Date(iso).toLocaleDateString(isRtl ? 'ar-QA' : 'en-GB', { day:'numeric', month:'long', timeZone:'Asia/Qatar' }) : '';
  const nextAction = closed ? null
    : needsApproval ? { msg: isRtl ? 'راجع عرض السعر ووافق على القطع' : 'Review the quote and approve the parts', btn: isRtl ? 'مراجعة العرض والتوقيع' : 'Review & sign', tone:'red', target:'po-quote' }
    : canPay ? { msg: isRtl ? `ادفع المبلغ المتبقي: ${amountDue.toFixed(3)} ${qar}` : `Pay the remaining ${amountDue.toFixed(3)} ${qar}`, btn: isRtl ? 'اختر طريقة الدفع' : 'Choose payment method', tone:'green', action: () => onPay(amountDue) }
    : null;
  const jump = id => document.getElementById(id)?.scrollIntoView({ behavior:'smooth', block:'start' });
  let sec = 0;
  const hasQuote = items.length > 0 || unavailableItems.length > 0;
  const showBilling = totalQuoted > 0 || paidSoFar > 0;
  const showDocs = (isApproved ? totalQuoted > 0.01 : items.reduce((s,i)=>s+lineTotal(i),0) > 0.01) || po.invoice_url || po.receipt_url;
  const statusPill = { label: st.label };

  const partCard = (it, compact) => {
    const photos = photosOf(it);
    const description = it.admin_description?.[lang] || it.admin_description?.ar;
    const compatibleCars = it.compatible_cars?.[lang] || it.compatible_cars?.ar;
    const availabilityEta = it.availability_eta?.[lang] || it.availability_eta?.ar;
    const decision = localDecisions[it.id];
    const deciding = !isApproved && ['priced','awaiting_payment'].includes(po.status) && Number(it.quoted_sell_price) > 0;
    return (
      <div key={it.id} className="rounded-2xl p-3" style={{ background:'#faf8f5', border:'1px solid #eee3d3', boxShadow:'0 4px 0 #ebe2d4' }}>
        <div className="flex gap-3">
          {photos.length > 0 && (
            <button type="button" onClick={() => openPhoto(photos[0])} className="relative flex-shrink-0 rounded-xl overflow-hidden active:scale-95 transition-transform"
              style={{ width: compact ? 56 : 80, height: compact ? 56 : 80, boxShadow:'0 3px 0 #d6cbb8, 0 6px 12px rgba(0,0,0,0.15)' }}>
              <img src={photos[0]} alt="" className="w-full h-full object-cover"/>
              {photos.length > 1 && <span className="absolute bottom-1 font-black text-white rounded-md px-1" style={{ insetInlineEnd:4, fontSize:10, background:'rgba(0,0,0,0.65)' }}>📷 {photos.length}</span>}
            </button>
          )}
          <div className="flex-1 min-w-0">
            <p className="font-black text-[14.5px]" style={{ color:'#1f2937' }}>
              {partName(it)}{Number(it.quantity||1) > 1 && <span style={{ color:'#9ca3af', fontWeight:600 }}> × {it.quantity}</span>}
              <PartAltName name={it.part_snapshot?.name} lang={lang}/>
            </p>
            {Number(it.quoted_sell_price) > 0 && <p className="font-black mt-0.5" style={{ color:'#a16207', fontSize: compact ? 13.5 : 15 }}>{lineTotal(it).toFixed(3)} {qar}</p>}
            {!compact && (it.part_number || it.source_country) && (
              <p className="text-[11.5px] mt-1" style={{ color:'#6b7280' }}>
                {it.part_number && <span>{isRtl?'رقم القطعة':'Part No.'}: <span className="font-mono" dir="ltr">{it.part_number}</span></span>}
                {it.part_number && it.source_country && ' · '}
                {it.source_country && <span>{isRtl?'المنشأ':'Origin'}: {isRtl ? it.source_country : (it.source_country_en || it.source_country)}</span>}
              </p>
            )}
            {!compact && (compatibleCars || availabilityEta) && (
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {compatibleCars && <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full" style={{ background:'#f3f4f6', color:'#4b5563' }}>🚗 {isRtl?'تركّب على':'Fits'}: {compatibleCars}</span>}
                {availabilityEta && <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full" style={{ background:'#f3f4f6', color:'#4b5563' }}>⏱ {availabilityEta}</span>}
              </div>
            )}
            {isApproved && <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full text-[11px] font-extrabold" style={{ background:'rgba(34,197,94,0.13)', color:'#16a34a' }}>{isRtl?'✓ موافَق عليها':'✓ Approved'}</span>}
          </div>
        </div>
        {!compact && description && <p className="text-[13px] leading-relaxed mt-2" style={{ color:'#6b7280' }}>{description}</p>}
        {!compact && photos.length > 1 && (
          <div className="flex gap-2 overflow-x-auto mt-2 pb-1">
            {photos.map(url => (
              <img key={url} src={url} alt="" onClick={() => openPhoto(url)} className="h-16 w-16 rounded-lg object-cover flex-shrink-0 cursor-zoom-in active:opacity-80"/>
            ))}
          </div>
        )}
        {deciding && (
          <div className="flex gap-2 mt-2.5">
            <button onClick={()=>setItemDecision(it.id,'approved')} className="flex-1 py-2.5 rounded-xl text-sm font-black active:scale-95 transition-all"
              style={decision==='approved' ? ORDER_BTN_3D('#34d399','#15803d','#166534') : { background:'#fff', color:'#16a34a', border:'2px solid rgba(34,197,94,0.4)' }}>
              {isRtl?'✓ موافق':'✓ Approve'}
            </button>
            <button onClick={()=>setItemDecision(it.id,'rejected')} className="flex-1 py-2.5 rounded-xl text-sm font-black active:scale-95 transition-all"
              style={decision==='rejected' ? ORDER_BTN_3D('#f87171','#dc2626','#991b1b') : { background:'#fff', color:'#ef4444', border:'2px solid rgba(239,68,68,0.4)' }}>
              {isRtl?'✗ غير موافق':'✗ Not Approved'}
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
    <div className="fixed inset-0 bg-black/80 z-[115] flex items-center justify-center p-0 sm:p-4" onClick={onClose}>
      <div className="w-full max-w-lg h-full sm:h-auto sm:max-h-[90vh] overflow-y-auto sm:rounded-3xl" onClick={e=>e.stopPropagation()}
        style={{ background:'#f4efe8' }}>
        <div className="sticky top-0 z-10">
          <div className="px-4 pt-4 pb-3.5 text-white" style={{ background:'linear-gradient(160deg,#8f3b46,#5e232b)' }}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-black text-[17px] leading-snug">{title}{carLabel ? ` · ${carLabel}` : ''}{items.length === 1 && <PartAltName name={items[0]?.part_snapshot?.name} lang={lang}/>}</p>
                <p className="text-xs mt-1 opacity-80"><span className="font-mono">{po.request_number}</span>{po.created_at ? ` · ${fmtD(po.created_at)}` : ''}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-xs font-extrabold px-2.5 py-1 rounded-full whitespace-nowrap" style={{ background:'linear-gradient(#f0d270,#c9a02c)', color:'#3b2a00', boxShadow:'0 3px 0 #9c7a18' }}>{statusPill.label}</span>
                <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background:'rgba(255,255,255,0.15)' }}><X size={18}/></button>
              </div>
            </div>
          </div>
          <div className="flex gap-1.5 px-3 py-2.5 bg-white overflow-x-auto" style={{ borderBottom:'1px solid #eee', scrollbarWidth:'none' }}>
            {[['po-status', isRtl?'الحالة':'Status', true], ['po-quote', isRtl?'عرض السعر':'Quote', hasQuote], ['po-photos', isRtl?'الصور':'Photos', allPhotos.length > 0],
              ['po-billing', isRtl?'الحساب':'Billing', showBilling], ['po-docs', isRtl?'المستندات':'Documents', !!showDocs], ['po-details', isRtl?'التفاصيل':'Details', true]]
              .filter(j => j[2]).map(([id, label]) => (
                <button key={id} onClick={() => jump(id)} className="flex-1 whitespace-nowrap text-xs font-bold px-3 py-1.5 rounded-full active:scale-95"
                  style={{ background:'#f3f4f6', color:'#374151', boxShadow:'0 2px 0 #d1d5db' }}>{label}</button>
              ))}
          </div>
        </div>

        <div className="p-3 space-y-3.5" style={{ color:'#1f2937' }}>
          {nextAction && (
            <div className="rounded-2xl p-3.5" style={nextAction.tone === 'red'
              ? { background:'linear-gradient(#fff5f5,#fde4e4)', border:'2px solid #ef4444', boxShadow:'0 10px 18px rgba(185,28,28,0.15)' }
              : { background:'linear-gradient(#f0fdf4,#dcfce7)', border:'2px solid #16a34a', boxShadow:'0 10px 18px rgba(21,128,61,0.15)' }}>
              <p className="text-xs font-black" style={{ color: nextAction.tone === 'red' ? '#b91c1c' : '#15803d' }}>{isRtl ? '⚡ المطلوب منك الآن' : '⚡ What you need to do now'}</p>
              <p className="text-[15px] font-black mt-1 mb-2.5">{nextAction.msg}</p>
              <button onClick={() => nextAction.action ? nextAction.action() : jump(nextAction.target)} className="w-full py-3 rounded-xl text-sm font-black active:translate-y-0.5 transition-transform"
                style={nextAction.tone === 'red' ? ORDER_BTN_3D('#f87171','#dc2626','#991b1b') : ORDER_BTN_3D('#34d399','#15803d','#166534')}>{nextAction.btn}</button>
            </div>
          )}

          <OrderSection id="po-status" num={++sec} title={isRtl ? 'حالة الطلب' : 'Request status'}>
            {closed ? (
              <div className="rounded-xl px-3 py-2.5 text-sm font-bold" style={{ background:st.bg, color:st.text }}>{st.label}</div>
            ) : (
              <>
                <PartsJourneyStrip steps={journey.steps} cur={journey.cur} isRtl={isRtl}/>
                {journey.pr && journey.cur >= 4 && journey.cur <= 8 && (
                  <div className="mt-2.5 rounded-xl px-3 py-2.5" style={{ background:'#fffbeb', border:'1px solid #fde68a' }}>
                    <PartsTrackingNote pr={journey.pr} isRtl={isRtl}/>
                  </div>
                )}
                {po.payment_status === 'pending' && (
                  <p className="text-[12.5px] font-bold mt-2.5 rounded-xl px-3 py-2" style={{ background:'#fffbeb', color:'#b45309' }}>{isRtl ? '⏳ بانتظار تأكيد الدفع من فريقنا' : '⏳ Awaiting payment confirmation from our team'}</p>
                )}
              </>
            )}
          </OrderSection>

          {hasQuote && (
            <OrderSection id="po-quote" num={++sec} title={isRtl ? 'عرض السعر' : 'Price quote'}
              right={isApproved ? (isRtl ? '✓ تم التوقيع' : '✓ Signed') : unavailableItems.length ? (isRtl ? `${items.length} متاحة · ${unavailableItems.length} غير متاحة` : `${items.length} available · ${unavailableItems.length} unavailable`) : null}>
              <div className="space-y-2.5">
                {validUntil && (
                  <div className="rounded-xl px-3 py-2.5 text-[13px] font-extrabold" style={validDaysLeft < 2
                    ? { background:'linear-gradient(#fef2f2,#fee2e2)', color:'#b91c1c', border:'1px solid #fca5a5' }
                    : { background:'linear-gradient(#fffbeb,#fef3c7)', color:'#b45309', border:'1px solid #fcd34d' }}>
                    {validDaysLeft <= 0
                      ? (isRtl ? 'انتهت صلاحية هذا العرض، وسيتم تحديث الأسعار قريبًا.' : 'This quote has expired; prices will be updated shortly.')
                      : (isRtl ? `⏳ هذا العرض ساري حتى ${fmtValid(validUntil)}` : `⏳ This quote is valid until ${fmtValid(validUntil)}`)}
                  </div>
                )}
                {!isApproved && ['pending','reviewing'].includes(po.status) && po.quote_expired_at && (
                  <div className="rounded-xl px-3 py-2.5 text-[13px] font-bold" style={{ background:'rgba(59,130,246,0.1)', color:'#2563eb', border:'1px solid rgba(59,130,246,0.3)' }}>
                    {isRtl ? 'انتهت صلاحية عرض السعر السابق، ويعمل فريقنا على تحديث الأسعار. سنُعلمك فور إرسال العرض الجديد.' : 'The previous quote expired and our team is updating the prices. We will notify you as soon as the new quote is ready.'}
                  </div>
                )}
                {['pending','reviewing'].includes(po.status) && !po.quote_expired_at && (
                  <p className="text-[12.5px] font-bold rounded-xl px-3 py-2.5" style={{ background:'#f3f4f6', color:'#6b7280' }}>{isRtl ? '🔎 يعمل فريقنا على تسعير القطع، وسنُعلمك فور جاهزية العرض.' : '🔎 Our team is pricing the parts — we will notify you once the quote is ready.'}</p>
                )}
                {approvedItems.map(it => partCard(it, isApproved))}
                {unavailableItems.map(it => {
                  const reason = it.unavailable_reason?.[lang] || it.unavailable_reason?.ar;
                  return (
                    <div key={it.id} className="rounded-2xl p-3" style={{ background:'#f8fafc', border:'1.5px dashed #cbd5e1' }}>
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-extrabold text-[13.5px]" style={{ color:'#475569' }}>{partName(it)}{Number(it.quantity||1) > 1 && <span> × {it.quantity}</span>}<PartAltName name={it.part_snapshot?.name} lang={lang}/></p>
                        <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold flex-shrink-0" style={{ background:'#e2e8f0', color:'#64748b' }}>{isRtl ? 'غير متاحة حاليًا' : 'Currently unavailable'}</span>
                      </div>
                      {reason && <p className="text-[12px] mt-1" style={{ color:'#64748b' }}>{isRtl ? 'السبب: ' : 'Reason: '}{reason}</p>}
                    </div>
                  );
                })}
                {rejectedItems.length > 0 && (
                  <div className="rounded-xl p-3" style={{ background:'rgba(239,68,68,0.07)', border:'1px solid rgba(239,68,68,0.25)' }}>
                    <p className="text-xs font-bold mb-1" style={{ color:'#ef4444' }}>{isRtl?'القطع غير الموافق عليها':'Not approved'}</p>
                    {rejectedItems.map(it => <p key={it.id} className="text-[13px]" style={{ color:'#ef4444' }}>— {partName(it)}<PartAltName name={it.part_snapshot?.name} lang={lang}/></p>)}
                  </div>
                )}
                {totalQuoted > 0 && (
                  <div className="flex items-center justify-between pt-2.5" style={{ borderTop:'1px dashed #e5d9c4' }}>
                    <span className="text-sm font-extrabold" style={{ color:'#6b7280' }}>{isRtl?'الإجمالي':'Total'}</span>
                    <p className="text-xl font-black" style={{ color:'#a16207' }}>{totalQuoted.toFixed(3)} {qar}</p>
                  </div>
                )}
                {totalQuoted > 0 && <PartsAllInclusiveNote isRtl={isRtl}/>}
                {needsApproval && (
                  <div className="space-y-1.5">
                    <button onClick={()=>allDecided && setSigOpen(true)} disabled={!allDecided}
                      className="w-full py-3 rounded-xl text-sm font-black active:translate-y-0.5 transition-transform disabled:opacity-50"
                      style={ORDER_BTN_3D('#93404b','#5e232b','#3d151b')}>
                      {isRtl ? 'الموافقة والتوقيع على الطلب' : 'Approve & Sign the Request'}
                    </button>
                    {!allDecided && <p className="text-[11.5px] text-center font-semibold" style={{ color:'#9ca3af' }}>{isRtl ? 'حدد موافق أو غير موافق على كل قطعة أولاً' : 'Decide Approve or Not Approved on every item first'}</p>}
                  </div>
                )}
                {isApproved && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-xs font-extrabold" style={{ color:'#16a34a' }}>
                      ✍️ {isRtl ? 'وقّع' : 'Signed by'}{localApproval.approval_signed_by ? `: ${localApproval.approval_signed_by}` : ''}{localApproval.customer_approved_at ? ` · ${fmtD(localApproval.customer_approved_at)}` : ''}
                    </p>
                    {localApproval.approval_signature_data && <img src={localApproval.approval_signature_data} alt="" className="h-8 rounded bg-white" style={{ border:'1px solid #eee' }}/>}
                  </div>
                )}
              </div>
            </OrderSection>
          )}

          {allPhotos.length > 0 && (
            <OrderSection id="po-photos" num={++sec} title={isRtl ? 'صور القطع' : 'Part photos'} right={isRtl ? `${allPhotos.length} صورة` : `${allPhotos.length} photos`}>
              <div className="grid grid-cols-3 gap-2">
                {allPhotos.map((p, k) => (
                  <button key={k} type="button" onClick={() => setGalleryAt(k)} className="relative rounded-xl overflow-hidden active:scale-95 transition-transform"
                    style={{ aspectRatio:'1/1', background:'#111827', boxShadow:'0 4px 0 #111827, 0 12px 18px -6px rgba(0,0,0,0.45)' }}>
                    <img src={p.url} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover"/>
                    <span className="absolute inset-0" style={{ background:'linear-gradient(180deg,rgba(0,0,0,0) 50%,rgba(0,0,0,0.75))' }}/>
                    <span className="absolute bottom-1.5 font-extrabold text-white text-start truncate" style={{ insetInline:6, fontSize:10.5, textShadow:'0 1px 2px #000' }} dir="auto">{p.name}</span>
                  </button>
                ))}
              </div>
            </OrderSection>
          )}

          {showBilling && (
            <OrderSection id="po-billing" num={++sec} title={isRtl ? 'الحساب والدفع' : 'Billing & payment'}>
              <div className="space-y-1.5 text-[13.5px]">
                <div className="flex justify-between"><span style={{ color:'#6b7280' }}>{isRtl?'الإجمالي':'Total'}</span><b className="font-black">{totalQuoted.toFixed(3)} {qar}</b></div>
                <div className="flex justify-between"><span style={{ color:'#6b7280' }}>{isRtl?'المدفوع':'Paid'}</span><b className="font-black" style={{ color:'#16a34a' }}>{paidSoFar.toFixed(3)} {qar}</b></div>
                <div className="flex justify-between pt-2" style={{ borderTop:'1px solid #eee' }}>
                  <span className="font-black" style={{ color: amountDue > 0.01 ? '#b91c1c' : '#16a34a' }}>{isRtl?'المتبقي':'Remaining'}</span>
                  <b className="font-black text-[17px]" style={{ color: amountDue > 0.01 ? '#b91c1c' : '#16a34a' }}>{amountDue.toFixed(3)} {qar}{amountDue <= 0.01 && totalQuoted > 0 ? ' ✓' : ''}</b>
                </div>
              </div>
              {payments.length > 0 && (
                <div className="space-y-1.5 mt-2.5">
                  {payments.map(p => (
                    <div key={p.id} className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[12.5px]" style={{ background:'#f9fafb' }}>
                      <span>{Number(p.amount||0).toFixed(3)} {qar} · {methodLabel(p.method)}{p.created_at ? ` · ${fmtD(p.created_at)}` : ''}</span>
                      {p.receipt_url && (
                        <button type="button" onClick={async () => { const win = window.open('', '_blank'); const url = await resolveSignedUrl(p.receipt_url, 'transfer-receipts'); if (win) win.location.href = url; }}
                          className="font-extrabold underline flex-shrink-0" style={{ color:'#722F37', background:'none', border:0, boxShadow:'none' }}>{isRtl?'عرض الإيصال':'View receipt'}</button>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {canPay && (
                <button onClick={()=>onPay(amountDue)} className="w-full mt-3 py-3 rounded-xl text-sm font-black active:translate-y-0.5 transition-transform"
                  style={{ ...ORDER_BTN_3D('#f0d270','#c9a02c','#9c7a18'), color:'#3b2a00' }}>
                  {isRtl ? 'اختر طريقة الدفع' : 'Choose Payment Method'}
                </button>
              )}
            </OrderSection>
          )}

          {showDocs && (
            <OrderSection id="po-docs" num={++sec} title={isRtl ? 'المستندات' : 'Documents'}>
              <div className="flex gap-2">
                {(isApproved ? totalQuoted > 0.01 : items.reduce((s,i)=>s+lineTotal(i),0) > 0.01) && (
                  <button onClick={()=>openPartsQuotePDF({ ...po, part_order_items: items, item_decisions: localDecisions, customer_approved_at: localApproval.customer_approved_at, approval_signature_data: localApproval.approval_signature_data, approval_signed_by: localApproval.approval_signed_by }, profile, carBrands, carCategories)}
                    className="flex-1 py-3 rounded-xl text-[12.5px] font-black active:translate-y-0.5 transition-transform" style={ORDER_BTN_3D('#93404b','#5e232b','#3d151b')}>
                    {isRtl ? '🖨️ عرض السعر PDF' : '🖨️ Price quote PDF'}
                  </button>
                )}
                {/* Staff-generated official document — a payment receipt until
                    delivery, then a tax invoice (invoice_url supersedes). */}
                {(po.invoice_url || po.receipt_url) && (
                  <a href={po.invoice_url || po.receipt_url} target="_blank" rel="noreferrer"
                    className="flex-1 text-center py-3 rounded-xl text-[12.5px] font-black bg-white" style={{ color:'#722F37', border:'2px solid #722F37', boxShadow:'0 4px 0 #e5d5d7' }}>
                    {po.invoice_url ? (isRtl ? '🧾 الفاتورة الضريبية' : '🧾 Tax invoice') : (isRtl ? '🧾 إيصال الدفع' : '🧾 Payment receipt')}
                  </a>
                )}
              </div>
              {!po.invoice_url && (
                <p className="text-[11px] text-center mt-2" style={{ color:'#9ca3af' }}>{isRtl ? 'تظهر الفاتورة الضريبية بعد تسليم القطع' : 'The tax invoice appears once the parts are delivered'}</p>
              )}
            </OrderSection>
          )}

          <OrderSection id="po-details" num={sec + 1} title={isRtl ? 'تفاصيل الطلب' : 'Request details'}>
            <div className="text-[13px]">
              {[
                [isRtl?'السيارة':'Car', [carLabel, car.plate_number].filter(Boolean).join(' · ')],
                [isRtl?'رقم الطلب':'Request No.', po.request_number],
                [isRtl?'تاريخ الطلب':'Requested on', fmtD(po.created_at)],
                [isRtl?'ملاحظاتك':'Your notes', po.customer_notes],
              ].filter(r => r[1]).map(([k, v], idx) => (
                <div key={k} className="flex justify-between gap-3 py-1.5" style={idx ? { borderTop:'1px solid #f3f4f6' } : null}>
                  <span style={{ color:'#6b7280' }}>{k}</span><b className="font-bold text-end" dir="auto">{v}</b>
                </div>
              ))}
            </div>
          </OrderSection>
        </div>
      </div>
    </div>
    {sigOpen && (
      <div style={{ position:'relative', zIndex:120 }}>
      <SignatureModal
        isRtl={isRtl}
        theme="dark"
        hasParts={false}
        title={isRtl ? 'الموافقة على طلب قطعة الغيار' : 'Approve Spare Part Request'}
        subtitle={isRtl ? `وقّع لتأكيد موافقتك على السعر (${totalQuoted.toFixed(3)} ر.ق) والمتابعة للدفع` : `Sign to confirm you approve the price (${totalQuoted.toFixed(3)} QAR) and proceed to payment`}
        confirmLabel={isRtl ? 'تأكيد الموافقة' : 'Confirm Approval'}
        onConfirm={confirmApproval}
        onClose={()=>setSigOpen(false)}
      />
      </div>
    )}
    {galleryAt != null && <PhotoGalleryViewer photos={allPhotos} index={galleryAt} isRtl={isRtl} onClose={() => setGalleryAt(null)}/>}
    </>
  );
}

// A public, login-free page for a staff-shared "Copy Link" (?po=<share_token>)
// — fetches straight from part-order-public (service-role, exact-token-match
// only, see that function's own comment) and renders the same item-card
// layout PartOrderDetailModal uses, minus any approve/reject/pay controls:
// this page only ever reads. The single CTA hands off to onApproveClick,
// which App() uses to open the sign-in modal and carry the customer into
// the normal authenticated PartOrderDetailModal flow once they're logged in.
function PublicPartOrderView({ isRtl, token, onApproveClick }) {
  const [po, setPo] = useState(null);
  const [loadState, setLoadState] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [zoomImage, setZoomImage] = useState(null);
  const lang = isRtl ? 'ar' : 'en';

  useEffect(() => {
    if (!token) { setLoadState('error'); return; }
    supabase.functions.invoke('part-order-public', { body: { token } }).then(({ data, error }) => {
      if (error || !data?.partOrder) { setLoadState('error'); return; }
      setPo(data.partOrder);
      setLoadState('ready');
    }).catch(() => setLoadState('error'));
  }, [token]);

  if (loadState === 'loading') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 size={28} className="animate-spin" style={{ color: C.gold }}/>
      </div>
    );
  }
  if (loadState === 'error' || !po) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-2 px-4 text-center">
        <p className="text-lg font-bold" style={{ color: C.text }}>{isRtl ? 'الرابط غير صالح أو منتهي' : 'This link is invalid or no longer available'}</p>
        <p className="text-sm" style={{ color: C.muted }}>{isRtl ? 'تواصل مع فريق سندك للحصول على رابط جديد' : 'Contact SNDK for a new link'}</p>
      </div>
    );
  }

  const isApproved = !!po.customer_approved_at;
  const items = sortPartItems(po.part_order_items, lang).filter(it => !it.is_unavailable);
  const lineTotal = i => Number(i.quoted_sell_price||0)*Number(i.quantity||1);
  const approvedItems = isApproved ? items.filter(it => (po.item_decisions||{})[it.id] === 'approved') : items;
  const rejectedItems = isApproved ? items.filter(it => (po.item_decisions||{})[it.id] === 'rejected') : [];
  const totalQuoted = approvedItems.reduce((s,i)=>s+lineTotal(i), 0);
  const paidSoFar = (po.part_order_payments || []).reduce((s,p)=>s+Number(p.amount||0), 0);
  const isPaid = paidSoFar >= totalQuoted - 0.001 && totalQuoted > 0;
  const title = items.length > 1
    ? (isRtl ? `${items.length} قطع غيار` : `${items.length} spare parts`)
    : (items[0]?.part_snapshot?.name?.[lang] || items[0]?.part_snapshot?.name?.ar || '—');

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-6 space-y-4">
      <div className="text-center mb-2">
        <img src="/logo-static.png" alt="SNDK" className="h-12 mx-auto mb-2"/>
        <p className="text-xs" style={{ color: C.muted }}>{isRtl ? 'عرض سعر قطع غيار' : 'Spare-Parts Price Quote'}</p>
      </div>

      <div className="rounded-2xl p-5 space-y-4" style={{ background: C.card }}>
        <div>
          <h3 className="font-black text-lg" style={{ color: C.cardText }}>{title}{items.length === 1 && <PartAltName name={items[0]?.part_snapshot?.name} lang={lang}/>}</h3>
          <p className="text-xs mt-1 font-mono" style={{ color: C.cardMuted }}>{po.request_number}</p>
        </div>

        <div className="space-y-4">
          {approvedItems.map(it => {
            const photos = it.admin_image_urls?.length ? it.admin_image_urls : (it.part_snapshot?.image_url ? [it.part_snapshot.image_url] : []);
            const description = it.admin_description?.[lang] || it.admin_description?.ar;
            const compatibleCars = it.compatible_cars?.[lang] || it.compatible_cars?.ar;
            const availabilityEta = it.availability_eta?.[lang] || it.availability_eta?.ar;
            return (
              <div key={it.id} className="rounded-xl p-4 space-y-2.5 shadow-sm" style={{ background: C.input, border: `1px solid ${C.gold}35` }}>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-base" style={{ color: C.text }}>
                    {it.part_snapshot?.name?.[lang] || it.part_snapshot?.name?.ar}
                    {Number(it.quantity||1) > 1 && <span style={{ color: C.muted }}> × {it.quantity}</span>}
                    <PartAltName name={it.part_snapshot?.name} lang={lang}/>
                  </p>
                  {Number(it.quoted_sell_price) > 0 && (
                    <span className="font-black text-sm flex-shrink-0" style={{ color: C.gold }}>{lineTotal(it).toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
                  )}
                </div>
                {it.part_number && (
                  <p className="text-xs font-mono" style={{ color: C.muted }}>{isRtl?'رقم القطعة':'Part No.'}: {it.part_number}</p>
                )}
                {it.source_country && (
                  <p className="text-xs" style={{ color: C.muted }}>{isRtl?'بلد المنشأ':'Country of Origin'}: {isRtl ? it.source_country : (it.source_country_en || it.source_country)}</p>
                )}
                {photos.length > 0 && (
                  <div className="flex gap-2.5 overflow-x-auto">
                    {photos.map(url => (
                      <img key={url} src={url} alt="" onClick={()=>setZoomImage(url)}
                        className="h-44 rounded-xl object-cover flex-shrink-0 cursor-zoom-in active:opacity-80 transition-opacity"/>
                    ))}
                  </div>
                )}
                {description && <p className="text-sm leading-relaxed" style={{ color: C.muted }}>{description}</p>}
                {compatibleCars && (
                  <div className="pt-1" style={{ borderTop: `1px dashed ${C.gold}25` }}>
                    <p className="text-xs font-bold mb-0.5" style={{ color: C.muted }}>{isRtl?'تركّب على':'Fits'}</p>
                    <p className="text-sm" style={{ color: C.text }}>{compatibleCars}</p>
                  </div>
                )}
                {availabilityEta && (
                  <div>
                    <p className="text-xs font-bold mb-0.5" style={{ color: C.muted }}>{isRtl?'مدة التوفير':'Availability'}</p>
                    <p className="text-sm" style={{ color: C.text }}>{availabilityEta}</p>
                  </div>
                )}
                {it.tracking_stage && (
                  <div className="pt-2" style={{ borderTop: `1px dashed ${C.gold}25` }}>
                    <p className="text-xs font-bold mb-2" style={{ color: C.muted }}>{isRtl?'تتبع القطعة':'Part Tracking'}</p>
                    <TrackingTimeline stage={it.tracking_stage} isRtl={isRtl} customSteps={it.custom_tracking_steps}/>
                    {it.tracking_number && (
                      <p className="text-xs font-mono mt-1" style={{ color: C.muted }}>{isRtl?'رقم الشحنة':'Shipment No.'}: {it.tracking_number}</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {rejectedItems.length > 0 && (
          <div className="rounded-xl p-3" style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.25)' }}>
            <p className="text-xs font-bold mb-1" style={{ color:'#ef4444' }}>{isRtl?'القطع المرفوضة':'Rejected Items'}</p>
            {rejectedItems.map(it => (
              <p key={it.id} className="text-sm" style={{ color:'#ef4444' }}>— {it.part_snapshot?.name?.[lang] || it.part_snapshot?.name?.ar}<PartAltName name={it.part_snapshot?.name} lang={lang}/></p>
            ))}
          </div>
        )}

        {totalQuoted > 0 && (
          <div className="flex items-center justify-between pt-2" style={{ borderTop: `1px dashed ${C.gold}30` }}>
            <span className="text-sm font-bold" style={{ color: C.cardMuted }}>{isRtl?'الإجمالي':'Total'}</span>
            <p className="text-2xl font-black" style={{ color: C.gold }}>{totalQuoted.toFixed(3)} {isRtl?'ر.ق':'QAR'}</p>
          </div>
        )}
        {totalQuoted > 0 && <PartsAllInclusiveNote isRtl={isRtl}/>}

        {isApproved && (
          <div className="rounded-xl p-3" style={{ background:'rgba(34,197,94,0.1)', border:'1px solid rgba(34,197,94,0.3)' }}>
            <p className="text-xs font-bold" style={{ color:'#22c55e' }}>
              {isRtl ? '✓ تمت الموافقة على الطلب' : '✓ Request Approved'}
              {po.approval_signed_by && ` — ${po.approval_signed_by}`}
            </p>
          </div>
        )}

        {isPaid ? (
          <p className="text-sm font-bold text-center" style={{ color:'#22c55e' }}>{isRtl ? '✅ تم دفع هذا الطلب بالكامل' : '✅ This request has been paid in full'}</p>
        ) : totalQuoted > 0.01 && (
          <button onClick={()=>onApproveClick(po.request_number)}
            className="w-full py-3 rounded-xl text-sm font-black transition-all active:scale-95"
            style={{ background:'#722F37', color:'#fff' }}>
            {isRtl ? 'سجّل الدخول للموافقة والدفع' : 'Log In to Approve & Pay'}
          </button>
        )}
      </div>

      {zoomImage && (
        <div className="fixed inset-0 bg-black/95 z-[60] flex items-center justify-center p-4" onClick={()=>setZoomImage(null)}>
          <button onClick={()=>setZoomImage(null)} className="absolute top-4 text-white/80 p-2" style={{ [isRtl?'left':'right']:16 }}><X size={26}/></button>
          <img src={zoomImage} alt="" className="max-w-full max-h-full object-contain rounded-lg" onClick={e=>e.stopPropagation()}/>
        </div>
      )}
    </div>
  );
}

// A public, login-free PREVIEW of a staff-built quick quote (?qq=<share_token>,
// see sndk-admin's Quick Quote screen) for a car with no job card or
// customer on file yet — unlike PublicPartOrderView, approving here IS the
// write: it's what actually creates the real appointment/job card (service)
// or part request (parts) under whichever account logs in, via
// approve_quick_quote (matches the car on this account by plate+chassis, or
// adds it if it isn't there yet). If the customer taps Approve while logged
// out, the click is remembered (wantsApprove) and fires automatically the
// moment sign-in completes, instead of making them tap Approve twice.
function PublicQuickQuoteView({ isRtl, user, token, onNeedsAuth, onApproved, carBrands = [], carCategories = [] }) {
  const [quote, setQuote] = useState(null);
  const [loadState, setLoadState] = useState('loading'); // loading | invalid | used | ready
  const [wantsApprove, setWantsApprove] = useState(false);
  const [approving, setApproving] = useState(false);
  const [error, setError] = useState('');
  const [carConflict, setCarConflict] = useState(false);
  const [zoomImage, setZoomImage] = useState(null);

  useEffect(() => {
    if (!token) { setLoadState('invalid'); return; }
    supabase.rpc('get_quick_quote', { p_token: token }).then(({ data, error }) => {
      if (error || !data) { setLoadState('invalid'); return; }
      setQuote(data);
      setLoadState(data.status === 'linked' ? 'used' : 'ready');
    }).catch(() => setLoadState('invalid'));
  }, [token]);

  const doApprove = async () => {
    if (approving) return;
    setApproving(true);
    setError('');
    const { data, error } = await supabase.rpc('approve_quick_quote', { p_token: token });
    setApproving(false);
    if (error) {
      if (error.message?.includes('car_owned_by_other')) { setCarConflict(true); return; }
      setError(error.message?.includes('already_used')
        ? (isRtl ? 'تم استخدام هذا العرض من قبل' : 'This quote has already been used')
        : (isRtl ? 'حدث خطأ، حاول مرة أخرى' : 'Something went wrong, please try again'));
      return;
    }
    onApproved(data);
  };

  const handleApproveClick = () => {
    if (!user) { setWantsApprove(true); onNeedsAuth(); return; }
    doApprove();
  };

  // Fires the approval the instant sign-in completes — the customer only
  // ever taps Approve once, even if that first tap was what opened the
  // sign-in modal.
  useEffect(() => {
    if (user && wantsApprove) { setWantsApprove(false); doApprove(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (loadState === 'loading') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 size={28} className="animate-spin" style={{ color: C.gold }}/>
      </div>
    );
  }
  if (loadState === 'invalid') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-2 px-4 text-center">
        <img src="/logo-static.png" alt="SNDK" className="h-12 mb-2"/>
        <p className="text-lg font-bold" style={{ color: C.text }}>{isRtl ? 'هذا الرابط غير صالح' : 'This link is invalid'}</p>
        <p className="text-sm" style={{ color: C.muted }}>{isRtl ? 'تواصل مع فريق سندك لو تحتاج رابط جديد' : 'Contact SNDK if you need a new link'}</p>
      </div>
    );
  }
  if (loadState === 'used') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-2 px-4 text-center">
        <img src="/logo-static.png" alt="SNDK" className="h-12 mb-2"/>
        <p className="text-lg font-bold" style={{ color: C.text }}>{isRtl ? 'تم استخدام هذا العرض بالفعل' : 'This quote has already been used'}</p>
        <p className="text-sm" style={{ color: C.muted }}>{isRtl ? 'تواصل مع فريق سندك لو محتاج مساعدة' : 'Contact SNDK if you need help'}</p>
      </div>
    );
  }

  const isParts = quote.kind === 'parts';
  const items = quote.items || [];
  const carLabel = [carTypeLabel(quote, carBrands, isRtl?'ar':'en'), carCategoryLabel(quote, carCategories, isRtl?'ar':'en'), quote.production_year].filter(Boolean).join(' · ');

  // Service kind: mirrors the real job-card quotation's own grouping (by
  // service_name) — the customer sees exactly the shape they'd see once
  // it's a real order, not a flat, unfamiliar list.
  const serviceLineTotal = it => Number(it.sell_price||0) * Number(it.qty||1) * (1 - Math.min(Number(it.discount_pct||0),100)/100);
  const serviceGrandTotal = items.reduce((s,it)=>s+serviceLineTotal(it), 0);
  const groupKeyOf = it => it.service_name?.group_id || null;
  const serviceGroupsList = [];
  const seenGroupKeys = new Set();
  items.forEach(it => {
    const key = groupKeyOf(it);
    if (key && !seenGroupKeys.has(key)) { seenGroupKeys.add(key); serviceGroupsList.push({ key, ar: it.service_name?.ar, en: it.service_name?.en }); }
  });
  const generalItems = items.filter(it => !groupKeyOf(it));

  // Parts kind: same total basis as a real priced part order.
  const partLineTotal = it => Number(it.quoted_sell_price||0) * Number(it.quantity||1);
  const partGrandTotal = items.reduce((s,it)=>s+partLineTotal(it), 0);

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-6 space-y-4">
      <div className="text-center mb-2">
        <img src="/logo-static.png" alt="SNDK" className="h-12 mx-auto mb-2"/>
        <p className="text-xs" style={{ color: C.muted }}>{isParts ? (isRtl ? 'عرض سعر قطع غيار' : 'Spare-Parts Quote') : (isRtl ? 'عرض سعر خدمة' : 'Service Quote')}</p>
      </div>

      <div className="rounded-2xl p-4" style={{ background:C.panel, border:`1px solid ${C.border}` }}>
        <p className="text-xs font-bold tracking-widest uppercase mb-1" style={{ color:C.muted }}>{isRtl?'السيارة':'Car'}</p>
        <p className="font-bold" style={{ color:C.text }}>{carLabel || '—'}</p>
        {quote.plate_number && <p className="text-sm mt-0.5" style={{ color:C.muted }} dir="ltr">{quote.plate_number}</p>}
      </div>

      {isParts ? (
        <div className="space-y-3">
          {items.map((it, i) => {
            const photos = it.admin_image_urls?.length ? it.admin_image_urls : [];
            const description = it.admin_description?.[isRtl?'ar':'en'] || it.admin_description?.ar;
            const compatibleCars = it.compatible_cars?.[isRtl?'ar':'en'] || it.compatible_cars?.ar;
            const availabilityEta = it.availability_eta?.[isRtl?'ar':'en'] || it.availability_eta?.ar;
            return (
              <div key={i} className="rounded-xl p-4 space-y-2.5 shadow-sm" style={{ background:C.input, border:`1px solid ${C.gold}35` }}>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-base" style={{ color:C.text }}>
                    {isRtl ? it.name_ar : (it.name_en || it.name_ar)}
                    {Number(it.quantity||1) > 1 && <span style={{ color:C.muted }}> × {it.quantity}</span>}
                  </p>
                  <span className="font-black text-sm flex-shrink-0" style={{ color:C.gold }}>{partLineTotal(it).toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
                </div>
                {it.part_number && <p className="text-xs font-mono" style={{ color:C.muted }}>{isRtl?'رقم القطعة':'Part No.'}: {it.part_number}</p>}
                {it.source_country && <p className="text-xs" style={{ color:C.muted }}>{isRtl?'بلد المنشأ':'Country of Origin'}: {isRtl ? it.source_country : (it.source_country_en || it.source_country)}</p>}
                {photos.length > 0 && (
                  <div className="flex gap-2.5 overflow-x-auto">
                    {photos.map(url => (
                      <img key={url} src={url} alt="" onClick={()=>setZoomImage(url)}
                        className="h-44 rounded-xl object-cover flex-shrink-0 cursor-zoom-in active:opacity-80 transition-opacity"/>
                    ))}
                  </div>
                )}
                {description && <p className="text-sm leading-relaxed" style={{ color:C.muted }}>{description}</p>}
                {compatibleCars && (
                  <div className="pt-1" style={{ borderTop:`1px dashed ${C.gold}25` }}>
                    <p className="text-xs font-bold mb-0.5" style={{ color:C.muted }}>{isRtl?'تركّب على':'Fits'}</p>
                    <p className="text-sm" style={{ color:C.text }}>{compatibleCars}</p>
                  </div>
                )}
                {availabilityEta && (
                  <div>
                    <p className="text-xs font-bold mb-0.5" style={{ color:C.muted }}>{isRtl?'مدة التوفير':'Availability'}</p>
                    <p className="text-sm" style={{ color:C.text }}>{availabilityEta}</p>
                  </div>
                )}
              </div>
            );
          })}
          <div className="rounded-2xl overflow-hidden" style={{ background:C.panel, border:`1px solid ${C.border}` }}>
            <div className="flex items-center justify-between p-3" style={{ background:'rgba(0,0,0,0.08)' }}>
              <span className="font-black" style={{ color:C.text }}>{isRtl?'الإجمالي':'Total'}</span>
              <span className="font-black text-lg" style={{ color:C.gold }} dir="ltr">{partGrandTotal.toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl overflow-hidden" style={{ background:C.panel, border:`1px solid ${C.border}` }}>
          {serviceGroupsList.map(g => {
            const groupItems = items.filter(it => groupKeyOf(it) === g.key);
            const subtotal = groupItems.reduce((s,it)=>s+serviceLineTotal(it),0);
            return (
              <div key={g.key}>
                <div className="px-3 py-2 font-black text-sm" style={{ background:`${C.gold}15`, color:C.gold }}>
                  {isRtl ? (g.ar||g.en) : (g.en||g.ar)}
                </div>
                {groupItems.map((it, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 p-3" style={{ borderBottom:`1px solid ${C.border}` }}>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate" style={{ color:C.text }}>{isRtl ? it.name_ar : (it.name_en || it.name_ar)}</p>
                      <p className="text-xs" style={{ color:C.muted }}>
                        {Number(it.qty||1)>1 ? `${isRtl?'الكمية':'Qty'}: ${it.qty} · ` : ''}
                        {Number(it.discount_pct||0)>0 ? (isRtl?`خصم ${it.discount_pct}%`:`-${it.discount_pct}%`) : ''}
                      </p>
                    </div>
                    <span className="font-bold flex-shrink-0" style={{ color:C.gold }} dir="ltr">{serviceLineTotal(it).toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between px-3 py-1.5 text-xs font-bold" style={{ color:C.muted }}>
                  <span>{isRtl?'إجمالي الخدمة':'Service Total'}</span>
                  <span dir="ltr">{subtotal.toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
                </div>
              </div>
            );
          })}
          {generalItems.length > 0 && (
            <div>
              {serviceGroupsList.length > 0 && (
                <div className="px-3 py-2 font-black text-sm" style={{ background:'rgba(0,0,0,0.05)', color:C.muted }}>
                  {isRtl?'بنود عامة':'General Items'}
                </div>
              )}
              {generalItems.map((it, i) => (
                <div key={i} className="flex items-center justify-between gap-2 p-3" style={{ borderBottom:`1px solid ${C.border}` }}>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color:C.text }}>{isRtl ? it.name_ar : (it.name_en || it.name_ar)}</p>
                    <p className="text-xs" style={{ color:C.muted }}>
                      {Number(it.qty||1)>1 ? `${isRtl?'الكمية':'Qty'}: ${it.qty} · ` : ''}
                      {Number(it.discount_pct||0)>0 ? (isRtl?`خصم ${it.discount_pct}%`:`-${it.discount_pct}%`) : ''}
                    </p>
                  </div>
                  <span className="font-bold flex-shrink-0" style={{ color:C.gold }} dir="ltr">{serviceLineTotal(it).toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
                </div>
              ))}
            </div>
          )}
          <div className="flex items-center justify-between p-3" style={{ background:'rgba(0,0,0,0.08)' }}>
            <span className="font-black" style={{ color:C.text }}>{isRtl?'الإجمالي':'Total'}</span>
            <span className="font-black text-lg" style={{ color:C.gold }} dir="ltr">{serviceGrandTotal.toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
          </div>
        </div>
      )}

      {error && <p className="text-sm text-center" style={{ color:'#ef4444' }}>{error}</p>}

      <button onClick={handleApproveClick} disabled={approving}
        className="w-full py-3.5 rounded-xl text-base font-black flex items-center justify-center gap-2 disabled:opacity-40 transition-all active:scale-95"
        style={{ background:C.gold, color:C.btnTxt }}>
        {approving && <Loader2 size={16} className="animate-spin"/>}
        {isRtl ? 'موافقة والمتابعة' : 'Approve & Continue'}
      </button>
      <p className="text-xs text-center" style={{ color:C.muted }}>
        {isRtl ? 'ستحتاج إلى تسجيل الدخول أو إنشاء حساب جديد للمتابعة' : "You'll need to sign in or create an account to continue"}
      </p>

      {carConflict && <CarOwnedByOtherModal isRtl={isRtl} onClose={()=>setCarConflict(false)}/>}
      {zoomImage && (
        <div className="fixed inset-0 bg-black/95 z-[60] flex items-center justify-center p-4" onClick={()=>setZoomImage(null)}>
          <button onClick={()=>setZoomImage(null)} className="absolute top-4 text-white/80 p-2" style={{ [isRtl?'left':'right']:16 }}><X size={26}/></button>
          <img src={zoomImage} alt="" className="max-w-full max-h-full object-contain rounded-lg" onClick={e=>e.stopPropagation()}/>
        </div>
      )}
    </div>
  );
}

function openQuotationPDF(order, linked, profile, jobCard, carBrands = [], carCategories = []) {
  // billed_to: who the document was issued to, frozen when the car changed owner.
  profile = linked?.billed_to || profile;
  const isApproved = !!order.customer_approved;
  const approvalDate = order.approved_at
    ? new Date(order.approved_at).toLocaleString('ar-QA', { dateStyle:'long', timeStyle:'short' }) : '';
  const approvalDateEn = order.approved_at
    ? new Date(order.approved_at).toLocaleString('en-QA', { dateStyle:'long', timeStyle:'short' }) : '';
  const decided = isApproved || !!order.customer_rejected;
  const decisions = order.service_decisions || {};
  const groupKeyOf = it => it.service_name?.group_id || it.service_name?.ar || it.service_name?.en || null;
  const lineTotal = it => Number(it.sell_price||0) * Number(it.quantity||1) * (1 - Math.min(Number(it.discount_pct||0),100)/100);
  const car = linked?.cars || {};
  const carBrandRec = carBrands.find(b => b.name_ar === car.car_type || b.name_en === car.car_type);
  const carCatRec = carCategories.find(c => c.name_ar === car.car_category || c.name_en === car.car_category);
  const carLogoSrc = carBrandLogoUrl(carBrandRec?.name_en || car.car_type);
  const carTypeAr = carBrandRec?.name_ar || car.car_type || '';
  const carTypeEn = carBrandRec?.name_en || '';
  const carCatAr = carCatRec?.name_ar || car.car_category || '';
  const carCatEn = carCatRec?.name_en || '';
  const items = (order.order_items || []).filter(it => it.visible_to_customer !== false);
  const approvedItems = decided ? items.filter(it => { const k = groupKeyOf(it); return !k || decisions[k] !== 'rejected'; }) : items;
  const rejectedItems = decided ? items.filter(it => { const k = groupKeyOf(it); return k && decisions[k] === 'rejected'; }) : [];
  const partItems = approvedItems.filter(i => i.item_type === 'part');
  const laborItems = approvedItems.filter(i => i.item_type === 'labor');
  const totalParts = partItems.reduce((s,i)=>s+lineTotal(i),0);
  const totalLabor = laborItems.reduce((s,i)=>s+lineTotal(i),0);
  const pickupTowingAmount = (order.towing_required && order.pickup_method === 'flatbed') ? Number(order.flatbed_price || 0) : 0;
  const returnTowingAmount = (order.return_towing_required && order.return_pickup_method === 'flatbed') ? Number(order.return_flatbed_price || 0) : 0;
  const towingAmount = pickupTowingAmount + returnTowingAmount;
  const codeDiscount = Math.min(Number(order.code_discount_amount || 0), totalParts + totalLabor);
  const grandTotal = totalParts + totalLabor + towingAmount - codeDiscount;
  const totalDiscount = approvedItems.reduce((s,i) => s + Number(i.sell_price||0) * Number(i.quantity||1) * Math.min(Number(i.discount_pct||0),100)/100, 0);
  const totalPaid = (order.payments || []).reduce((s,p)=>s+Number(p.amount||0),0);
  const remainingDue = grandTotal - totalPaid;
  const rejectedNames = [];
  const seenRejectedKeys = new Set();
  rejectedItems.forEach(it => {
    const key = groupKeyOf(it);
    if (key && !seenRejectedKeys.has(key)) {
      seenRejectedKeys.add(key);
      rejectedNames.push({ ar: it.service_name?.ar || key, en: it.service_name?.en || it.service_name?.ar || key });
    }
  });
  // Group approved items under their service (name, note, its own items,
  // its own subtotal) instead of one flat items table — matches the real
  // job-card structure.
  const qGroups = [];
  const seenQGroupKeys = new Set();
  approvedItems.forEach(it => {
    const key = groupKeyOf(it);
    if (key && !seenQGroupKeys.has(key)) {
      seenQGroupKeys.add(key);
      qGroups.push({
        key, ar: it.service_name?.ar || key, en: it.service_name?.en || '',
        notes_ar: it.service_name?.notes_ar || it.service_name?.notes || '', notes_en: it.service_name?.notes_en || '',
      });
    }
  });
  const qGeneralItems = approvedItems.filter(it => !groupKeyOf(it));
  let qRowIdx = 0;
  const buildQItemRow = (item) => {
    qRowIdx++;
    const nameAr = escapeHtml(item.item_name?.ar || item.item_name?.en || '—');
    const nameEn = escapeHtml(item.item_name?.en || '');
    const discountPct = Number(item.discount_pct||0);
    return `<tr>
      <td style="color:#999;font-size:11px">${qRowIdx}</td>
      <td>
        <span class="badge ${item.item_type==='labor'?'badge-labor':'badge-part'}">${item.item_name?.insurance?'تأمين / Insurance':item.item_type==='labor'?'عمالة / Labor':'قطعة / Part'}</span><br>
        <span style="font-weight:600">${nameAr}</span>
        ${nameEn && nameEn !== nameAr ? `<span style="font-size:11px;color:#666;margin-right:5px">(${nameEn})</span>` : ''}
        ${item.part_number ? `<span style="font-size:10px;color:#aaa;display:block;font-family:monospace">${escapeHtml(item.part_number)}</span>` : ''}
      </td>
      <td style="text-align:center;font-weight:600">${item.quantity}</td>
      <td dir="ltr" style="font-size:12px;font-weight:600">${Number(item.sell_price).toFixed(3)}${discountPct>0?`<br><span style="color:#dc2626;font-size:10px">-${discountPct.toFixed(0)}%</span>`:''}</td>
      <td dir="ltr" style="font-weight:700;color:#8A1538">${lineTotal(item).toFixed(3)}</td>
    </tr>`;
  };
  const qGroupRowsHtml = qGroups.map(g => {
    const groupItems = approvedItems.filter(it => groupKeyOf(it) === g.key);
    const subtotal = groupItems.reduce((s,it)=>s+lineTotal(it),0);
    return `
      <tr><td colspan="5" style="background:#fdf3e7;padding:9px 10px;font-weight:800;color:#8A1538;font-size:12px">${escapeHtml(g.ar)}${g.en&&g.en!==g.ar?` / ${escapeHtml(g.en)}`:''}</td></tr>
      ${g.notes_ar ? `<tr><td colspan="5" style="padding:2px 10px 9px;font-size:10px;color:#92400e;font-style:italic;background:#fdf3e7">"${escapeHtml(g.notes_ar)}"${g.notes_en?` / "${escapeHtml(g.notes_en)}"`:''}</td></tr>` : ''}
      ${groupItems.map(buildQItemRow).join('')}
      <tr><td colspan="4" style="text-align:left;padding:6px 10px;font-weight:700;color:#475569;font-size:11px">إجمالي الخدمة / Service Total</td><td style="padding:6px 10px;font-weight:800;color:#8A1538;font-size:12px" dir="ltr">${subtotal.toFixed(3)} QAR</td></tr>
    `;
  }).join('');
  const qGeneralRowsHtml = qGeneralItems.length > 0 ? `
    ${qGroups.length>0 ? `<tr><td colspan="5" style="background:#f1f5f9;padding:9px 10px;font-weight:800;color:#475569;font-size:12px">بنود عامة / General Items</td></tr>` : ''}
    ${qGeneralItems.map(buildQItemRow).join('')}
  ` : '';
  const serviceLabel = (() => {
    if (!linked?.service_type) return '';
    try { return JSON.parse(linked.service_type).map(s => s.name || s).join(' · '); } catch { return linked.service_type; }
  })();

  const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<title>أمر الشغل – SNDK Job Card</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact}
  body{font-family:Arial,sans-serif;background:#fff;color:#1a1a1a;padding:24px;max-width:820px;margin:0 auto}
  .print-btn{position:fixed;top:14px;right:14px;background:#8A1538;color:#fff;border:none;padding:10px 22px;border-radius:8px;cursor:pointer;font-size:13px;font-weight:700;z-index:999;box-shadow:0 2px 8px rgba(0,0,0,0.2)}
  .close-btn{position:fixed;top:14px;left:14px;background:#fff;color:#8A1538;border:1.5px solid #8A1538;padding:10px 22px;border-radius:8px;cursor:pointer;font-size:13px;font-weight:700;z-index:999;box-shadow:0 2px 8px rgba(0,0,0,0.2)}
  @media print{.print-btn,.close-btn{display:none}body{padding:0}}
  .header{display:flex;justify-content:space-between;align-items:flex-start;padding:18px 0 14px;border-bottom:3px solid #8A1538;margin-bottom:18px}
  .brand-ar{font-size:30px;font-weight:900;color:#8A1538;line-height:1}
  .brand-en{font-size:13px;color:#D4AF37;font-weight:700;margin-top:3px}
  .brand-sub{font-size:11px;color:#999;margin-top:2px}
  .doc-info{text-align:left}
  .doc-title-ar{font-size:16px;font-weight:900;color:#8A1538}
  .doc-title-en{font-size:12px;font-weight:700;color:#666;margin-top:2px}
  .doc-num{font-size:13px;font-weight:700;color:#8A1538;margin-top:5px;font-family:monospace}
  .section{margin-bottom:14px}
  .section-title{font-size:10px;font-weight:700;color:#8A1538;letter-spacing:1px;text-transform:uppercase;padding:4px 0;border-bottom:1px solid #f5e6e6;margin-bottom:9px}
  .grid2{display:grid;grid-template-columns:1fr 1fr;gap:9px}
  .grid3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px}
  .field{background:#f8fafc;border-radius:7px;padding:8px 10px}
  .field-label{font-size:10px;color:#999;margin-bottom:2px}
  .field-value{font-size:13px;font-weight:600;color:#1a1a1a}
  .textarea-field{background:#f8fafc;border-radius:7px;padding:10px;min-height:50px;font-size:12px;color:#334155;white-space:pre-wrap;line-height:1.5}
  table{width:100%;border-collapse:collapse;font-size:12px}
  thead tr{background:#8A1538;color:#fff}
  thead th{padding:8px 10px;text-align:right;font-weight:700;font-size:11px}
  tbody tr:nth-child(even){background:#fdf8f5}
  tbody td{padding:7px 10px;border-bottom:1px solid #f5ece6;vertical-align:top}
  .badge{display:inline-block;font-size:10px;font-weight:700;padding:2px 6px;border-radius:8px;margin-bottom:2px}
  .badge-part{background:#dbeafe;color:#1d4ed8}
  .badge-labor{background:#f3e8ff;color:#7c3aed}
  .totals{margin-top:12px;background:#fdf8f5;border:1px solid #f5e6d3;border-radius:9px;padding:12px 15px}
  .totals-row{display:flex;justify-content:space-between;align-items:center;font-size:13px;padding:3px 0}
  .totals-grand{font-size:16px;font-weight:900;color:#8A1538;border-top:2px solid #8A1538;margin-top:7px;padding-top:8px}
  .approval-box{margin-top:20px;padding:20px;border:2px solid #16a34a;border-radius:11px;background:#f0fdf4;text-align:center}
  .approval-icon{font-size:36px;margin-bottom:8px}
  .approval-ar{font-size:16px;font-weight:900;color:#15803d;margin-bottom:4px}
  .approval-en{font-size:13px;font-weight:700;color:#15803d;margin-bottom:10px}
  .approval-date{font-size:11px;color:#555;border-top:1px dashed #86efac;padding-top:8px}
  .pending-box{margin-top:16px;padding:12px;border:2px dashed #f59e0b;border-radius:9px;background:#fffbeb;text-align:center;font-size:12px;color:#92400e}
  .disclaimer-box{margin-top:14px;padding:10px 14px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc;text-align:center;font-size:10.5px;color:#64748b;line-height:1.6}
  .footer{margin-top:24px;padding-top:10px;border-top:1px solid #eee;display:flex;justify-content:space-between;font-size:10px;color:#aaa}
</style>
</head>
<body>
<button class="close-btn" onclick="window.close()">✕ إغلاق / Close</button>
<button class="print-btn" onclick="window.print()">🖨️ طباعة / Save as PDF</button>

<div class="header">
  <div style="text-align:center">
    <img src="${window.location.origin}/logo-static.png" alt="SNDK" style="height:64px;display:block;margin:0 auto"/>
    <div class="brand-sub" style="margin-top:4px;line-height:1.5">
      <div>سندك — قطر</div>
      <div style="direction:ltr">SNDK — Qatar</div>
    </div>
  </div>
  <div class="doc-info">
    <div class="doc-title-ar">أمر الشغل / Job Card</div>
    <div class="doc-title-en">Work Order</div>
    ${jobCard?.job_number ? `<div class="doc-num">${jobCard.job_number}</div>` : ''}
    <div style="font-size:11px;color:#999;margin-top:3px">${linked?.appointment_date || '—'}</div>
  </div>
</div>

<div class="section">
  <div class="section-title">بيانات العميل / Customer Info</div>
  <div class="grid2">
    <div class="field"><div class="field-label">الاسم / Name</div><div class="field-value">${escapeHtml(profile?.full_name) || '—'}</div></div>
    <div class="field"><div class="field-label">الجوال / Phone</div><div class="field-value" dir="ltr">${profile?.phone_number ? '+974 ' + escapeHtml(profile.phone_number) : '—'}</div></div>
  </div>
</div>

<div class="section">
  <div class="section-title">بيانات السيارة / Car Info</div>
  <div class="grid2" style="margin-bottom:8px">
    <div class="field"><div class="field-label">السيارة / Car</div><div class="field-value"><img src="${escapeHtml(carLogoSrc)}" alt="" style="height:26px;vertical-align:middle;margin-inline-end:8px" onerror="this.style.display='none'"/>${escapeHtml([carTypeAr, carTypeEn && carTypeEn !== carTypeAr ? `/ ${carTypeEn}` : '', carCatAr, carCatEn && carCatEn !== carCatAr ? `/ ${carCatEn}` : '', car.production_year].filter(Boolean).join(' ')) || '—'}</div></div>
    <div class="field"><div class="field-label">اللوحة / Plate</div><div class="field-value" dir="ltr">${escapeHtml(car.plate_number) || '—'}</div></div>
  </div>
  ${car.chassis_number ? `<div class="field"><div class="field-label">رقم الشاصيه / VIN</div><div class="field-value" dir="ltr" style="font-family:monospace;letter-spacing:1px">${escapeHtml(car.chassis_number)}</div></div>` : ''}
  ${serviceLabel ? `<div class="field" style="margin-top:8px"><div class="field-label">الخدمة / Service</div><div class="field-value">${escapeHtml(serviceLabel)}</div></div>` : ''}
</div>

${(jobCard?.mileage_in || jobCard?.mileage_out) ? `
<div class="section">
  <div class="section-title">العداد / Mileage</div>
  <div class="grid2">
    <div class="field"><div class="field-label">عند الاستلام / In</div><div class="field-value">${jobCard.mileage_in || '—'} km</div></div>
    <div class="field"><div class="field-label">عند التسليم / Out</div><div class="field-value">${jobCard.mileage_out || '—'} km</div></div>
  </div>
</div>` : ''}

${jobCard?.customer_complaints ? `
<div class="section">
  <div class="section-title">ملاحظات العميل / Customer Complaints</div>
  <div class="textarea-field">${escapeHtml(jobCard.customer_complaints)}</div>
</div>` : ''}

${jobCard?.work_done ? `
<div class="section">
  <div class="section-title">الأعمال المنجزة / Work Done</div>
  <div class="textarea-field">${escapeHtml(jobCard.work_done)}</div>
</div>` : ''}

${jobCard?.general_notes?.ar ? `
<div class="section">
  <div class="section-title">ملاحظات عامة / General Notes</div>
  <div class="textarea-field">${escapeHtml(jobCard.general_notes.ar)}${jobCard.general_notes.en?`<br><span dir="ltr">${escapeHtml(jobCard.general_notes.en)}</span>`:''}</div>
</div>` : ''}

${(partItems.length > 0 || laborItems.length > 0 || towingAmount > 0) ? `
<div class="section">
  <div class="section-title">${decided ? 'عرض السعر المعتمد / Approved Quotation' : 'عرض السعر / Quotation'}</div>
  ${(partItems.length > 0 || laborItems.length > 0) ? `
  <table>
    <thead><tr>
      <th style="width:30px">#</th>
      <th>البند / Item</th>
      <th style="width:55px;text-align:center">الكمية / Qty</th>
      <th style="width:105px">السعر / Price</th>
      <th style="width:110px">الإجمالي / Total</th>
    </tr></thead>
    <tbody>
      ${qGroupRowsHtml}${qGeneralRowsHtml}
    </tbody>
  </table>` : ''}
  <div class="totals">
    ${totalParts > 0 ? `<div class="totals-row"><span>قطع الغيار / Parts</span><span dir="ltr">${totalParts.toFixed(3)} ر.ق</span></div>` : ''}
    ${totalLabor > 0 ? `<div class="totals-row"><span>مصنعيات / Labor</span><span dir="ltr">${totalLabor.toFixed(3)} ر.ق</span></div>` : ''}
    ${pickupTowingAmount > 0 ? `<div class="totals-row"><span>🚛 ساطحة الذهاب / Flatbed (Outbound)</span><span dir="ltr">${pickupTowingAmount.toFixed(3)} ر.ق</span></div>` : ''}
    ${returnTowingAmount > 0 ? `<div class="totals-row"><span>🚛 ساطحة العودة / Flatbed (Return)</span><span dir="ltr">${returnTowingAmount.toFixed(3)} ر.ق</span></div>` : ''}
    ${totalDiscount > 0 ? `<div class="totals-row" style="color:#dc2626"><span>إجمالي الخصم / Total Discount</span><span dir="ltr">-${totalDiscount.toFixed(3)} ر.ق</span></div>` : ''}
    ${codeDiscount > 0 ? `<div class="totals-row" style="color:#dc2626"><span>خصم كود الخصم / Discount Code</span><span dir="ltr">-${codeDiscount.toFixed(3)} ر.ق</span></div>` : ''}
    <div class="totals-row totals-grand"><span>الإجمالي / Total</span><span dir="ltr">${grandTotal.toFixed(3)} QAR</span></div>
  </div>
</div>` : ''}

${rejectedItems.length > 0 ? `
<div class="section">
  <div class="section-title" style="color:#dc2626;border-bottom-color:#fecaca">الخدمات المرفوضة / Rejected Services</div>
  <table>
    <thead><tr style="background:#dc2626">
      <th style="width:30px">#</th>
      <th>البند / Item</th>
      <th style="width:55px;text-align:center">الكمية / Qty</th>
      <th style="width:105px">السعر / Price</th>
      <th style="width:110px">الإجمالي / Total</th>
    </tr></thead>
    <tbody>
      ${rejectedItems.map((item, i) => {
        const nameAr = escapeHtml(item.item_name?.ar || item.item_name?.en || '—');
        const nameEn = escapeHtml(item.item_name?.en || '');
        return `<tr>
          <td style="color:#999;font-size:11px">${i+1}</td>
          <td>
            <span class="badge ${item.item_type==='labor'?'badge-labor':'badge-part'}">${item.item_name?.insurance?'تأمين / Insurance':item.item_type==='labor'?'عمالة / Labor':'قطعة / Part'}</span><br>
            <span style="font-weight:600;text-decoration:line-through;color:#94a3b8">${nameAr}</span>
            ${nameEn && nameEn !== nameAr ? `<span style="font-size:11px;color:#94a3b8;margin-right:5px;text-decoration:line-through">(${nameEn})</span>` : ''}
          </td>
          <td style="text-align:center;font-weight:600;color:#94a3b8">${item.quantity}</td>
          <td dir="ltr" style="font-size:12px;font-weight:600;color:#94a3b8">${Number(item.sell_price).toFixed(3)}</td>
          <td dir="ltr" style="font-weight:700;color:#94a3b8">${lineTotal(item).toFixed(3)}</td>
        </tr>`;
      }).join('')}
    </tbody>
  </table>
  <div style="margin-top:10px;padding:12px 14px;background:#fef2f2;border:1.5px solid #fecaca;border-radius:8px;font-size:11px;color:#991b1b;font-weight:700;line-height:1.7">
    ${rejectedNames.map(n=>`⚠️ تم رفض خدمة "${escapeHtml(n.ar)}" من قبل العميل، ويتحمل العميل كامل المسؤولية عن ذلك<br><span style="font-weight:600;color:#b91c1c">Service "${escapeHtml(n.en)}" was rejected by the customer — the customer bears full responsibility</span>`).join('<hr style="border:none;border-top:1px dashed #fecaca;margin:8px 0">')}
  </div>
</div>` : ''}

${grandTotal > 0 ? `
<div class="section">
  <div class="section-title">الدفع / Payment</div>
  <div class="totals">
    <div class="totals-row"><span>إجمالي المطلوب / Total Due</span><span dir="ltr">${grandTotal.toFixed(3)} QAR</span></div>
    <div class="totals-row"><span style="color:#16a34a">المدفوع / Paid</span><span dir="ltr" style="color:#16a34a;font-weight:700">${totalPaid.toFixed(3)} QAR</span></div>
    <div class="totals-row totals-grand" style="color:${remainingDue>0.001?'#dc2626':'#16a34a'}"><span>المتبقي / Remaining</span><span dir="ltr">${remainingDue.toFixed(3)} QAR</span></div>
  </div>
</div>` : ''}

${isApproved ? `
<div class="approval-box">
  <div class="approval-icon">✅</div>
  <div class="approval-ar">تمت موافقة العميل عن طريق التطبيق الإلكتروني</div>
  <div class="approval-en">Customer Approved via the Electronic Application</div>
  <div class="approval-date">
    وقت الموافقة / Approval Time:<br>
    <strong>${approvalDate}</strong><br><strong>${approvalDateEn}</strong>
  </div>
  ${order.signature_data ? `
  <div style="margin-top:14px;padding-top:12px;border-top:1px dashed #86efac">
    <p style="font-size:11px;color:#555;margin-bottom:6px">توقيع العميل / Customer Signature:</p>
    <img src="${order.signature_data}" style="max-width:220px;height:auto;border:1px solid #d1fae5;border-radius:8px;background:#fff;padding:4px;display:block;margin:0 auto"/>
  </div>` : ''}
  ${order.signed_by ? `
  <div style="margin-top:12px;padding-top:10px;border-top:1px dashed #86efac;text-align:center">
    <p style="font-size:11px;color:#555;margin-bottom:4px">توقيع العميل / Customer Signature:</p>
    <p style="font-size:22px;font-family:Georgia,serif;font-style:italic;color:#15803d">${escapeHtml(order.signed_by)}</p>
  </div>` : ''}
  ${order.wants_old_parts !== null && order.wants_old_parts !== undefined ? `
  <div style="margin-top:12px;padding-top:10px;border-top:1px dashed #86efac;text-align:center">
    <p style="font-size:12px;font-weight:700;color:#1e293b">${order.wants_old_parts
      ? 'العميل يريد قطع الغيار القديمة / Customer wants the old spare parts'
      : 'العميل لا يريد قطع الغيار القديمة / Customer does not want the old spare parts'}</p>
  </div>` : ''}
</div>` : `
<div class="pending-box">⏳ بانتظار موافقة العميل / Pending Customer Approval</div>`}

<div class="disclaimer-box">
  فريقنا والورشة غير مسؤولين عن أي متعلقات شخصية تُترك داخل السيارة.<br>
  Our team and the workshop are not responsible for any personal belongings left inside the car.
</div>

<div class="footer">
  <span>سندك — قطر / SNDK — Qatar</span>
  <span>${new Date().toLocaleDateString('ar-QA')}</span>
</div>
</body></html>`;

  const w = window.open('', '_blank');
  if (w) { w.document.write(html); w.document.close(); }
}

// Printable price-quote PDF for a standalone spare-parts request
// (part_orders/part_order_items) — same window.open+print pattern and CSS
// language as openQuotationPDF above, just a flat parts table instead of a
// service-grouped one (parts requests have no labor/towing/service
// grouping at all). Used by both the customer (web) and staff (sndk-admin,
// which has its own identical copy — this codebase duplicates print/PDF
// builders between the two apps the same way printJobCard/printInvoice/
// printTaxInvoice already are, rather than sharing a module).
function openPartsQuotePDF(partOrder, profile, carBrands = [], carCategories = []) {
  profile = partOrder?.billed_to || profile;
  // Parts staff marked unavailable carry no price — kept out of the priced
  // table and listed on their own with the reason.
  const unavailableItems = sortPartItems(partOrder.part_order_items, 'ar').filter(it => it.is_unavailable);
  const allItems = sortPartItems(partOrder.part_order_items, 'ar').filter(it => !it.is_unavailable);
  const decisions = partOrder.item_decisions || {};
  const isApproved = !!partOrder.customer_approved_at;
  // Once signed, the quote only lists what the customer actually approved —
  // the rest show separately as rejected, not in the priced table at all.
  const items = isApproved ? allItems.filter(it => decisions[it.id] === 'approved') : allItems;
  const rejectedItems = isApproved ? allItems.filter(it => decisions[it.id] === 'rejected') : [];
  const car = partOrder.car_snapshot || {};
  const carBrandRec = carBrands.find(b => b.name_ar === car.car_type || b.name_en === car.car_type);
  const carCatRec = carCategories.find(c => c.name_ar === car.car_category || c.name_en === car.car_category);
  const carTypeAr = carBrandRec?.name_ar || car.car_type || '';
  const carTypeEn = carBrandRec?.name_en || '';
  const carCatAr = carCatRec?.name_ar || car.car_category || '';
  const carCatEn = carCatRec?.name_en || '';
  const lineTotal = it => Number(it.quoted_sell_price||0) * Number(it.quantity||1);
  const grandTotal = items.reduce((s,it)=>s+lineTotal(it),0);
  const totalPaid = (partOrder.part_order_payments || []).reduce((s,p)=>s+Number(p.amount||0),0);
  const remainingDue = grandTotal - totalPaid;
  const approvalDate = partOrder.customer_approved_at
    ? new Date(partOrder.customer_approved_at).toLocaleString('ar-QA', { dateStyle:'long', timeStyle:'short' }) : '';
  const approvalDateEn = partOrder.customer_approved_at
    ? new Date(partOrder.customer_approved_at).toLocaleString('en-QA', { dateStyle:'long', timeStyle:'short' }) : '';
  const rejectedNamesHtml = rejectedItems.map(it =>
    `<li>${escapeHtml(it.part_snapshot?.name?.ar || it.part_snapshot?.name?.en || '—')}</li>`
  ).join('');

  const rowsHtml = items.map((item, idx) => {
    const nameAr = item.part_snapshot?.name?.ar || '—';
    const nameEn = item.part_snapshot?.name?.en || '';
    return `<tr>
      <td style="color:#999;font-size:11px">${idx+1}</td>
      <td>
        <span style="font-weight:600">${escapeHtml(nameAr)}</span>
        ${nameEn && nameEn !== nameAr ? `<span style="font-size:11px;color:#666;margin-right:5px">(${escapeHtml(nameEn)})</span>` : ''}
        ${item.part_number ? `<span style="font-size:10px;color:#aaa;display:block;font-family:monospace">${escapeHtml(item.part_number)}</span>` : ''}
      </td>
      <td style="text-align:center;font-weight:600">${item.quantity||1}</td>
      <td dir="ltr" style="font-size:12px;font-weight:600">${Number(item.quoted_sell_price||0).toFixed(3)}</td>
      <td dir="ltr" style="font-weight:700;color:#8A1538">${lineTotal(item).toFixed(3)}</td>
    </tr>`;
  }).join('');

  const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<title>عرض سعر قطع الغيار – SNDK Spare-Parts Quote</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact}
  body{font-family:Arial,sans-serif;background:#fff;color:#1a1a1a;padding:24px;max-width:820px;margin:0 auto}
  .print-btn{position:fixed;top:14px;right:14px;background:#8A1538;color:#fff;border:none;padding:10px 22px;border-radius:8px;cursor:pointer;font-size:13px;font-weight:700;z-index:999;box-shadow:0 2px 8px rgba(0,0,0,0.2)}
  .close-btn{position:fixed;top:14px;left:14px;background:#fff;color:#8A1538;border:1.5px solid #8A1538;padding:10px 22px;border-radius:8px;cursor:pointer;font-size:13px;font-weight:700;z-index:999;box-shadow:0 2px 8px rgba(0,0,0,0.2)}
  @media print{.print-btn,.close-btn{display:none}body{padding:0}}
  .header{display:flex;justify-content:space-between;align-items:flex-start;padding:18px 0 14px;border-bottom:3px solid #8A1538;margin-bottom:18px}
  .brand-sub{font-size:11px;color:#999;margin-top:2px}
  .doc-info{text-align:left}
  .doc-title-ar{font-size:16px;font-weight:900;color:#8A1538}
  .doc-title-en{font-size:12px;font-weight:700;color:#666;margin-top:2px}
  .doc-num{font-size:13px;font-weight:700;color:#8A1538;margin-top:5px;font-family:monospace}
  .section{margin-bottom:14px}
  .section-title{font-size:10px;font-weight:700;color:#8A1538;letter-spacing:1px;text-transform:uppercase;padding:4px 0;border-bottom:1px solid #f5e6e6;margin-bottom:9px}
  .grid2{display:grid;grid-template-columns:1fr 1fr;gap:9px}
  .field{background:#f8fafc;border-radius:7px;padding:8px 10px}
  .field-label{font-size:10px;color:#999;margin-bottom:2px}
  .field-value{font-size:13px;font-weight:600;color:#1a1a1a}
  table{width:100%;border-collapse:collapse;font-size:12px}
  thead tr{background:#8A1538;color:#fff}
  thead th{padding:8px 10px;text-align:right;font-weight:700;font-size:11px}
  tbody tr:nth-child(even){background:#fdf8f5}
  tbody td{padding:7px 10px;border-bottom:1px solid #f5ece6;vertical-align:top}
  .totals{margin-top:12px;background:#fdf8f5;border:1px solid #f5e6d3;border-radius:9px;padding:12px 15px}
  .totals-row{display:flex;justify-content:space-between;align-items:center;font-size:13px;padding:3px 0}
  .totals-grand{font-size:16px;font-weight:900;color:#8A1538;border-top:2px solid #8A1538;margin-top:7px;padding-top:8px}
  .approval-box{margin-top:20px;padding:20px;border:2px solid #16a34a;border-radius:11px;background:#f0fdf4;text-align:center}
  .approval-icon{font-size:36px;margin-bottom:8px}
  .approval-ar{font-size:16px;font-weight:900;color:#15803d;margin-bottom:4px}
  .approval-en{font-size:13px;font-weight:700;color:#15803d;margin-bottom:10px}
  .approval-date{font-size:11px;color:#555;border-top:1px dashed #86efac;padding-top:8px}
  .pending-box{margin-top:16px;padding:12px;border:2px dashed #f59e0b;border-radius:9px;background:#fffbeb;text-align:center;font-size:12px;color:#92400e}
  .rejected-box{margin-top:12px;padding:12px 14px;border:1.5px solid #fecaca;border-radius:9px;background:#fef2f2}
  .rejected-box p{font-size:11px;font-weight:700;color:#991b1b;margin-bottom:5px}
  .rejected-box ul{margin:0;padding-inline-start:18px;font-size:12px;color:#991b1b}
  .footer{margin-top:24px;padding-top:10px;border-top:1px solid #eee;display:flex;justify-content:space-between;font-size:10px;color:#aaa}
</style>
</head>
<body>
<button class="close-btn" onclick="window.close()">✕ إغلاق / Close</button>
<button class="print-btn" onclick="window.print()">🖨️ طباعة / Save as PDF</button>

<div class="header">
  <div style="text-align:center">
    <img src="${window.location.origin}/logo-static.png" alt="SNDK" style="height:64px;display:block;margin:0 auto"/>
    <div class="brand-sub" style="margin-top:4px;line-height:1.5">
      <div>سندك — قطر</div>
      <div style="direction:ltr">SNDK — Qatar</div>
    </div>
  </div>
  <div class="doc-info">
    <div class="doc-title-ar">عرض سعر قطع الغيار / Spare-Parts Quote</div>
    <div class="doc-title-en">Price Quote</div>
    <div class="doc-num">${escapeHtml(partOrder.request_number)}</div>
    <div style="font-size:11px;color:#999;margin-top:3px">${new Date(partOrder.created_at || Date.now()).toLocaleDateString('ar-QA')}</div>
  </div>
</div>

${rejectedItems.length > 0 ? `
<div class="rejected-box">
  <p>القطع المرفوضة / Rejected Items</p>
  <ul>${rejectedNamesHtml}</ul>
</div>` : ''}

${unavailableItems.length > 0 ? `
<div class="rejected-box" style="background:#f8fafc;border-color:#cbd5e1;color:#475569">
  <p>قطع غير متاحة حاليًا / Currently Unavailable</p>
  <ul>${unavailableItems.map(it => `<li>${escapeHtml(it.part_snapshot?.name?.ar || it.part_snapshot?.name?.en || '—')}${it.unavailable_reason?.ar ? ` — ${escapeHtml(it.unavailable_reason.ar)}` : ''}${it.unavailable_reason?.en ? ` / ${escapeHtml(it.unavailable_reason.en)}` : ''}</li>`).join('')}</ul>
</div>` : ''}

<div class="section">
  <div class="section-title">بيانات العميل / Customer Info</div>
  <div class="grid2">
    <div class="field"><div class="field-label">الاسم / Name</div><div class="field-value">${escapeHtml(profile?.full_name) || '—'}</div></div>
    <div class="field"><div class="field-label">الجوال / Phone</div><div class="field-value" dir="ltr">${profile?.phone_number ? '+974 ' + escapeHtml(profile.phone_number) : '—'}</div></div>
  </div>
</div>

<div class="section">
  <div class="section-title">بيانات السيارة / Car Info</div>
  <div class="grid2">
    <div class="field"><div class="field-label">السيارة / Car</div><div class="field-value">${escapeHtml([carTypeAr, carTypeEn && carTypeEn !== carTypeAr ? `/ ${carTypeEn}` : '', carCatAr, carCatEn && carCatEn !== carCatAr ? `/ ${carCatEn}` : '', car.production_year].filter(Boolean).join(' ')) || '—'}</div></div>
    <div class="field"><div class="field-label">اللوحة / Plate</div><div class="field-value" dir="ltr">${escapeHtml(car.plate_number) || '—'}</div></div>
  </div>
</div>

<div class="section">
  <div class="section-title">القطع / Parts</div>
  <table>
    <thead><tr><th>#</th><th>القطعة / Part</th><th style="text-align:center">الكمية / Qty</th><th>سعر الوحدة / Unit</th><th>الإجمالي / Total</th></tr></thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <div class="totals">
    ${totalPaid > 0 ? `
    <div class="totals-row"><span>الإجمالي / Total</span><span dir="ltr">${grandTotal.toFixed(3)} QAR</span></div>
    <div class="totals-row"><span>المدفوع / Paid</span><span dir="ltr">${totalPaid.toFixed(3)} QAR</span></div>
    <div class="totals-row totals-grand"><span>المتبقي / Remaining</span><span dir="ltr">${remainingDue.toFixed(3)} QAR</span></div>
    ` : `<div class="totals-row totals-grand"><span>الإجمالي / Total</span><span dir="ltr">${grandTotal.toFixed(3)} QAR</span></div>`}
  </div>
  <div style="margin-top:10px;padding:9px 12px;border:1px solid #86efac;background:#ecfdf3;border-radius:8px;color:#166534;font-size:12px;font-weight:700;line-height:1.6">
    ✓ ${escapeHtml(pickAppContent(appContentCache, 'parts_price_note').ar || '')}<br/>
    <span dir="ltr" style="display:block;text-align:left">✓ ${escapeHtml(pickAppContent(appContentCache, 'parts_price_note').en || '')}</span>
  </div>
</div>

${isApproved ? `
<div class="approval-box">
  <div class="approval-icon">✅</div>
  <div class="approval-ar">تمت موافقة العميل</div>
  <div class="approval-en">Customer Approved</div>
  <div class="approval-date">
    وقت الموافقة / Approval Time:<br>
    <strong>${approvalDate}</strong><br><strong>${approvalDateEn}</strong>
  </div>
  ${partOrder.approval_signature_data ? `
  <div style="margin-top:14px;padding-top:12px;border-top:1px dashed #86efac">
    <p style="font-size:11px;color:#555;margin-bottom:6px">توقيع العميل / Customer Signature:</p>
    <img src="${partOrder.approval_signature_data}" style="max-width:220px;height:auto;border:1px solid #d1fae5;border-radius:8px;background:#fff;padding:4px;display:block;margin:0 auto"/>
  </div>` : ''}
  ${partOrder.approval_signed_by ? `
  <div style="margin-top:12px;padding-top:10px;border-top:1px dashed #86efac;text-align:center">
    <p style="font-size:22px;font-family:Georgia,serif;font-style:italic;color:#15803d">${escapeHtml(partOrder.approval_signed_by)}</p>
  </div>` : ''}
</div>` : `
<div class="pending-box">⏳ بانتظار موافقة العميل / Pending Customer Approval</div>`}

<div class="footer">
  <span>سندك — قطر / SNDK — Qatar</span>
  <span>${new Date().toLocaleDateString('ar-QA')}</span>
</div>
</body></html>`;

  const w = window.open('', '_blank');
  if (w) { w.document.write(html); w.document.close(); }
}

// Mirrors sndk-admin's printTaxInvoice exactly, so the invoice the customer sees
// is the same document staff see — same layout, colors, grouping and stamp.
function printCustomerInvoice(jobCard, appt, order, profile, brandsData = [], catsData = []) {
  profile = appt?.billed_to || profile;
  const car     = appt?.cars || {};
  const allItems = (order?.order_items || []).filter(it => it.visible_to_customer !== false);
  const decided  = !!order?.customer_approved || !!order?.customer_rejected;
  const decisions = order?.service_decisions || {};
  const groupKeyOf = it => it.service_name?.group_id || it.service_name?.ar || it.service_name?.en || null;
  const items    = decided ? allItems.filter(it => { const k = groupKeyOf(it); return !k || decisions[k] !== 'rejected'; }) : allItems;
  const rejectedItems = decided ? allItems.filter(it => { const k = groupKeyOf(it); return k && decisions[k] === 'rejected'; }) : [];
  const rejectedNames = [];
  const seenRejectedKeys = new Set();
  rejectedItems.forEach(it => {
    const key = groupKeyOf(it);
    if (key && !seenRejectedKeys.has(key)) {
      seenRejectedKeys.add(key);
      rejectedNames.push({ ar: it.service_name?.ar || key, en: it.service_name?.en || it.service_name?.ar || key });
    }
  });

  // Bilingual car type & category
  const brandRec  = brandsData.find(b => b.name_ar === car.car_type || b.name_en === car.car_type);
  const catRec    = catsData.find(c => c.name_ar === car.car_category || c.name_en === car.car_category);
  const carTypeAr = brandRec?.name_ar || car.car_type || '';
  const carTypeEn = brandRec?.name_en || '';
  const carCatAr  = catRec?.name_ar  || car.car_category || '';
  const carCatEn  = catRec?.name_en  || '';
  const invoiceNum  = `INV-${jobCard.job_number || jobCard.id?.slice(0,8).toUpperCase()}`;
  const closedDate  = jobCard.closed_at ? new Date(jobCard.closed_at) : new Date();
  const dateAr = closedDate.toLocaleDateString('ar-QA', { year:'numeric', month:'long', day:'numeric' });
  const dateEn = closedDate.toLocaleDateString('en-QA', { year:'numeric', month:'long', day:'numeric' });
  // Parts/labor are stored net of every discount; the customer's discount
  // code gets its own visible line, so show parts/labor before it.
  const codeDiscount = Number(order?.code_discount_amount || 0);
  const netItems = Number(order?.total_parts_price || 0) + Number(order?.total_labor_price || 0);
  const codeK = netItems > 0 ? (netItems + codeDiscount) / netItems : 1;
  const totalParts = Number(order?.total_parts_price || 0) * codeK;
  const totalLabor = Number(order?.total_labor_price || 0) * codeK;
  const pickupTowingAmount = (order?.towing_required && order?.pickup_method === 'flatbed') ? Number(order?.flatbed_price || 0) : 0;
  const returnTowingAmount = (order?.return_towing_required && order?.return_pickup_method === 'flatbed') ? Number(order?.return_flatbed_price || 0) : 0;
  const towingAmount = pickupTowingAmount + returnTowingAmount;
  const grandTotal = totalParts + totalLabor + towingAmount - codeDiscount;
  const totalDiscount = items.reduce((s,i) => s + Number(i.sell_price||0) * Number(i.quantity||1) * Math.min(Number(i.discount_pct||0),100)/100, 0);

  const invLineTotal = item => {
    const unitPrice = Number(item.sell_price||0);
    const qty = Number(item.quantity||1);
    const discountPct = Number(item.discount_pct||0);
    return unitPrice * qty * (1 - Math.min(discountPct,100)/100);
  };
  let invRowIdx = 0;
  const buildItemRow = (item) => {
    invRowIdx++;
    const nameAr   = escapeHtml(item.item_name?.ar || '—');
    const nameEn   = escapeHtml(item.item_name?.en || '');
    const isPart   = item.item_type === 'part';
    const unitPrice   = Number(item.sell_price||0);
    const qty         = Number(item.quantity||1);
    const discountPct = Number(item.discount_pct||0);
    return `<tr>
      <td style="padding:10px 14px;color:#94a3b8;font-size:11px">${invRowIdx}</td>
      <td style="padding:10px 14px">
        <span style="font-weight:700;color:#1e293b">${nameAr}</span>
        ${nameEn ? `<br><span style="font-size:11px;color:#64748b" dir="ltr">${nameEn}</span>` : ''}
      </td>
      <td style="padding:10px 14px;text-align:center">
        <span style="display:inline-flex;flex-direction:column;align-items:center;gap:1px">
          <span style="padding:1px 7px;border-radius:999px;font-size:9px;font-weight:700;background:${isPart?'#dbeafe':'#dcfce7'};color:${isPart?'#1d4ed8':'#166534'}">${isPart?'قطعة':(item.item_name?.insurance?'تأمين':'عمالة')}</span>
          <span style="font-size:9px;color:#94a3b8">${isPart?'Part':(item.item_name?.insurance?'Insurance':'Labor')}</span>
        </span>
      </td>
      <td style="padding:10px 14px;text-align:center;font-weight:600">${qty}</td>
      <td style="padding:10px 14px;text-align:left;font-size:12px" dir="ltr">${unitPrice.toFixed(3)} QAR${discountPct>0?`<br><span style="color:#dc2626;font-size:10px">-${discountPct.toFixed(0)}%</span>`:''}</td>
      <td style="padding:10px 14px;text-align:left;font-weight:700;color:#8A1538" dir="ltr">${invLineTotal(item).toFixed(3)} QAR</td>
    </tr>`;
  };

  // Group parts/labor under the service they belong to, with a subtotal per service —
  // items with no service_name (general/manual items) are listed under their own bucket.
  const invServiceGroups = [];
  const invSeenGroupKeys = new Set();
  items.forEach(it => {
    const key = groupKeyOf(it);
    if (key && !invSeenGroupKeys.has(key)) {
      invSeenGroupKeys.add(key);
      invServiceGroups.push({ key, ar: it.service_name?.ar || key, en: it.service_name?.en || '' });
    }
  });
  const invGeneralItems = items.filter(it => !groupKeyOf(it));

  const groupRowsHtml = invServiceGroups.map(g => {
    const groupItems = items.filter(it => groupKeyOf(it) === g.key);
    const subtotal = groupItems.reduce((s,it)=>s+invLineTotal(it),0);
    return `
      <tr><td colspan="6" style="background:#fdf3e7;padding:9px 14px;font-weight:800;color:#8A1538;font-size:12px">${escapeHtml(g.ar)}${g.en&&g.en!==g.ar?` / ${escapeHtml(g.en)}`:''}</td></tr>
      ${groupItems.map(buildItemRow).join('')}
      <tr><td colspan="5" style="text-align:left;padding:6px 14px;font-weight:700;color:#475569;font-size:11px">إجمالي الخدمة / Service Total</td><td style="padding:6px 14px;font-weight:800;color:#8A1538;font-size:12px" dir="ltr">${subtotal.toFixed(3)} QAR</td></tr>
    `;
  }).join('');
  const generalRowsHtml = invGeneralItems.length > 0 ? `
    ${invServiceGroups.length>0 ? `<tr><td colspan="6" style="background:#f1f5f9;padding:9px 14px;font-weight:800;color:#475569;font-size:12px">بنود عامة / General Items</td></tr>` : ''}
    ${invGeneralItems.map(buildItemRow).join('')}
  ` : '';
  const rows = groupRowsHtml + generalRowsHtml;

  const html = `<!DOCTYPE html><html dir="rtl"><head><meta charset="UTF-8">
  <title>${invoiceNum}</title>
  <style>
    @page{size:A4;margin:8mm}
    *{box-sizing:border-box;margin:0;padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact}
    body{font-family:'Segoe UI',Tahoma,Arial,sans-serif;background:#f0f2f5;padding:28px;color:#1e293b;font-size:13px}
    .page{background:#fff;max-width:800px;margin:0 auto;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.1)}
    /* Header */
    .header{background:linear-gradient(135deg,#8A1538 0%,#3D0818 100%);padding:18px 30px;display:flex;justify-content:space-between;align-items:flex-start}
    .brand h1{font-size:28px;font-weight:900;color:#fff}
    .brand .tagline{font-size:11px;color:rgba(255,255,255,.6);margin-top:3px}
    .inv-meta{text-align:left}
    .inv-type-ar{font-size:13px;font-weight:700;color:rgba(255,255,255,.7);margin-bottom:2px}
    .inv-type-en{font-size:13px;font-weight:700;color:rgba(255,255,255,.45);letter-spacing:.3px;margin-bottom:8px}
    .inv-badge{display:inline-block;background:rgba(212,175,55,.2);border:1.5px solid rgba(212,175,55,.5);color:#D4AF37;font-size:14px;font-weight:900;padding:6px 18px;border-radius:999px;letter-spacing:.5px;font-family:monospace}
    .inv-date{font-size:11px;color:rgba(255,255,255,.5);margin-top:6px;direction:rtl}
    /* Info grid */
    .info-section{padding:14px 30px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;background:#fafbfc;border-bottom:1px solid #e2e8f0}
    .info-box{background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:12px 14px}
    .info-box .lbl-ar{font-size:10px;font-weight:700;color:#8A1538;margin-bottom:1px}
    .info-box .lbl-en{font-size:10px;font-weight:700;color:#94a3b8;letter-spacing:.3px;margin-bottom:7px}
    .info-box .val{font-size:13px;font-weight:700;color:#1e293b;line-height:1.5}
    .info-box .sub{font-size:11px;color:#64748b;margin-top:3px}
    .info-box .sub .label-ar{color:#475569}
    .info-box .sub .label-en{color:#94a3b8;font-size:11px}
    .name-label{font-size:10px;font-weight:600;color:#94a3b8;margin-bottom:3px}
    /* Table */
    .tbl-wrap{padding:14px 30px}
    .tbl-header{display:flex;align-items:baseline;gap:6px;margin-bottom:10px}
    .tbl-title-ar{font-size:12px;font-weight:700;color:#8A1538}
    .tbl-title-en{font-size:12px;font-weight:600;color:#94a3b8}
    table{width:100%;border-collapse:collapse;direction:rtl}
    thead tr{background:#8A1538}
    th{padding:10px 14px;font-size:10px;font-weight:700;color:rgba(255,255,255,.85);text-align:inherit;letter-spacing:.3px}
    th .th-ar{display:block}
    th .th-en{display:block;font-size:10px;color:rgba(255,255,255,.6);font-weight:600;margin-top:1px}
    tbody tr:nth-child(even){background:#fafbfc}
    tbody tr{border-bottom:1px solid #f1f5f9}
    /* Totals */
    .totals{margin:0 30px 14px;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden}
    .tot-row{display:flex;justify-content:space-between;align-items:center;padding:10px 16px;border-bottom:1px solid #f1f5f9}
    .tot-row:last-child{border-bottom:none}
    .tot-lbl .ar{font-size:12px;color:#475569;font-weight:600}
    .tot-lbl .en{font-size:12px;color:#94a3b8;font-weight:500}
    .tot-amt{font-size:13px;font-weight:700;color:#1e293b;font-family:monospace;direction:ltr}
    .grand-row{background:linear-gradient(135deg,#8A1538,#3D0818);padding:16px 20px;display:flex;justify-content:space-between;align-items:center}
    .grand-lbl .ar{font-size:14px;font-weight:700;color:#fff}
    .grand-lbl .en{font-size:14px;font-weight:600;color:rgba(255,255,255,.65);margin-top:2px}
    .grand-amt{font-size:24px;font-weight:900;color:#D4AF37;font-family:monospace;direction:ltr}
    /* Footer */
    .footer{padding:10px 30px;text-align:center;background:#fafbfc;border-top:1px solid #e2e8f0}
    .footer .f-ar{font-size:12px;color:#475569;font-weight:600;margin-bottom:3px}
    .footer .f-en{font-size:12px;color:#94a3b8;font-weight:500}
    @media print{body{background:#fff;padding:0}.page{box-shadow:none;border-radius:0;max-width:100%}}
    .action-bar{position:fixed;top:14px;left:14px;right:14px;display:flex;justify-content:space-between;z-index:999}
    .action-btn{border:none;padding:10px 22px;border-radius:8px;cursor:pointer;font-size:13px;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,0.2)}
    .print-btn{background:#8A1538;color:#fff}
    .close-btn{background:#fff;color:#8A1538;border:1.5px solid #8A1538}
    @media print{.action-bar{display:none}}
  </style></head><body>
  <div class="action-bar">
    <button class="action-btn close-btn" onclick="window.close()">✕ إغلاق / Close</button>
    <button class="action-btn print-btn" onclick="window.print()">🖨️ طباعة / Save as PDF</button>
  </div>
  <div class="page">

    <!-- HEADER -->
    <div class="header">
      <div class="brand" style="text-align:center">
        <div style="background:#fff;border-radius:8px;padding:6px 14px;display:inline-block"><img src="${window.location.origin}/logo-static.png" alt="SNDK" style="height:68px;display:block;margin:0 auto"/></div>
        <div class="tagline" style="margin-top:6px;line-height:1.5">
          <div>منصتك لخدمات السيارات</div>
          <div style="direction:ltr">Your Platform for Car Services</div>
        </div>
      </div>
      <div class="inv-meta">
        <div class="inv-type-ar">فاتورة ضريبية</div>
        <div class="inv-type-en">Tax Invoice</div>
        <div class="inv-badge">${invoiceNum}</div>
        <div class="inv-date">${dateAr} · ${dateEn}</div>
      </div>
    </div>

    <!-- INFO BOXES -->
    <div class="info-section">
      <div class="info-box">
        <div class="lbl-ar">بيانات العميل</div>
        <div class="lbl-en">Customer Info</div>
        <div class="name-label">الاسم / Name</div>
        <div class="val">${escapeHtml(profile?.full_name)||'—'}</div>
        ${profile?.phone_number?`<div class="sub"><span class="label-ar">الهاتف</span> <span class="label-en">Phone</span>: <span dir="ltr">+974 ${escapeHtml(profile.phone_number)}</span></div>`:''}
      </div>
      <div class="info-box">
        <div class="lbl-ar">بيانات السيارة</div>
        <div class="lbl-en">Vehicle Info</div>
        <div class="sub" style="margin-bottom:4px"><span class="label-ar">النوع</span> <span class="label-en">Type</span>:</div>
        <div class="val"><img src="${escapeHtml(carBrandLogoUrl(carTypeEn||carTypeAr))}" alt="" style="height:26px;vertical-align:middle;margin-inline-end:8px" onerror="this.style.display='none'"/>${escapeHtml(carTypeAr)}${carTypeEn&&carTypeEn!==carTypeAr?` <span style="color:#64748b;font-weight:500">/ ${escapeHtml(carTypeEn)}</span>`:''}</div>
        ${carCatAr?`<div class="sub"><span class="label-ar">الفئة</span> <span class="label-en">Category</span>: <strong>${escapeHtml(carCatAr)}${carCatEn&&carCatEn!==carCatAr?` / ${escapeHtml(carCatEn)}`:''}</strong></div>`:''}
        ${car.production_year?`<div class="sub"><span class="label-ar">موديل</span> <span class="label-en">Model Year</span>: <strong>${escapeHtml(car.production_year)}</strong></div>`:''}
        ${car.plate_number?`<div class="sub"><span class="label-ar">رقم اللوحة</span> <span class="label-en">Plate Number</span>: <strong>${escapeHtml(car.plate_number)}</strong></div>`:''}
        ${car.chassis_number?`<div class="sub" style="font-family:monospace;font-size:10px"><span class="label-ar">رقم الشاصية</span> <span class="label-en">VIN</span>: ${escapeHtml(car.chassis_number)}</div>`:''}
      </div>
      <div class="info-box">
        <div class="lbl-ar">أمر الشغل</div>
        <div class="lbl-en">Job Card</div>
        <div class="val" style="font-family:monospace">${jobCard.job_number||'—'}</div>
        <div class="sub">
          <span class="label-ar">تاريخ الإغلاق</span> <span class="label-en">Closed</span>:<br>
          <span style="font-size:10px">${dateAr}</span><br>
          <span style="font-size:10px;direction:ltr;display:block">${dateEn}</span>
        </div>
      </div>
    </div>

    <!-- ITEMS TABLE -->
    <div class="tbl-wrap">
      <div class="tbl-header">
        <span class="tbl-title-ar">تفاصيل الخدمات والقطع</span>
        <span class="tbl-title-en">/ Services & Parts Detail</span>
      </div>
      <table>
        <thead><tr>
          <th style="width:32px">#</th>
          <th><span class="th-ar">البند</span><span class="th-en">Item</span></th>
          <th style="text-align:center;width:80px"><span class="th-ar">النوع</span><span class="th-en">Type</span></th>
          <th style="text-align:center;width:50px"><span class="th-ar">الكمية</span><span class="th-en">Qty</span></th>
          <th style="text-align:left;width:110px"><span class="th-ar">سعر الوحدة</span><span class="th-en">Unit Price</span></th>
          <th style="text-align:left;width:110px"><span class="th-ar">الإجمالي</span><span class="th-en">Total</span></th>
        </tr></thead>
        <tbody>${rows||`<tr><td colspan="6" style="text-align:center;color:#94a3b8;padding:20px">لا توجد بنود / No items</td></tr>`}</tbody>
      </table>
    </div>

    <!-- TOTALS -->
    <div class="totals">
      ${totalParts>0?`<div class="tot-row">
        <div class="tot-lbl"><div class="ar">إجمالي قطع الغيار</div><div class="en">Parts Subtotal</div></div>
        <div class="tot-amt">${totalParts.toFixed(3)} QAR</div>
      </div>`:''}
      ${totalLabor>0?`<div class="tot-row">
        <div class="tot-lbl"><div class="ar">إجمالي أجور العمالة</div><div class="en">Labor Subtotal</div></div>
        <div class="tot-amt">${totalLabor.toFixed(3)} QAR</div>
      </div>`:''}
      ${pickupTowingAmount>0?`<div class="tot-row">
        <div class="tot-lbl"><div class="ar">🚛 ساطحة الذهاب</div><div class="en">Flatbed (Outbound)</div></div>
        <div class="tot-amt">${pickupTowingAmount.toFixed(3)} QAR</div>
      </div>`:''}
      ${returnTowingAmount>0?`<div class="tot-row">
        <div class="tot-lbl"><div class="ar">🚛 ساطحة العودة</div><div class="en">Flatbed (Return)</div></div>
        <div class="tot-amt">${returnTowingAmount.toFixed(3)} QAR</div>
      </div>`:''}
      ${totalDiscount>0?`<div class="tot-row">
        <div class="tot-lbl"><div class="ar">إجمالي الخصم</div><div class="en">Total Discount</div></div>
        <div class="tot-amt" style="color:#dc2626">-${totalDiscount.toFixed(3)} QAR</div>
      </div>`:''}
      ${codeDiscount>0?`<div class="tot-row">
        <div class="tot-lbl"><div class="ar">خصم كود الخصم</div><div class="en">Discount Code</div></div>
        <div class="tot-amt" style="color:#dc2626">-${codeDiscount.toFixed(3)} QAR</div>
      </div>`:''}
      <div class="grand-row">
        <div class="grand-lbl">
          <div class="ar">الإجمالي الكلي</div>
          <div class="en">Grand Total</div>
        </div>
        <div class="grand-amt">${grandTotal.toFixed(3)} QAR</div>
      </div>
    </div>

    ${jobCard?.general_notes?.ar ? `
    <!-- GENERAL NOTES -->
    <div style="margin:0 30px 24px;padding:14px 16px;background:#fdf3e7;border:1px solid #f5e6d3;border-radius:8px;font-size:11px;color:#92400e;line-height:1.8">
      <strong>ملاحظات / Notes:</strong> ${escapeHtml(jobCard.general_notes.ar)}${jobCard.general_notes.en ? ` / <span dir="ltr">${escapeHtml(jobCard.general_notes.en)}</span>` : ''}
    </div>` : ''}

    ${rejectedNames.length > 0 ? `
    <!-- REJECTED SERVICES NOTE -->
    <div style="margin:0 30px 24px;padding:14px 16px;background:#fef2f2;border:1.5px solid #fecaca;border-radius:8px;font-size:11px;color:#991b1b;font-weight:700;line-height:1.8">
      ${rejectedNames.map(n=>`⚠️ رفض العميل إصلاح "${n.ar}"<br><span style="font-weight:600;color:#b91c1c">Customer declined repair of "${n.en}"</span>`).join('<hr style="border:none;border-top:1px dashed #fecaca;margin:8px 0">')}
    </div>` : ''}

    <!-- COMPANY STAMP -->
    <div style="margin:0 30px 10px;text-align:left">
      <img src="${window.location.origin}/company-stamp.jpg" alt="SNDK Stamp" style="width:280px;height:280px;object-fit:contain;display:inline-block"/>
    </div>

    <!-- FOOTER -->
    <div class="footer">
      <div class="f-ar">هذه فاتورة ضريبية رسمية صادرة عن سندك — قطر</div>
      <div class="f-en">This is an official tax invoice issued by SNDK — Qatar</div>
      <div style="margin-top:6px;font-size:10px;color:#cbd5e1">شكراً لثقتكم بنا · Thank you for your trust</div>
      <div style="margin-top:10px;padding-top:10px;border-top:1px solid #e2e8f0;font-size:10px;color:#94a3b8;line-height:1.8">
        <div style="font-weight:700;color:#64748b">سندك الرقمي لوساطة الخدمات والتجارة الإلكترونية · SNDK Digital Platform for Service Brokerage and E-Commerce</div>
        <div>منطقة ٥٥، شارع ٣٤٠، مبنى ٣٩٤، وحدة ٣ · Zone 55, Street 340, Building 394, Unit 3</div>
        <div>طريق سلوى · Salwa Road</div>
        <div dir="ltr">📞 66284656 &nbsp;·&nbsp; ✉️ info@sndkqa.com</div>
        <div style="margin-top:2px">سجل تجاري C.R. : 244788</div>
        <div>رخصة تجارية Commercial License : 336567</div>
        <div>رقم قيد المنشأة Establishment Card : 17-3166-21</div>
      </div>
    </div>
  </div>
  <script>window.onload=()=>window.print();</script>
  </body></html>`;
  const w = window.open('','_blank');
  if (w) { w.document.write(html); w.document.close(); }
}

const showBrowserNotif = (title, body) => {
  if (!('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    new Notification(title, { body, icon: '/favicon.ico', dir: 'rtl' });
  }
};
const requestNotifPerm = async () => {
  if ('Notification' in window && Notification.permission === 'default') {
    await Notification.requestPermission();
  }
};

// Brand glyphs lucide-react doesn't ship (it's a generic icon set, not
// brand marks) — small inline SVGs matching the surrounding icon size.
const WhatsAppIcon = ({ size = 18, color = '#25D366' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.39 1.26 4.81L2 22l5.42-1.42a9.87 9.87 0 0 0 4.62 1.18h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2zm5.71 14.02c-.25.7-1.25 1.29-1.98 1.44-.5.1-1.16.19-3.38-.72-2.84-1.17-4.67-4.06-4.81-4.25-.14-.19-1.15-1.53-1.15-2.92 0-1.39.73-2.07.99-2.35.25-.28.55-.35.74-.35.19 0 .37.001.53.01.17.01.4-.06.62.48.25.6.85 2.08.92 2.24.07.15.12.33.02.53-.1.19-.15.3-.3.47-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.3.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.36 1.46.3.15.48.13.65-.08.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.28.1 1.76.83 2.06.98.3.15.5.22.57.35.08.13.08.72-.17 1.42z"/>
  </svg>
);
const FacebookIcon = ({ size = 18, color = '#1877F2' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <path d="M22 12a10 10 0 1 0-11.5 9.87v-6.98H7.9V12h2.6V9.8c0-2.6 1.55-4.03 3.92-4.03 1.13 0 2.32.2 2.32.2v2.55h-1.3c-1.29 0-1.69.8-1.69 1.62V12h2.88l-.46 2.89h-2.42v6.98A10 10 0 0 0 22 12z"/>
  </svg>
);
const InstagramIcon = ({ size = 18, color = '#C13584' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <rect x="3" y="3" width="18" height="18" rx="5" ry="5"/>
    <circle cx="12" cy="12" r="4"/>
    <circle cx="17.5" cy="6.5" r="0.8" fill={color} stroke="none"/>
  </svg>
);
const SnapchatIcon = ({ size = 18, color = '#111111' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <path d="M12 2c-3.5 0-5.5 2.7-5.5 6 0 .9.1 1.7.2 2.4-.5.3-1.1.5-1.7.5-.4 0-.7.3-.7.7 0 .9.9 1.4 1.7 1.7-.1.4-.3.7-.5 1-.2.3 0 .7.4.8.6.1 1.1.2 1.5.5.3.8.9 1.9 2.3 2.4.3.6 1 .9 2.3.9s2-.3 2.3-.9c1.4-.5 2-1.6 2.3-2.4.4-.3.9-.4 1.5-.5.4-.1.6-.5.4-.8-.2-.3-.4-.6-.5-1 .8-.3 1.7-.8 1.7-1.7 0-.4-.3-.7-.7-.7-.6 0-1.2-.2-1.7-.5.1-.7.2-1.5.2-2.4C17.5 4.7 15.5 2 12 2z"/>
  </svg>
);

// ── LEGAL POLICIES (Terms & Conditions, Warranty, Parts Return) ──────────
// Bilingual content shown from the "Contact & About Us" tab. Kept as plain
// data (not a fetched CMS doc) since these change rarely and staff aren't
// meant to edit legal text without review.
const LEGAL_CONTENT = {
  terms: {
    title: { ar: 'الشروط والأحكام العامة لاستخدام منصة سندك', en: 'SNDK Platform — General Terms & Conditions' },
    intro: {
      ar: 'هذه الشروط والأحكام ("الشروط") تحكم استخدامك لمنصة سندك الرقمي لوساطة الخدمات والتجارة الإلكترونية، سواء عبر الموقع الإلكتروني sndkqa.com أو تطبيق الهاتف المحمول ("المنصة")، وتشكّل اتفاقية ملزمة بينك ("العميل" أو "أنت") وبين سندك ("سندك" أو "نحن" أو "الشركة"). باستخدامك للمنصة أو حجزك لأي خدمة من خلالها، فإنك تقرّ بأنك قرأت هذه الشروط وفهمتها ووافقت على الالتزام بها.',
      en: 'These Terms & Conditions ("Terms") govern your use of the SNDK Digital Platform for Service Brokerage and E-Commerce, whether through the website sndkqa.com or the mobile app ("the Platform"), and form a binding agreement between you ("the Customer" or "you") and SNDK ("SNDK", "we" or "the Company"). By using the Platform or booking any service through it, you acknowledge that you have read, understood and agreed to be bound by these Terms.',
    },
    sections: [
      { title: { ar: 'تعريفات', en: 'Definitions' }, bullets: [
        { ar: 'المنصة: تطبيق وموقع سندك الإلكتروني المستخدم لحجز خدمات صيانة وإصلاح السيارات وما يتصل بها.', en: 'The Platform: SNDK\'s website and mobile app used to book car maintenance, repair and related services.' },
        { ar: 'الخدمة / الخدمات: أي من الخدمات المعروضة عبر المنصة (الصيانة الدورية، توفير قطع الغيار، إصلاح وتشخيص الأعطال، تجديد استمارة السيارة، وغيرها مما يُضاف مستقبلًا).', en: 'The Service(s): any service offered through the Platform (periodic maintenance, spare parts, fault diagnosis & repair, car registration renewal, and any others added in the future).' },
        { ar: 'أمر الشغل: السجل الذي تفتحه سندك بعد استلام السيارة لتوثيق الخدمة المطلوبة وحالة تنفيذها.', en: 'Job Card: the record SNDK opens after receiving the car to document the requested service and its progress.' },
        { ar: 'عرض السعر: التفصيل الذي تُعده سندك لتكلفة القطع والعمالة المطلوبة، ويُعرض على العميل للموافقة أو الرفض قبل التنفيذ.', en: 'Quotation: the itemized breakdown of parts and labor cost SNDK prepares and presents to the Customer for approval or rejection before work begins.' },
        { ar: 'الحساب: الحساب الذي ينشئه العميل على المنصة لحجز واستخدام الخدمات.', en: 'Account: the account the Customer creates on the Platform to book and use the Services.' },
      ] },
      { title: { ar: 'نطاق الخدمات', en: 'Scope of Services' }, body: [
        { ar: 'تقدّم سندك من خلال المنصة خدمات صيانة وإصلاح السيارات، منها على سبيل المثال لا الحصر: الصيانة الدورية، توفير قطع الغيار، إصلاح وتشخيص الأعطال، وتجديد استمارة (تسجيل) السيارة لدى الإدارة العامة للمرور نيابةً عن العميل وبموجب تفويض موقّع منه (انظر بند خدمة تجديد الاستمارة أدناه للشروط الخاصة بهذه الخدمة).', en: 'Through the Platform, SNDK offers car maintenance and repair services including, without limitation: periodic maintenance, spare parts, fault diagnosis & repair, and car registration renewal at the Traffic Department on the Customer\'s behalf under a signed authorization (see the dedicated Registration Renewal clause below).' },
        { ar: 'قد تُضاف خدمات أخرى مستقبلًا (مثل العناية بالسيارات، إصلاح الحوادث، الإكسسوارات) وتُعلن عنها سندك عبر المنصة عند توفّرها فعليًا؛ ولا يُعدّ ظهور خدمة على المنصة بوصف "قريبًا" التزامًا من سندك بتقديمها في تاريخ معيّن.', en: 'Other services (such as Car Care, Collision Repair, Accessories) may be added in the future and will be announced on the Platform once actually available; a service listed as "Coming Soon" is not a commitment by SNDK to launch it by any particular date.' },
      ] },
      { title: { ar: 'التسجيل والحساب', en: 'Registration & Account' }, bullets: [
        { ar: 'لاستخدام المنصة، يجب على العميل إنشاء حساب ببيانات صحيحة ومحدّثة (الاسم، رقم الجوال، البريد الإلكتروني).', en: 'To use the Platform, the Customer must create an account with accurate, up-to-date information (name, mobile number, email).' },
        { ar: 'العميل مسؤول عن سرّية بيانات دخوله وعن كل نشاط يتم من خلال حسابه.', en: 'The Customer is responsible for keeping their login credentials confidential and for all activity under their account.' },
        { ar: 'يحق لسندك تعليق أو إغلاق أي حساب يُستخدم بشكل مخالف لهذه الشروط أو للقوانين المعمول بها في دولة قطر.', en: 'SNDK may suspend or close any account used in violation of these Terms or applicable Qatari law.' },
      ] },
      { title: { ar: 'الحجز وأمر الشغل', en: 'Booking & the Job Card' }, bullets: [
        { ar: 'يقوم العميل بحجز موعد لخدمة معيّنة عبر المنصة، مع تحديد بيانات السيارة (الماركة والفئة وسنة الصنع ورقم اللوحة ورقم الشاصية عند الحاجة) ووصف الأعطال أو الطلب.', en: 'The Customer books an appointment for a specific service through the Platform, providing the car\'s details (make, model, year, plate number and chassis number where needed) and a description of the issue or request.' },
        { ar: 'عند استلام السيارة، تفتح سندك "أمر شغل" يوثّق حالة السيارة والخدمة المطلوبة، ويمكن للعميل متابعة حالته لحظيًا عبر المنصة.', en: 'Upon receiving the car, SNDK opens a Job Card documenting its condition and the requested service, and the Customer can track its status live through the Platform.' },
        { ar: 'تحتفظ سندك بحقها في رفض أو تأجيل أي حجز لأسباب تشغيلية (مثل عدم توفر موعد أو عدم توفر قطعة الغيار المطلوبة)، وتُبلغ العميل بذلك في أقرب وقت ممكن.', en: 'SNDK reserves the right to decline or reschedule a booking for operational reasons (e.g. no available slot or a required part being unavailable), and will notify the Customer as soon as possible.' },
      ] },
      { title: { ar: 'عرض السعر والموافقة عليه', en: 'Quotation & Approval' }, bullets: [
        { ar: 'بعد فحص السيارة، تُعدّ سندك عرض سعر مفصّل يوضح بنود القطع والعمالة لكل خدمة على حدة.', en: 'After inspecting the car, SNDK prepares a detailed quotation showing parts and labor line items for each service separately.' },
        { ar: 'لا يبدأ تنفيذ أي بند إلا بعد موافقة صريحة من العميل عليه عبر المنصة (بالتوقيع الإلكتروني)، وللعميل الحق في الموافقة على بعض البنود ورفض غيرها دون أن يؤثر ذلك على البنود الموافق عليها.', en: 'No line item is carried out without the Customer\'s explicit approval on the Platform (via e-signature); the Customer may approve some items and reject others without this affecting the approved ones.' },
        { ar: 'أي عمل إضافي يظهر أثناء التنفيذ (ولم يكن ضمن الفحص الأولي) يُعرض على العميل كعرض سعر منفصل للموافقة عليه قبل تنفيذه.', en: 'Any additional work discovered during execution (not part of the initial inspection) is presented to the Customer as a separate quotation for approval before it is carried out.' },
        { ar: 'الأسعار المعروضة تشمل تكلفة القطع والعمالة كما هي موضحة في عرض السعر، وقد تُضاف إليها رسوم أخرى (كرسوم النقل/الساطحة) إن وُجدت وتم توضيحها للعميل قبل الموافقة.', en: 'Quoted prices cover the parts and labor shown in the quotation; other fees (such as towing/flatbed) may be added where applicable and will be disclosed to the Customer before approval.' },
      ] },
      { title: { ar: 'الدفع', en: 'Payment' }, bullets: [
        { ar: 'يمكن للعميل الدفع نقدًا أو عبر البطاقة البنكية أو التحويل الفوري أو من خلال محفظة سندك الرقمية، وفق وسائل الدفع المتاحة عبر المنصة وقت الحجز.', en: 'The Customer may pay in cash, by card, via instant transfer, or through the SNDK digital wallet — per whichever payment methods are available on the Platform at the time.' },
        { ar: 'يجوز فصل دفع تكلفة القطع عن تكلفة العمالة بحسب اختيار العميل، حيثما يسمح النظام بذلك.', en: 'Parts and labor may be paid separately at the Customer\'s choice, where the system allows it.' },
        { ar: 'أي مبلغ يُدفع دون وجود عمل يقابله (نتيجة تعديل لاحق في عرض السعر) يُضاف كرصيد في محفظة العميل داخل المنصة، ويمكن استخدامه في طلبات لاحقة أو استرداده وفق سياسة سندك المتّبعة.', en: 'Any amount paid without corresponding work (due to a later change to the quotation) is credited to the Customer\'s in-app wallet and may be used on future orders or refunded per SNDK\'s standard practice.' },
        { ar: 'لا تُسلَّم السيارة، ولا تُصدَر الفاتورة الضريبية النهائية، إلا بعد سداد كامل المبلغ المستحق على الخدمات الموافق عليها.', en: 'The car is not released, and the final tax invoice is not issued, until the full amount due on the approved services has been paid.' },
      ] },
      { title: { ar: 'الإلغاء والتأجيل', en: 'Cancellation & Rescheduling' }, bullets: [
        { ar: 'يمكن للعميل إلغاء أو تعديل موعد الحجز قبل بدء العمل الفعلي على السيارة دون أي رسوم، وذلك عبر المنصة أو بالتواصل مع سندك.', en: 'The Customer may cancel or reschedule a booking free of charge before actual work on the car begins, either through the Platform or by contacting SNDK.' },
        { ar: 'في حال إلغاء الحجز بعد بدء العمل أو بعد طلب/تركيب قطع غيار خاصة بالسيارة (طلب خاص)، يحق لسندك خصم تكلفة ما تم تنفيذه بالفعل أو ما تم طلبه من قطع، من أي مبلغ مدفوع مقدمًا.', en: 'If a booking is cancelled after work has begun, or after special-order parts have been ordered/installed, SNDK may deduct the cost of work already done or parts already ordered from any amount paid in advance.' },
      ] },
      { title: { ar: 'القطع القديمة / المستبدلة', en: 'Old / Replaced Parts' }, bullets: [
        { ar: 'عند استبدال أي قطعة، يُخيَّر العميل صراحةً (عبر المنصة أو أمر الشغل) بين استلام القطعة القديمة المستبدلة أو تركها لدى سندك.', en: 'Whenever a part is replaced, the Customer is explicitly asked (via the Platform or the Job Card) whether to take the old replaced part or leave it with SNDK.' },
        { ar: 'في حال اختيار العميل عدم استلام القطعة القديمة، يحق لسندك التصرف فيها وفق سياستها الداخلية (بما يشمل إعادة التدوير أو التخلص منها)، دون أي التزام مالي تجاه العميل عن قيمتها.', en: 'If the Customer chooses not to take the old part, SNDK may dispose of it per its internal policy (including recycling or disposal), with no financial obligation to the Customer for its value.' },
        { ar: 'القطع القديمة، إن تم تسليمها للعميل، تُسلَّم "كما هي" دون أي ضمان من سندك عليها.', en: 'Old parts, if handed to the Customer, are given "as is" with no warranty from SNDK.' },
      ] },
      { title: { ar: 'خدمة تجديد استمارة (تسجيل) السيارة — شروط خاصة', en: 'Car Registration Renewal Service — Special Terms' }, body: [
        { ar: 'تخضع هذه الخدمة، بالإضافة إلى الشروط العامة أعلاه، للشروط الخاصة التالية:', en: 'In addition to the general Terms above, this service is subject to the following special terms:' },
      ], bullets: [
        { ar: 'يلتزم العميل، قبل حجز الخدمة، باختيار سيارة من سياراته المسجّلة في المنصة أو إضافة سيارة جديدة مع رفع صورة واضحة لاستمارة السيارة السارية.', en: 'Before booking, the Customer must select a registered car or add a new one, with a clear photo of the car\'s current registration card.' },
        { ar: 'يوقّع العميل إلكترونيًا على خطاب تفويض صريح يخوّل سندك بالتعامل مع الإدارة العامة للمرور بدولة قطر نيابةً عنه، حصرًا لغرض إجراءات تجديد استمارة السيارة المذكورة، ولا يُعدّ هذا التفويض توكيلًا عامًا لأي غرض آخر.', en: 'The Customer e-signs an explicit authorization letter empowering SNDK to deal with Qatar\'s Traffic Department on their behalf, strictly for the purpose of renewing that car\'s registration — not a general power of attorney for any other purpose.' },
        { ar: 'رسوم الخدمة الأساسية 250 ريالًا قطريًا (مائتان وخمسون ريالًا)، وتشمل إجراءات التجديد لدى إدارة المرور.', en: 'The base service fee is QAR 250 (two hundred and fifty riyals), covering the renewal procedure at the Traffic Department.' },
        { ar: 'في حال رسوب السيارة في الفحص الفني وطلب العميل من سندك إصلاح أسباب الرسوب، يُمنح العميل خصمًا قدره 50 ريالًا قطريًا على تكلفة إصلاح تلك الأسباب تحديدًا.', en: 'If the car fails the technical inspection and the Customer asks SNDK to fix the failure reasons, a QAR 50 discount is applied specifically to the cost of fixing those reasons.' },
        { ar: 'في حال نجاح السيارة في الفحص الفني، يكون على العميل سداد تكلفة تأمين المركبة (إلزامي لإتمام التسجيل وفق أنظمة إدارة المرور)، وتُحدَّد تكلفتها وفق عدد أسطوانات السيارة: 401 ريال قطري للسيارات ذات 4 أسطوانات، 601 ريال قطري للسيارات ذات 6 أسطوانات، 801 ريال قطري للسيارات ذات 8 أسطوانات، كتقدير أولي قابل للتعديل بحسب ما تُقرره شركة التأمين وقت الإصدار.', en: 'If the car passes the technical inspection, the Customer must pay for vehicle insurance (mandatory to complete registration under Traffic Department rules), priced by cylinder count: QAR 401 for 4-cylinder vehicles, QAR 601 for 6-cylinder, QAR 801 for 8-cylinder — an initial estimate that may be adjusted by the insurer at the time of issuance.' },
        { ar: 'يوقّع العميل توقيعين منفصلين لإتمام هذه الخدمة: الأول على خطاب التفويض، والثاني موافقةً على المبلغ الإجمالي المستحق.', en: 'The Customer signs twice to complete this service: once on the authorization letter, and once approving the total amount due.' },
        { ar: 'لا تتحمّل سندك مسؤولية أي تأخير في إجراءات التجديد ناتج عن جهات حكومية خارج سيطرتها، أو عن مخالفات/رسوم مستحقة على السيارة أو على العميل لدى إدارة المرور قبل تاريخ التفويض.', en: 'SNDK is not responsible for delays caused by government bodies outside its control, or for any fines/fees owed on the car or the Customer at the Traffic Department predating the authorization.' },
      ] },
      { title: { ar: 'الفواتير', en: 'Invoicing' }, body: [
        { ar: 'تُصدر سندك فاتورة ضريبية نهائية بعد تمام سداد قيمة الخدمة، وتُتاح للعميل عبر المنصة، وتُعدّ المستند الرسمي الوحيد المعتمد لأغراض المحاسبة والضمان.', en: 'SNDK issues a final tax invoice once the service is fully paid, made available to the Customer on the Platform — the only official document recognized for accounting and warranty purposes.' },
      ] },
      { title: { ar: 'الضمان', en: 'Warranty' }, body: [
        { ar: 'تخضع خدمات سندك لسياسة ضمان منفصلة ("سياسة الضمان") تُعدّ جزءًا لا يتجزأ من هذه الشروط.', en: "SNDK's services are subject to a separate Warranty Policy, which forms an integral part of these Terms." },
      ] },
      { title: { ar: 'استرجاع القطع', en: 'Parts Return' }, body: [
        { ar: 'يخضع استرجاع أو استبدال قطع الغيار لسياسة منفصلة ("سياسة استرجاع واستبدال القطع") تُعدّ جزءًا لا يتجزأ من هذه الشروط.', en: 'Returning or exchanging spare parts is subject to a separate Parts Return & Exchange Policy, which forms an integral part of these Terms.' },
      ] },
      { title: { ar: 'التزامات العميل', en: 'Customer Obligations' }, body: [{ ar: 'يلتزم العميل بـ:', en: 'The Customer must:' }], bullets: [
        { ar: 'تقديم بيانات صحيحة عن سيارته والعطل المُبلَّغ عنه.', en: 'Provide accurate information about their car and the reported issue.' },
        { ar: 'استلام السيارة خلال مدة معقولة من إبلاغه بجاهزيتها؛ وتحتفظ سندك بحقها في تحصيل رسوم انتظار/تخزين معقولة عن أي تأخير غير مبرر يتجاوز 7 أيام من تاريخ الإبلاغ، بعد إشعار العميل بذلك.', en: 'Collect the car within a reasonable time of being notified it is ready; SNDK may charge a reasonable waiting/storage fee for any unjustified delay beyond 7 days from that notice, after informing the Customer.' },
        { ar: 'عدم استخدام المنصة لأي غرض مخالف للقانون.', en: 'Not use the Platform for any unlawful purpose.' },
      ] },
      { title: { ar: 'مسؤولية سندك وحدود المسؤولية', en: "SNDK's Liability & Its Limits" }, bullets: [
        { ar: 'تلتزم سندك ببذل عناية الحرفي المعتاد في تنفيذ الخدمات المتفق عليها.', en: 'SNDK undertakes to exercise the ordinary skill of a competent tradesman in carrying out the agreed services.' },
        { ar: 'لا تتحمل سندك مسؤولية عن أي أعطال أو أضرار سابقة على استلام السيارة ولم تكن جزءًا من نطاق العمل المتفق عليه في عرض السعر.', en: 'SNDK is not liable for any faults or damage that predate receiving the car and were not part of the agreed scope of work in the quotation.' },
        { ar: 'لا تتحمل سندك مسؤولية عن أي أضرار غير مباشرة أو تبعية (مثل خسارة الاستخدام أو الدخل) ما لم ينص القانون القطري على خلاف ذلك بشكل قطعي.', en: 'SNDK is not liable for any indirect or consequential damages (such as loss of use or income), unless Qatari law conclusively provides otherwise.' },
        { ar: 'لا تتحمل سندك أي مسؤولية عن فقدان أو تلف أي متعلقات شخصية يتركها العميل داخل السيارة أثناء تنفيذ الخدمة، وينصح العميل بإخراج أي أغراض شخصية أو ثمينة من السيارة قبل تسليمها لسندك.', en: 'SNDK bears no responsibility for the loss of or damage to any personal belongings left inside the car during the service, and the Customer is advised to remove any personal or valuable items from the car before handing it over to SNDK.' },
        { ar: 'لا يحدّ أي بند في هذه الشروط من حقوق العميل المقررة بموجب قانون حماية المستهلك القطري رقم (8) لسنة 2008 وتعديلاته.', en: "No clause in these Terms limits any right the Customer holds under Qatar's Consumer Protection Law No. (8) of 2008, as amended." },
      ] },
      { title: { ar: 'الخصوصية وحماية البيانات', en: 'Privacy & Data Protection' }, body: [
        { ar: 'تُعالج سندك بيانات العميل الشخصية وفق سياسة الخصوصية الخاصة بها وبما يتوافق مع القانون رقم (13) لسنة 2016 بشأن حماية البيانات الشخصية في دولة قطر.', en: "SNDK processes the Customer's personal data per its own Privacy Policy and in line with Qatar's Personal Data Privacy Protection Law No. (13) of 2016." },
      ] },
      { title: { ar: 'الملكية الفكرية', en: 'Intellectual Property' }, body: [
        { ar: 'جميع الحقوق المتعلقة بالمنصة (بما في ذلك الاسم التجاري "سندك" والشعار والتصميم والمحتوى) مملوكة لسندك، ولا يجوز نسخها أو استخدامها دون إذن كتابي مسبق.', en: 'All rights related to the Platform (including the "SNDK" trade name, logo, design and content) belong to SNDK and may not be copied or used without prior written permission.' },
      ] },
      { title: { ar: 'التعديلات على الشروط', en: 'Amendments to These Terms' }, body: [
        { ar: 'يحق لسندك تعديل هذه الشروط من وقت لآخر، ويُعمل بالتعديل من تاريخ نشره على المنصة. واستمرار العميل في استخدام المنصة بعد النشر يُعدّ قبولًا منه بالتعديل.', en: "SNDK may amend these Terms from time to time; an amendment takes effect once published on the Platform, and the Customer's continued use of the Platform after publication constitutes acceptance of it." },
      ] },
      { title: { ar: 'القانون الواجب التطبيق وتسوية المنازعات', en: 'Governing Law & Dispute Resolution' }, body: [
        { ar: 'تخضع هذه الشروط وتُفسَّر وفقًا لقوانين دولة قطر. وتختص محاكم دولة قطر (أو الجهة المختصة بتسوية منازعات حماية المستهلك التابعة لوزارة التجارة والصناعة كخطوة أولى وديّة) بالفصل في أي نزاع ينشأ عن هذه الشروط أو عن استخدام المنصة.', en: "These Terms are governed by and construed in accordance with the laws of the State of Qatar. The courts of Qatar (or, as a first amicable step, the consumer-protection dispute body of the Ministry of Commerce and Industry) have jurisdiction over any dispute arising from these Terms or the use of the Platform." },
      ] },
    ],
  },
  warranty: {
    title: { ar: 'سياسة الضمان', en: 'Warranty Policy' },
    sections: [
      { title: { ar: 'عام', en: 'General' }, body: [
        { ar: 'تلتزم سندك بضمان جودة العمالة (الصنعة) التي تنفذها على الخدمات الموافق عليها من العميل، وذلك وفق الشروط الموضحة أدناه.', en: "SNDK warrants the quality of its own workmanship on services the Customer has approved, subject to the conditions below." },
      ] },
      { title: { ar: 'مدة الضمان', en: 'Warranty Period' }, body: [
        { ar: 'المدة الافتراضية لضمان العمالة هي 30 يومًا من تاريخ تسليم السيارة أو 1000 كيلومتر إضافية، أيهما أقرب، ما لم يُذكر خلاف ذلك صراحةً على الفاتورة أو في أمر الشغل عن خدمة بعينها. (هذه المدة قابلة للتخصيص من قِبل سندك لكل خدمة على حدة، ويجب توضيحها للعميل وقت التنفيذ).', en: 'The default labor warranty period is 30 days from the date the car is handed back, or an additional 1,000 km, whichever comes first — unless a different period is explicitly stated on the invoice or Job Card for a given service. (This period may be customized by SNDK per service and must be disclosed to the Customer at the time.)' },
      ] },
      { title: { ar: 'نطاق التغطية', en: 'Coverage' }, bullets: [
        { ar: 'عيوب التركيب أو التنفيذ الناتجة عن خطأ من فريق سندك في تنفيذ العمل المتفق عليه.', en: "Installation or workmanship defects caused by an error from SNDK's team in carrying out the agreed work." },
        { ar: 'إعادة تنفيذ نفس الخدمة مجانًا (بدون تكلفة عمالة إضافية) إذا ظهر عيب في التنفيذ ذاته خلال مدة الضمان.', en: 'Free re-performance of the same service (no additional labor charge) if a defect appears in that same work within the warranty period.' },
      ] },
      { title: { ar: 'الاستثناءات من الضمان', en: 'Warranty Exclusions' }, body: [{ ar: 'لا يغطي الضمان الحالات التالية:', en: 'The warranty does not cover:' }], bullets: [
        { ar: 'الأعطال الناتجة عن سوء استخدام السيارة أو حوادث أو إهمال العميل بعد التسليم.', en: 'Faults caused by misuse of the car, accidents, or Customer negligence after handover.' },
        { ar: 'أي تدخل أو إصلاح قام به طرف آخر غير سندك على نفس الجزء بعد تسليم السيارة.', en: 'Any repair or intervention on the same part by anyone other than SNDK after the car was handed back.' },
        { ar: 'الأجزاء والمواد الاستهلاكية سريعة التلف بطبيعتها (كالزيوت والفلاتر وأقمشة الفرامل) بعد استهلاكها الطبيعي.', en: 'Fast-wearing consumables by their nature (oils, filters, brake pads) once naturally consumed.' },
        { ar: 'الأعطال غير المرتبطة بالخدمة المنفذة أصلًا.', en: 'Faults unrelated to the service originally performed.' },
        { ar: 'عدم اتباع العميل لتوصيات الصيانة التي أبلغه بها فريق سندك.', en: "The Customer's failure to follow maintenance recommendations given by SNDK's team." },
        { ar: 'قطع الغيار التي يوفّرها العميل بنفسه (وليس من سندك)، وتخضع فقط لضمان المصنّع أو المورّد الأصلي لها إن وُجد.', en: "Parts the Customer supplies themselves (not from SNDK) — covered only by that part's original manufacturer/supplier warranty, if any." },
        { ar: 'القطع الكهربائية على وجه الخصوص (كالحساسات والوحدات الإلكترونية والأسلاك والمكونات الكهربائية عمومًا) — لا يوجد عليها أي ضمان من سندك مهما كان نوعها أو مصدرها.', en: 'Electrical parts specifically (sensors, electronic control units, wiring and electrical components generally) — carry no warranty from SNDK whatsoever, regardless of their type or source.' },
      ] },
      { title: { ar: 'كيفية تقديم مطالبة الضمان', en: 'How to File a Warranty Claim' }, bullets: [
        { ar: 'يتواصل العميل مع سندك عبر المنصة أو أرقام التواصل الرسمية خلال مدة الضمان، موضحًا وصف المشكلة.', en: 'The Customer contacts SNDK through the Platform or official contact numbers within the warranty period, describing the issue.' },
        { ar: 'تقوم سندك بفحص السيارة لتحديد ما إذا كانت المشكلة مشمولة بالضمان.', en: 'SNDK inspects the car to determine whether the issue is covered by the warranty.' },
        { ar: 'في حال ثبوت أن المشكلة تدخل ضمن نطاق الضمان، يُعاد تنفيذ الخدمة (أو الجزء المتضرر منها) دون أي تكلفة عمالة إضافية على العميل، وقد تُطبَّق تكلفة القطعة البديلة إن لم تكن هي القطعة المعيبة نفسها التي وردت في الأصل من سندك.', en: 'If the issue is confirmed to fall within the warranty, the service (or the affected part of it) is re-performed with no additional labor cost to the Customer; the cost of a replacement part may still apply if it is not the same defective part originally supplied by SNDK.' },
      ] },
      { title: { ar: 'ضمان القطع', en: 'Parts Warranty' }, bullets: [
        { ar: 'القطع الأصلية (OEM) والقطع البديلة (Aftermarket) التي توفرها سندك — باستثناء القطع الكهربائية — مشمولة بضمان المورّد أو المصنّع الخاص بها بحسب نوعها، وتلتزم سندك بنقل هذا الضمان للعميل ومساعدته في تفعيله عند الحاجة.', en: "Original (OEM) and aftermarket parts supplied by SNDK — excluding electrical parts — carry the relevant supplier's/manufacturer's warranty, and SNDK will pass this warranty on to the Customer and help them activate it when needed." },
        { ar: 'عيوب التصنيع في القطعة نفسها (وليس في تركيبها) تخضع لضمان المورّد/المصنّع وليس لهذه السياسة.', en: "Manufacturing defects in the part itself (not its installation) are covered by the supplier's/manufacturer's warranty, not this policy." },
        { ar: 'لا يسري أي ضمان (سواء من سندك أو منقول عن المورّد/المصنّع) على القطع الكهربائية بجميع أنواعها، وتُباع وتُركّب هذه القطع دون أي ضمان.', en: 'No warranty (from SNDK or passed through from a supplier/manufacturer) applies to electrical parts of any kind — these are sold and installed with no warranty whatsoever.' },
      ] },
      { title: { ar: 'سريان الضمان', en: 'When the Warranty Runs' }, body: [
        { ar: 'يبدأ سريان الضمان من تاريخ توقيع العميل على استلام السيارة بعد إتمام الخدمة، وينتهي تلقائيًا بانتهاء مدته المذكورة أعلاه دون الحاجة لإشعار مسبق.', en: 'The warranty starts on the date the Customer signs for receiving the car after the service is completed, and expires automatically at the end of the period stated above with no prior notice required.' },
      ] },
    ],
  },
  returns: {
    title: { ar: 'سياسة استرجاع واستبدال قطع الغيار', en: 'Spare Parts Return & Exchange Policy' },
    sections: [
      { title: { ar: 'عام', en: 'General' }, body: [
        { ar: 'تسري هذه السياسة على قطع الغيار التي توفرها سندك للعميل ضمن خدماتها، سواء كانت مركّبة على السيارة أو مباعة بشكل منفصل (خدمة "توفير قطع غيار").', en: 'This policy applies to spare parts SNDK supplies to the Customer, whether installed on the car or sold separately (the "Spare Parts" service).' },
      ] },
      { title: { ar: 'القطع غير المركّبة', en: 'Uninstalled Parts' }, bullets: [
        { ar: 'يجوز للعميل طلب استرجاع أو استبدال أي قطعة غيار لم يتم تركيبها بعد، خلال 7 أيام من تاريخ استلامها، شريطة أن تكون بحالتها الأصلية، في عبوتها الأصلية غير المفتوحة، ولم يسبق تركيبها أو استخدامها.', en: 'The Customer may request a return or exchange of any part not yet installed within 7 days of receiving it, provided it is in its original condition, in its original unopened packaging, and has never been installed or used.' },
        { ar: 'لا تُسترجع القطع المطلوبة خصيصًا لسيارة العميل (طلب خاص) أو المستوردة بناءً على طلبه، إلا إذا ثبت أنها معيبة أو غير مطابقة للطلب.', en: "Parts specially ordered for the Customer's car (special order) or imported at their request are not returnable, unless proven defective or not matching the order." },
      ] },
      { title: { ar: 'القطع المركّبة', en: 'Installed Parts' }, bullets: [
        { ar: 'بمجرد تركيب القطعة على السيارة، لا يجوز استرجاعها أو استرداد قيمتها إلا في حال ثبوت عيب في التصنيع أو خطأ في التركيب، وذلك وفق سياسة الضمان المرفقة.', en: 'Once a part is installed on the car, it cannot be returned or refunded except where a manufacturing defect or installation error is confirmed, per the Warranty Policy.' },
        { ar: 'استبدال قطعة سليمة تم تركيبها بناءً على رغبة العميل (وليس بسبب عيب) يُعامل كخدمة/طلب جديد بتكلفة إضافية.', en: "Replacing a sound, already-installed part at the Customer's request (not due to a defect) is treated as a new service/order at additional cost." },
      ] },
      { title: { ar: 'القطع المعيبة', en: 'Defective Parts' }, body: [
        { ar: 'إذا تبيّن أن القطعة معيبة (سواء عيب تصنيع أو تلف أثناء الشحن/التخزين لدى سندك) قبل أو بعد التركيب، تلتزم سندك باستبدالها مجانًا في أقرب وقت ممكن، دون أي تكلفة إضافية على العميل.', en: "If a part is found defective (whether a manufacturing defect or damage during shipping/storage at SNDK) before or after installation, SNDK will replace it free of charge as soon as possible, at no extra cost to the Customer." },
      ] },
      { title: { ar: 'طريقة الاسترداد', en: 'Refund Method' }, bullets: [
        { ar: 'في حال الموافقة على استرجاع قيمة قطعة ما، يُردّ المبلغ بنفس وسيلة الدفع الأصلية حيثما أمكن، أو كرصيد في محفظة العميل داخل المنصة يمكن استخدامه في طلبات لاحقة، بحسب اختيار العميل ووفق ما تسمح به وسيلة الدفع المستخدمة.', en: "Where a refund is approved, the amount is returned via the original payment method where possible, or as credit in the Customer's in-app wallet usable on future orders — at the Customer's choice and subject to what the payment method allows." },
        { ar: 'تتم معالجة طلبات الاسترداد خلال مدة معقولة لا تتجاوز عادةً 14 يوم عمل من تاريخ الموافقة على الطلب.', en: 'Refund requests are typically processed within 14 business days of approval.' },
      ] },
      { title: { ar: 'القطع القديمة (المستبدلة من سيارة العميل)', en: "Old Parts (Replaced From the Customer's Car)" }, bullets: [
        { ar: 'عند استبدال أي قطعة من سيارة العميل بأخرى جديدة، يُخيَّر العميل صراحةً بين استلام القطعة القديمة أو تركها لدى سندك.', en: "Whenever a part from the Customer's car is replaced with a new one, the Customer is explicitly asked whether to take the old part or leave it with SNDK." },
        { ar: 'القطع القديمة ليست محل استرجاع أو استرداد قيمة بأي حال، لأنها كانت مملوكة أصلًا للعميل قبل الاستبدال.', en: 'Old parts are never subject to return or refund, since they already belonged to the Customer before being replaced.' },
      ] },
      { title: { ar: 'استثناءات وفق القانون', en: 'Statutory Exceptions' }, body: [
        { ar: 'لا تخل هذه السياسة بأي حقوق مقررة للعميل بشكل إلزامي بموجب قانون حماية المستهلك القطري رقم (8) لسنة 2008. مع مراعاة أن الخدمات التي بدأ تنفيذها فعليًا بموافقة صريحة من العميل (تركيب قطعة، تنفيذ عمالة) تخرج عن نطاق "حق العدول" المقرر عادة للبيع عن بُعد فور بدء التنفيذ الفعلي بطلب العميل، تماشيًا مع الاستثناءات المعتادة على حق العدول في التعاقدات الإلكترونية عند بدء تنفيذ الخدمة.', en: "This policy does not affect any right mandatorily granted to the Customer under Qatar's Consumer Protection Law No. (8) of 2008. Note that services whose performance has already begun with the Customer's explicit consent (a part installed, labor carried out) fall outside the usual distance-selling withdrawal right once actual performance has started at the Customer's request — consistent with the standard exceptions to that right in electronic contracting." },
      ] },
    ],
  },
  privacy: {
    title: { ar: 'سياسة الخصوصية', en: 'Privacy Policy' },
    intro: {
      ar: 'تحترم سندك خصوصية عملائها، وتوضح سياسة الخصوصية هذه ("السياسة") كيفية جمع بياناتك الشخصية واستخدامها وحمايتها عند استخدامك لمنصة سندك (الموقع الإلكتروني والتطبيق). باستخدامك للمنصة فإنك توافق على جمع واستخدام بياناتك وفق ما هو موضح في هذه السياسة.',
      en: "SNDK respects its customers' privacy. This Privacy Policy (\"Policy\") explains how your personal data is collected, used and protected when you use the SNDK Platform (the website and the mobile app). By using the Platform, you agree to the collection and use of your data as described in this Policy.",
    },
    sections: [
      { title: { ar: 'البيانات التي نجمعها', en: 'Data We Collect' }, bullets: [
        { ar: 'بيانات الهوية والتواصل: الاسم، رقم الجوال، البريد الإلكتروني.', en: 'Identity & contact data: name, mobile number, email.' },
        { ar: 'بيانات العنوان: رقم المنطقة والشارع والمبنى (عند إدخالها اختياريًا).', en: 'Address data: zone, street and building number (when optionally entered).' },
        { ar: 'بيانات السيارة: نوع السيارة وفئتها وسنة الصنع، رقم اللوحة، رقم الشاصية، وصور استمارة السيارة عند الحاجة (كخدمة تجديد الاستمارة).', en: 'Car data: make, category and year, plate number, chassis number, and registration-card photos where needed (e.g. the registration renewal service).' },
        { ar: 'بيانات الخدمة: تفاصيل الحجوزات وأوامر الشغل والفواتير وسجل المدفوعات.', en: 'Service data: booking details, job cards, invoices and payment history.' },
        { ar: 'الصور: أي صورة يرفعها العميل عبر الكاميرا أو مكتبة الصور (كصورة استمارة السيارة أو إيصال دفع).', en: 'Photos: any image the Customer uploads via camera or photo library (e.g. a registration card or a payment receipt).' },
        { ar: 'بيانات الموقع: لا تجمع سندك موقع جهاز العميل؛ تُستخدم الخرائط داخل التطبيق فقط لعرض موقع سائق سندك أثناء استلام أو توصيل السيارة.', en: "Location data: SNDK does not collect the Customer's own device location; in-app maps are only used to show SNDK's driver location while picking up or delivering the car." },
        { ar: 'بيانات الجهاز: رمز الإشعارات (Push Token) لإرسال إشعارات حالة الطلب، ونوع الجهاز ونظام التشغيل لأغراض تقنية.', en: 'Device data: a push-notification token to send order-status alerts, plus device type/OS for technical purposes.' },
        { ar: 'التوقيع الإلكتروني: عند موافقتك على عروض الأسعار أو تفويضات الخدمات (مثل خدمة تجديد الاستمارة)، تُحفظ صورة توقيعك الإلكتروني كجزء من سجل الموافقة.', en: 'Electronic signature: when you approve a quotation or a service authorization (e.g. the registration renewal service), an image of your e-signature is kept as part of that approval record.' },
      ] },
      { title: { ar: 'لماذا نجمع هذه البيانات', en: 'Why We Collect It' }, body: [{ ar: 'نستخدم بياناتك من أجل:', en: 'We use your data to:' }], bullets: [
        { ar: 'تنفيذ الخدمة المطلوبة (حجز موعد، فتح أمر شغل، تنفيذ الصيانة أو الإصلاح، تجديد استمارة السيارة).', en: 'Carry out the requested service (booking, opening a job card, maintenance/repair, registration renewal).' },
        { ar: 'التواصل معك بخصوص حالة طلبك (عبر إشعارات أو رسائل).', en: 'Communicate with you about your order status (via notifications or messages).' },
        { ar: 'إصدار الفواتير ومعالجة المدفوعات.', en: 'Issue invoices and process payments.' },
        { ar: 'تحسين جودة خدماتنا.', en: 'Improve the quality of our services.' },
        { ar: 'الامتثال لالتزاماتنا القانونية (مثل التعامل مع الإدارة العامة للمرور بموجب تفويضك الصريح في خدمة تجديد الاستمارة).', en: "Comply with our legal obligations (such as dealing with the Traffic Department under your explicit authorization for the registration renewal service)." },
      ] },
      { title: { ar: 'مشاركة البيانات مع أطراف أخرى', en: 'Sharing Data With Others' }, body: [
        { ar: 'لا تبيع سندك بياناتك الشخصية لأي طرف ثالث لأغراض تسويقية. قد تتم مشاركة بيانات محددة فقط في الحالات التالية:', en: 'SNDK never sells your personal data to any third party for marketing purposes. Specific data may only be shared in the following cases:' },
      ], bullets: [
        { ar: 'مع الإدارة العامة للمرور بدولة قطر، حصرًا في حدود تفويضك الصريح لخدمة تجديد استمارة السيارة.', en: "With Qatar's Traffic Department, strictly within the limits of your explicit authorization for the registration renewal service." },
        { ar: 'مع شركة التأمين المعنية، في حالة اختيارك لخدمة تجديد الاستمارة وتطلب الأمر تأمين المركبة.', en: "With the relevant insurance company, if you chose the registration renewal service and vehicle insurance is required." },
        { ar: 'مع مزودي الخدمات التقنية الذين نستعين بهم لتشغيل المنصة (مثل استضافة قواعد البيانات وخدمات الإشعارات)، وذلك فقط بالقدر اللازم لتقديم الخدمة ووفق التزامات تعاقدية بالحفاظ على سرية البيانات.', en: 'With the technical service providers we rely on to run the Platform (such as database hosting and notification services), only to the extent needed to deliver the service and under contractual confidentiality obligations.' },
        { ar: 'إذا أُلزمنا بذلك بموجب القانون أو أمر قضائي صادر عن جهة مختصة في دولة قطر.', en: 'If required to do so by law or a court order from a competent authority in the State of Qatar.' },
      ] },
      { title: { ar: 'حماية البيانات', en: 'Data Protection' }, body: [
        { ar: 'تتخذ سندك إجراءات تقنية وتنظيمية معقولة لحماية بياناتك من الوصول غير المصرح به أو الفقد أو سوء الاستخدام. يقتصر وصول موظفي سندك إلى بياناتك على ما تستلزمه طبيعة عملهم فقط.', en: "SNDK takes reasonable technical and organizational measures to protect your data from unauthorized access, loss or misuse. SNDK staff access to your data is limited to what their role actually requires." },
      ] },
      { title: { ar: 'الاحتفاظ بالبيانات', en: 'Data Retention' }, body: [
        { ar: 'تحتفظ سندك ببياناتك طوال مدة استخدامك للمنصة، وللمدة الإضافية اللازمة قانونيًا بعد ذلك (لأغراض محاسبية أو ضريبية أو لتسوية أي نزاع محتمل)، ثم يتم حذفها أو إخفاء هويتها بشكل آمن.', en: 'SNDK retains your data for as long as you use the Platform, plus any further period legally required afterward (for accounting, tax, or potential dispute purposes), after which it is securely deleted or anonymized.' },
      ] },
      { title: { ar: 'حقوقك', en: 'Your Rights' }, body: [
        { ar: 'وفق القانون رقم (13) لسنة 2016 بشأن حماية البيانات الشخصية في دولة قطر، يحق لك:', en: "Under Qatar's Personal Data Privacy Protection Law No. (13) of 2016, you have the right to:" },
      ], bullets: [
        { ar: 'الاطلاع على بياناتك الشخصية المحفوظة لدينا.', en: 'Access the personal data we hold about you.' },
        { ar: 'طلب تصحيح أي بيانات غير دقيقة.', en: 'Request correction of any inaccurate data.' },
        { ar: 'الاعتراض على معالجة بياناتك في حالات معينة.', en: 'Object to the processing of your data in certain cases.' },
        { ar: 'طلب حذف حسابك وبياناتك، مع مراعاة أي التزامات قانونية تستوجب الاحتفاظ بسجلات معينة لمدة محددة.', en: 'Request deletion of your account and data, subject to any legal obligations that require keeping certain records for a defined period.' },
      ] },
      { title: { ar: 'ملفات تعريف الارتباط والتخزين المحلي', en: 'Cookies & Local Storage' }, body: [
        { ar: 'يستخدم موقعنا الإلكتروني تخزينًا محليًا محدودًا (كحفظ تفضيلات اللغة والمظهر) لتحسين تجربتك، ولا يُستخدم لأغراض تتبع إعلاني.', en: 'Our website uses limited local storage (e.g. saving your language and theme preference) to improve your experience — never for advertising tracking.' },
      ] },
      { title: { ar: 'خصوصية القُصَّر', en: "Children's Privacy" }, body: [
        { ar: 'منصة سندك مخصصة لتقديم خدمات لأصحاب السيارات البالغين، ولا تستهدف عمدًا جمع بيانات من الأطفال دون سن الرشد القانوني.', en: 'The SNDK Platform is intended for adult car owners and does not knowingly collect data from children under the legal age of majority.' },
      ] },
      { title: { ar: 'التعديلات على هذه السياسة', en: 'Changes to This Policy' }, body: [
        { ar: 'يجوز لسندك تحديث هذه السياسة من وقت لآخر، ويُعمل بالتحديث من تاريخ نشره على المنصة.', en: 'SNDK may update this Policy from time to time; an update takes effect once published on the Platform.' },
      ] },
      { title: { ar: 'تواصل معنا', en: 'Contact Us' }, body: [
        { ar: 'لأي استفسار بخصوص خصوصية بياناتك، تواصل معنا عبر بيانات التواصل الموضحة أدناه.', en: 'For any question about your data privacy, contact us using the details below.' },
      ] },
    ],
  },
};

function buildLegalHtml(kind, isRtl) {
  const c = LEGAL_CONTENT[kind];
  const L = isRtl ? 'ar' : 'en';
  const dir = isRtl ? 'rtl' : 'ltr';
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const sectionsHtml = c.sections.map((s, i) => `
    <div class="sec">
      <h2>${i + 1}. ${esc(s.title[L])}</h2>
      ${(s.body || []).map(b => `<p>${esc(b[L])}</p>`).join('')}
      ${(s.bullets || []).length ? `<ul>${s.bullets.map(b => `<li>${esc(b[L])}</li>`).join('')}</ul>` : ''}
    </div>
  `).join('');
  return `<!DOCTYPE html><html dir="${dir}" lang="${L}"><head><meta charset="UTF-8">
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Segoe UI',Tahoma,Arial,sans-serif;background:#fff;color:#1e293b;font-size:14px;padding:20px 22px 40px}
    .header{background:linear-gradient(135deg,#8A1538 0%,#3D0818 100%);margin:-20px -22px 20px;padding:20px 22px;color:#fff}
    .header .brand{font-weight:900;font-size:15px;letter-spacing:.5px}
    .header h1{font-size:19px;font-weight:900;margin-top:8px;line-height:1.4}
    .sec{margin-bottom:16px}
    h2{font-size:14.5px;font-weight:800;color:#8A1538;margin-bottom:6px}
    p{line-height:1.9;margin:6px 0;font-size:13.5px}
    ul{margin:4px ${isRtl ? '22px 0 0' : '0 0 0 22px'};line-height:1.9}
    li{margin-bottom:5px;font-size:13.5px}
    .intro{font-weight:600;line-height:1.9;margin-bottom:18px;color:#334155}
    .footer{margin-top:24px;padding-top:14px;border-top:1px solid #e2e8f0;text-align:center;font-size:10.5px;color:#94a3b8;line-height:1.8}
  </style></head><body>
    <div class="header">
      <div class="brand">SNDK · سندك</div>
      <h1>${esc(c.title[L])}</h1>
    </div>
    ${c.intro ? `<p class="intro">${esc(c.intro[L])}</p>` : ''}
    ${sectionsHtml}
    <div class="footer">
      سندك الرقمي لوساطة الخدمات والتجارة الإلكترونية · SNDK Digital Platform for Service Brokerage and E-Commerce<br/>
      ${isRtl ? 'سجل تجاري C.R. : 244788 · رخصة تجارية Commercial License : 336567' : 'C.R. 244788 · Commercial License 336567'}
    </div>
  </body></html>`;
}

// Row of four buttons (Terms, Privacy, Warranty, Parts Return) — shared
// between ContactView and the mandatory TermsGateModal below so the exact
// same legal text is one tap away in both places.
function LegalPolicyButtons({ isRtl, onOpen }) {
  return (
    <div className="rounded-2xl overflow-hidden" style={{ border:`1px solid ${C.border}` }}>
      {[
        { key:'terms', icon:<FileImage size={18} style={{ color:C.gold }}/>, label: isRtl?'الشروط والأحكام':'Terms & Conditions' },
        { key:'privacy', icon:<Lock size={18} style={{ color:C.gold }}/>, label: isRtl?'سياسة الخصوصية':'Privacy Policy' },
        { key:'warranty', icon:<ShieldCheck size={18} style={{ color:C.gold }}/>, label: isRtl?'سياسة الضمان':'Warranty Policy' },
        { key:'returns', icon:<Package size={18} style={{ color:C.gold }}/>, label: isRtl?'سياسة استرجاع القطع':'Parts Return Policy' },
      ].map((r, i) => (
        <button key={r.key} type="button" onClick={() => onOpen(r.key)}
          className="w-full flex items-center gap-3 px-4 py-3.5 transition-all hover:brightness-110 text-start"
          style={{ background:C.panel, borderTop: i>0 ? `1px solid ${C.border}` : 'none' }}>
          <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0" style={{ background:`${C.gold}15` }}>{r.icon}</div>
          <span className="text-sm font-semibold flex-1" style={{ color:C.text }}>{r.label}</span>
          {isRtl ? <ChevronLeft size={16} style={{ color:C.muted }}/> : <ChevronRight size={16} style={{ color:C.muted }}/>}
        </button>
      ))}
    </div>
  );
}

// Full-screen viewer for one policy's HTML — z-[300] so it stacks above the
// mandatory TermsGateModal (z-[250]) as well as ContactView's own z-[100] use.
function LegalPolicyViewer({ policy, isRtl, onClose }) {
  if (!policy) return null;
  return (
    <div className="fixed inset-0 z-[300] flex flex-col" style={{ background:'rgba(0,0,0,0.92)' }} onClick={onClose}>
      <div className="flex items-center justify-between p-4 flex-shrink-0">
        <span className="text-sm font-bold text-white">{LEGAL_CONTENT[policy].title[isRtl?'ar':'en']}</span>
        <button onClick={onClose}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-white"
          style={{ background:'rgba(255,255,255,0.15)' }}>
          <X size={14}/>{isRtl?'إغلاق':'Close'}
        </button>
      </div>
      <div className="flex-1 min-h-0" onClick={e=>e.stopPropagation()}>
        <iframe srcDoc={buildLegalHtml(policy, isRtl)} title={policy} className="w-full h-full border-0" style={{ background:'#fff' }}/>
      </div>
    </div>
  );
}

// Blocks the whole app (no close button, no click-outside-dismiss) until the
// customer reads and checks off the three legal documents — shown for every
// signed-in customer whose profile has no terms_accepted_at yet, whether
// that's a brand-new signup or an existing account from before this existed.
function TermsGateModal({ isRtl, user, onAccepted }) {
  const [openPolicy, setOpenPolicy] = useState(null);
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const accept = async () => {
    if (!checked || saving) return;
    setSaving(true);
    setError('');
    const accepted_at = new Date().toISOString();
    const { data, error: err } = await supabase.from('profiles')
      .update({ terms_accepted_at: accepted_at }).eq('id', user.id).select().single();
    setSaving(false);
    if (err) { setError(isRtl ? 'حدث خطأ، حاول مرة أخرى' : 'Something went wrong, please try again'); return; }
    onAccepted(data);
  };

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-4" style={{ background:'rgba(0,0,0,0.85)' }}>
      <div className="w-full max-w-md rounded-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto" style={{ background:C.card, border:`1px solid ${C.gold}30` }}>
        <div className="text-center space-y-1.5">
          <ShieldCheck size={32} style={{ color:C.gold }} className="mx-auto"/>
          <h2 className="font-black text-xl" style={{ color:C.cardText }}>{isRtl ? 'الموافقة على الشروط والأحكام' : 'Terms & Conditions Agreement'}</h2>
          <p className="text-sm leading-relaxed" style={{ color:C.cardMuted }}>
            {isRtl
              ? 'قبل متابعة استخدام سندك، من فضلك اقرأ المستندات التالية ووافق عليها.'
              : 'Before continuing to use SNDK, please read the following documents and agree to them.'}
          </p>
        </div>

        <LegalPolicyButtons isRtl={isRtl} onOpen={setOpenPolicy}/>

        <label className="flex items-start gap-3 cursor-pointer select-none">
          <input type="checkbox" checked={checked} onChange={e => setChecked(e.target.checked)}
            className="mt-0.5 w-5 h-5 flex-shrink-0 accent-current" style={{ color:C.gold }}/>
          <span className="text-sm leading-relaxed" style={{ color:C.cardText }}>
            {isRtl
              ? 'أقر بأنني قرأت الشروط والأحكام وسياسة الخصوصية وسياسة الضمان وسياسة استرجاع القطع، وأوافق عليها بالكامل.'
              : 'I acknowledge that I have read the Terms & Conditions, Privacy Policy, Warranty Policy and Parts Return Policy, and I fully agree to them.'}
          </span>
        </label>

        {error && <p className="text-sm font-bold text-center" style={{ color:'#f87171' }}>{error}</p>}

        <button type="button" disabled={!checked || saving} onClick={accept}
          className="w-full py-3.5 rounded-xl font-black text-[15px] transition-all active:scale-[0.98] disabled:opacity-40 flex items-center justify-center gap-2"
          style={{ background:C.gold, color:C.btnTxt }}>
          {saving ? <Loader2 size={17} className="animate-spin"/> : null}
          {isRtl ? 'متابعة' : 'Continue'}
        </button>
      </div>

      <LegalPolicyViewer policy={openPolicy} isRtl={isRtl} onClose={() => setOpenPolicy(null)}/>
    </div>
  );
}

// Shown wherever adding/registering a car hits the database's
// cars_unique_plate_chassis constraint (same plate+chassis already belongs
// to a different profile) — surfaced as a specific, actionable message
// instead of a raw "duplicate key" error, with real tap-to-call/WhatsApp/
// email links pulled from the same contact_info row ContactView itself
// reads, so it never drifts from the number/address actually in use.
function CarOwnedByOtherModal({ isRtl, onClose }) {
  const [info, setInfo] = useState(null);
  useEffect(() => {
    supabase.from('contact_info').select('*').eq('id', 1).maybeSingle().then(({ data }) => setInfo(data));
  }, []);
  const rows = [
    info?.phone_number && { icon:<Phone size={18} style={{ color:C.gold }}/>, label:info.phone_number, href:`tel:${info.phone_number}` },
    info?.whatsapp_number && { icon:<WhatsAppIcon size={18}/>, label:isRtl?'تواصل عبر واتساب':'Message on WhatsApp', href:`https://wa.me/${info.whatsapp_number.replace(/\D/g,'')}` },
    info?.email && { icon:<Mail size={18} style={{ color:C.gold }}/>, label:info.email, href:`mailto:${info.email}` },
  ].filter(Boolean);
  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="rounded-2xl w-full max-w-sm p-5 space-y-4" onClick={e=>e.stopPropagation()} style={{ background:C.panel, border:`1px solid ${C.border}` }}>
        <div className="flex items-center justify-between">
          <h3 className="font-black text-base" style={{ color:C.text }}>{isRtl?'السيارة مسجلة لعميل آخر':'This car is registered to another customer'}</h3>
          <button onClick={onClose} className="p-1" style={{ color:C.muted }}><X size={18}/></button>
        </div>
        <p className="text-sm" style={{ color:C.muted }}>
          {isRtl ? 'هذه السيارة مسجلة بالفعل باسم عميل آخر لدينا. يرجى التواصل مع خدمة العملاء لحل الأمر.' : 'This car is already registered to another customer with us. Please contact customer service to resolve this.'}
        </p>
        {rows.length > 0 && (
          <div className="space-y-2">
            {rows.map((r,i) => (
              <a key={i} href={r.href} target={r.href?.startsWith('http') ? '_blank' : undefined} rel="noreferrer"
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all active:scale-95" style={{ background:C.input }}>
                {r.icon}<span className="text-sm font-bold" style={{ color:C.text }} dir="ltr">{r.label}</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Public read (no login required) — matches how the "تواصل" nav item is
// reachable without an account, same as browsing services.
function ContactView({ isRtl, user }) {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openPolicy, setOpenPolicy] = useState(null); // 'terms' | 'warranty' | 'returns' | null

  useEffect(() => {
    supabase.from('contact_info').select('*').eq('id', 1).maybeSingle()
      .then(({ data }) => { setInfo(data); setLoading(false); });
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center py-20"><Loader2 size={22} className="animate-spin" style={{ color:C.gold }}/></div>;
  }

  // TEMPORARY (Skip Cash / QCB payment-gateway review, see COMPLIANCE_MODE
  // above) — a not-logged-in visitor sees a generic About blurb instead of
  // the real car-focused intro/photos; contact details and legal links
  // below are untouched either way, per Karim's explicit request.
  const showCompliance = COMPLIANCE_MODE && !user;
  const complianceText = isRtl
    ? 'سندك منصة رقمية مرخّصة في دولة قطر، تعمل تحت نشاطي الوساطة في خدمات دعم الأعمال والتجارة الإلكترونية. نحرص على تقديم تجربة موثوقة وشفافة لعملائنا في كل تعاملاتهم معنا. لا تترددوا في التواصل معنا — فريقنا جاهز لخدمتكم في أي وقت.'
    : 'SNDK is a licensed digital platform in Qatar, operating under business-support intermediation and e-commerce. We strive to give our customers a reliable, transparent experience in everything we do. Feel free to reach out — our team is ready to help, any time.';

  const introText = isRtl ? info?.intro_text_ar : (info?.intro_text_en || info?.intro_text_ar);
  const rows = [
    info?.phone_number && { icon:<Phone size={18} style={{ color:C.gold }}/>, label:info.phone_number, href:`tel:${info.phone_number}` },
    info?.whatsapp_number && { icon:<WhatsAppIcon size={18}/>, label:isRtl?'واتساب':'WhatsApp', href:`https://wa.me/${info.whatsapp_number.replace(/\D/g,'')}` },
    info?.email && { icon:<Mail size={18} style={{ color:C.gold }}/>, label:info.email, href:`mailto:${info.email}` },
    info?.facebook_url && { icon:<FacebookIcon size={18}/>, label:'Facebook', href:info.facebook_url },
    info?.instagram_url && { icon:<InstagramIcon size={18}/>, label:'Instagram', href:info.instagram_url },
    info?.snapchat_url && { icon:<SnapchatIcon size={18}/>, label:'Snapchat', href:info.snapchat_url },
  ].filter(Boolean);

  return (
    <div className="max-w-lg mx-auto p-4 md:p-6 space-y-5">
      <h1 className="text-2xl font-black text-center" style={{ color:C.text }}>{isRtl ? 'تواصل معنا وتعرف علينا' : 'Contact & About Us'}</h1>

      {showCompliance ? (
        <p className="text-lg font-bold leading-relaxed text-center" style={{ color:C.text }}>{complianceText}</p>
      ) : (
        <>
          {introText && <p className="text-lg font-bold leading-relaxed text-center" style={{ color:C.text }}>{introText}</p>}

          {info?.image_urls?.length > 0 && (
            <div className="space-y-3">
              {info.image_urls.map(url => (
                <img key={url} src={url} alt="" className="w-full rounded-2xl object-cover" style={{ border:`1px solid ${C.border}`, maxHeight:520 }}/>
              ))}
            </div>
          )}
        </>
      )}

      {rows.length > 0 ? (
        <div className="rounded-2xl overflow-hidden" style={{ border:`1px solid ${C.border}` }}>
          {rows.map((r, i) => (
            <a key={i} href={r.href} target={r.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer"
              className="flex items-center gap-3 px-4 py-3.5 transition-all hover:brightness-110"
              style={{ background:C.panel, borderTop: i>0 ? `1px solid ${C.border}` : 'none' }}>
              <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0" style={{ background:`${C.gold}15` }}>{r.icon}</div>
              <span className="text-sm font-semibold" style={{ color:C.text }} dir="ltr">{r.label}</span>
            </a>
          ))}
        </div>
      ) : (
        <p className="text-sm text-center py-10" style={{ color:C.muted }}>{isRtl ? 'بيانات التواصل غير متاحة حالياً' : 'Contact info not available yet'}</p>
      )}

      {/* Legal — Terms, Warranty, Parts Return. Same in-app modal pattern as
          the registration-card viewer elsewhere, so mobile Safari never
          strands the customer on a bare new tab with no way back. */}
      <LegalPolicyButtons isRtl={isRtl} onOpen={setOpenPolicy}/>
      <LegalPolicyViewer policy={openPolicy} isRtl={isRtl} onClose={() => setOpenPolicy(null)}/>
    </div>
  );
}

// Reachable without an account, same as ContactView — a first-time visitor
// should be able to self-serve basic questions before ever signing up.
function FaqPageView({ isRtl }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    supabase.from('faq_items').select('*').order('sort_order', { ascending: true })
      .then(({ data }) => { setItems(data || []); setLoading(false); });
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center py-20"><Loader2 size={22} className="animate-spin" style={{ color:C.gold }}/></div>;
  }

  return (
    <div className="max-w-lg mx-auto p-4 md:p-6 space-y-5">
      <h1 className="text-2xl font-black text-center" style={{ color:C.text }}>{isRtl ? 'الأسئلة الشائعة' : 'FAQ'}</h1>
      {items.length === 0 ? (
        <p className="text-center text-sm" style={{ color:C.muted }}>{isRtl ? 'لا توجد أسئلة متاحة حاليًا' : 'No questions available right now'}</p>
      ) : (
        <div className="space-y-2">
          {items.map(item => {
            const isOpen = openId === item.id;
            const q = isRtl ? item.question_ar : (item.question_en || item.question_ar);
            const a = isRtl ? item.answer_ar : (item.answer_en || item.answer_ar);
            return (
              <div key={item.id} className="rounded-2xl overflow-hidden" style={{ background:C.panel, border:`1px solid ${C.border}` }}>
                <button onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-start">
                  <span className="text-sm font-bold" style={{ color:C.text }}>{q}</span>
                  <ChevronDown size={16} style={{ color:C.gold, transform:isOpen?'rotate(180deg)':'', transition:'transform 0.2s', flexShrink:0 }}/>
                </button>
                {isOpen && (
                  <p className="px-4 pb-4 text-sm leading-relaxed" style={{ color:C.muted }}>{a}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// A completely separate flow/system from job cards & orders — customer picks
// a car, browses part_categories → parts_catalog, then requests a quote or
// the part itself against a part_orders row. Self-contained (owns its own
// step state) so it doesn't add to the root App component's state.
// One row in the parts tree — recursive: a part with sub-parts toggles
// them open indented below instead of navigating away, so a customer can
// browse "المحرك" and add several parts from it (a filter, a bearing, a
// connecting rod...) without losing their place each time.
function PartTreeRow({ part, depth, childrenOf, expandedIds, toggleExpanded, cart, toggleCartItem, lang, isRtl }) {
  const kids = childrenOf(part.id);
  const hasKids = kids.length > 0;
  const isExpanded = expandedIds.has(part.id);
  const inCart = cart.some(p => p.id === part.id);
  // Press-and-hold to magnify the thumbnail in place, shrinks back the
  // moment the finger/mouse lifts (or leaves/cancels) — not a tap-to-open
  // lightbox, just a quick preview while held.
  const [imgPressed, setImgPressed] = useState(false);
  const press = () => setImgPressed(true);
  const release = () => setImgPressed(false);
  return (
    <div>
      <div className="flex items-center gap-3 py-3.5 rounded-xl transition-all"
        style={{ paddingInlineStart: 8 + depth * 22 }}
        onClick={hasKids ? () => toggleExpanded(part.id) : undefined}
        role={hasKids ? 'button' : undefined}>
        {part.image_url
          ? <div className="relative flex-shrink-0">
              <img src={part.image_url} alt="" draggable={false}
                onMouseDown={press} onMouseUp={release} onMouseLeave={release}
                onTouchStart={press} onTouchEnd={release} onTouchCancel={release}
                onContextMenu={e=>e.preventDefault()}
                className="w-24 h-24 rounded-xl object-cover"
                style={{ border:`1px solid ${C.border}` }}/>
              {/* A separate floating preview card, not a CSS scale of the
                  already-cropped thumbnail — scaling the small object-cover
                  crop just blew it up blurry/mis-cropped on wide desktop
                  screens (fine on mobile's smaller viewing size, not here).
                  object-contain shows the whole image cleanly instead. */}
              {imgPressed && (
                <div className="absolute rounded-2xl shadow-2xl pointer-events-none overflow-hidden"
                  style={{ top:-24, insetInlineStart:-24, width:230, height:230, background:C.panel, border:`2px solid ${C.gold}`, zIndex:30 }}>
                  <img src={part.image_url} alt="" className="w-full h-full object-contain p-2"/>
                </div>
              )}
            </div>
          : <div className="w-24 h-24 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background:`${C.gold}12` }}><Package size={32} style={{ color:`${C.gold}80` }}/></div>
        }
        <span className="flex-1 min-w-0 text-base font-bold truncate cursor-pointer" style={{ color:C.text }}>
          {part.name?.[lang] || part.name?.ar}
        </span>
        {hasKids ? (
          <ChevronDown size={18} className="flex-shrink-0 transition-transform" style={{ color:C.muted, transform: isExpanded ? 'rotate(180deg)' : '' }}/>
        ) : (
          <button onClick={(e) => { e.stopPropagation(); toggleCartItem(part); }}
            className="flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-black transition-all active:scale-95"
            style={inCart ? { background:'#22c55e20', color:'#16a34a' } : { background:C.gold, color:C.btnTxt }}>
            {inCart ? <Check size={14}/> : <ShoppingCart size={14}/>}
            {inCart ? (isRtl?'في السلة':'In Cart') : (isRtl?'أضف':'Add')}
          </button>
        )}
      </div>
      {hasKids && isExpanded && (
        <div className="space-y-0.5" style={{ borderInlineStart:`1px dashed ${C.border}`, marginInlineStart: 8 + depth * 22 + 18 }}>
          {kids.map(k => (
            <PartTreeRow key={k.id} part={k} depth={depth+1} childrenOf={childrenOf} expandedIds={expandedIds} toggleExpanded={toggleExpanded}
              cart={cart} toggleCartItem={toggleCartItem} lang={lang} isRtl={isRtl}/>
          ))}
        </div>
      )}
    </div>
  );
}

function PartsFlowView({ lang, isRtl, user, profile, goHome, carBrands, carCategories }) {
  const [step, setStep] = useState('carGate'); // 'carGate'|'categories'|'parts'|'custom'|'confirm'
  const [cars, setCars] = useState([]);
  const [carsLoading, setCarsLoading] = useState(true);
  const [selectedCar, setSelectedCar] = useState(null);
  const [categories, setCategories] = useState([]);
  const [catsLoading, setCatsLoading] = useState(true);
  const [selectedCat, setSelectedCat] = useState(null);
  // Every spare part in the currently open category, flat — fetched once
  // per category so the whole nested tree (parts + their sub-parts) can be
  // built and expanded client-side without a round-trip per tap.
  const [catParts, setCatParts] = useState([]);
  const [partsLoading, setPartsLoading] = useState(false);
  const [expandedIds, setExpandedIds] = useState(new Set());
  const childrenOf = (parentId) => catParts.filter(p => p.parent_id === parentId);
  const toggleExpanded = (id) => setExpandedIds(prev => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  // The cart — every leaf part the customer has picked so far, across
  // however many categories they browse, submitted together as one request.
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const toggleCartItem = (part) => setCart(prev => prev.some(p => p.id === part.id) ? prev.filter(p => p.id !== part.id) : [...prev, part]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedType, setConfirmedType] = useState(null);
  // "لا أقدر على تحديد القطع المطلوبة" — one or more free-form parts that
  // aren't in the catalog at all (or the customer just doesn't know their
  // names): each gets its own description, optional part number, and
  // photos/files staff can identify it from. customItems holds every part
  // already added to this request; customDesc/customPartNumber/customFiles
  // are just the in-progress form for the next one.
  const [customItems, setCustomItems] = useState([]);
  const [customDesc, setCustomDesc] = useState('');
  const [customPartNumber, setCustomPartNumber] = useState('');
  const [customFiles, setCustomFiles] = useState([]);
  const [customSubmitting, setCustomSubmitting] = useState(false);
  // Grid column count for the staggered category cards — 2 on phones keeps
  // each card readable; 3 (the size Karim asked for) only fits from
  // small-tablet width up. The per-item offset math below needs the live
  // count, not just the CSS class, to keep the zigzag stagger aligned.
  const [gridCols, setGridCols] = useState(() => (typeof window !== 'undefined' && window.innerWidth < 640 ? 2 : 3));
  useEffect(() => {
    const onResize = () => setGridCols(window.innerWidth < 640 ? 2 : 3);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  const OFFSET_PATTERN = gridCols === 2 ? [0, 34] : [0, 34, 17];
  const gridItemStyle = (i) => {
    const colOffset = OFFSET_PATTERN[i % gridCols];
    const row = Math.floor(i / gridCols);
    return { marginTop: row === 0 ? colOffset : colOffset - 32, zIndex: i + 1 };
  };

  useEffect(() => {
    if (!user) return;
    supabase.from('cars').select('*').eq('profile_id', user.id).order('created_at', { ascending:false })
      .then(({ data }) => { setCars(data||[]); setCarsLoading(false); });
  }, [user?.id]);

  useEffect(() => {
    supabase.from('part_categories').select('*').eq('is_active', true).order('sort_order')
      .then(({ data }) => { setCategories(data||[]); setCatsLoading(false); });
  }, []);

  const pickCar = (car) => { setSelectedCar(car); setStep('categories'); };

  const openCategory = (cat) => {
    setSelectedCat(cat); setPartsLoading(true); setExpandedIds(new Set()); setStep('parts');
    supabase.from('spare_parts').select('*').eq('category_id', cat.id).eq('is_active', true).order('sort_order')
      .then(({ data }) => { setCatParts(data||[]); setPartsLoading(false); });
  };

  const submitRequest = async (requestType) => {
    if (cart.length === 0) return;
    setSubmitting(true);
    const request_number = `PR-${Date.now().toString(36).toUpperCase()}`;
    const { data: order, error } = await supabase.from('part_orders').insert({
      request_number,
      profile_id: user.id,
      car_id: selectedCar.id,
      car_snapshot: { car_type: selectedCar.car_type, car_category: selectedCar.car_category, production_year: selectedCar.production_year, plate_number: selectedCar.plate_number },
      request_type: requestType,
      customer_notes: notes.trim() || null,
    }).select('id').single();
    if (error) { setSubmitting(false); alert((isRtl ? 'خطأ: ' : 'Error: ') + error.message); return; }
    const { error: itemsErr } = await supabase.from('part_order_items').insert(
      cart.map(part => ({ part_order_id: order.id, part_id: part.id, part_snapshot: { name: part.name, image_url: part.image_url } }))
    );
    setSubmitting(false);
    if (itemsErr) { alert((isRtl ? 'خطأ: ' : 'Error: ') + itemsErr.message); return; }
    supabase.functions.invoke('clever-endpoint', {
      body: { event: 'part_request_created', customerName: profile?.full_name, requestNumber: request_number },
    }).catch(() => {});
    setCart([]); setNotes(''); setCartOpen(false);
    setConfirmedType(requestType);
    setStep('confirm');
  };

  const addCustomFiles = (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length) setCustomFiles(prev => [...prev, ...files]);
  };
  const removeCustomFile = (idx) => setCustomFiles(prev => prev.filter((_, i) => i !== idx));

  // Pushes the in-progress form (desc/partNumber/files) onto the list as its
  // own part and clears the form, so the customer can describe another one.
  const addCustomItem = () => {
    if (!customDesc.trim()) return;
    setCustomItems(prev => [...prev, { id: Date.now() + Math.random(), desc: customDesc.trim(), partNumber: customPartNumber.trim(), files: customFiles }]);
    setCustomDesc(''); setCustomPartNumber(''); setCustomFiles([]);
  };
  const removeCustomItem = (id) => setCustomItems(prev => prev.filter(it => it.id !== id));

  // No catalog part_id on any of these — every one is a completely unknown
  // part, so each rides on its own part_snapshot/part_number alone (part_id
  // is nullable on part_order_items precisely for this case).
  const submitCustomRequest = async () => {
    // Whatever's still sitting in the form (typed but not explicitly
    // "added") counts too — a customer with exactly one part shouldn't have
    // to click "add" before they can send.
    const items = customDesc.trim()
      ? [...customItems, { id: 'current', desc: customDesc.trim(), partNumber: customPartNumber.trim(), files: customFiles }]
      : customItems;
    if (!items.length || customSubmitting) return;
    setCustomSubmitting(true);
    const request_number = `PR-${Date.now().toString(36).toUpperCase()}`;
    const { data: order, error } = await supabase.from('part_orders').insert({
      request_number,
      profile_id: user.id,
      car_id: selectedCar.id,
      car_snapshot: { car_type: selectedCar.car_type, car_category: selectedCar.car_category, production_year: selectedCar.production_year, plate_number: selectedCar.plate_number },
      request_type: 'quote',
      customer_notes: items.length > 1 ? items.map((it, i) => `${i + 1}) ${it.desc}`).join('\n') : items[0].desc,
    }).select('id').single();
    if (error) { setCustomSubmitting(false); alert((isRtl ? 'خطأ: ' : 'Error: ') + error.message); return; }
    const itemRows = [];
    for (const it of items) {
      const uploadedUrls = [];
      for (const file of it.files) {
        const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
        const path = `${order.id}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: upErr } = await supabase.storage.from('part-request-photos').upload(path, file, { contentType: file.type });
        if (!upErr) {
          const { data: { publicUrl } } = supabase.storage.from('part-request-photos').getPublicUrl(path);
          uploadedUrls.push(publicUrl);
        }
      }
      itemRows.push({
        part_order_id: order.id,
        part_snapshot: { name: { ar: it.desc, en: it.desc }, image_url: uploadedUrls[0] || null, image_urls: uploadedUrls },
        part_number: it.partNumber || null,
      });
    }
    const { error: itemErr } = await supabase.from('part_order_items').insert(itemRows);
    setCustomSubmitting(false);
    if (itemErr) { alert((isRtl ? 'خطأ: ' : 'Error: ') + itemErr.message); return; }
    supabase.functions.invoke('clever-endpoint', {
      body: { event: 'part_request_created', customerName: profile?.full_name, requestNumber: request_number },
    }).catch(() => {});
    setCustomItems([]); setCustomDesc(''); setCustomPartNumber(''); setCustomFiles([]);
    setConfirmedType('quote');
    setStep('confirm');
  };

  const headerBar = (title, onBack) => (
    <div className="flex items-center gap-3 mb-4">
      {onBack && (
        <button onClick={onBack} className="p-2 rounded-full flex-shrink-0" style={{ background:C.panel, border:`1px solid ${C.border}` }}>
          {isRtl ? <ArrowRight size={16} style={{ color:C.text }}/> : <ChevronLeft size={16} style={{ color:C.text }}/>}
        </button>
      )}
      <h1 className="text-xl font-black" style={{ color:C.text }}>{title}</h1>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6" style={{ paddingBottom: cart.length > 0 ? 90 : undefined }}>
      {step === 'carGate' && (
        <div className="max-w-lg mx-auto">
          {headerBar(isRtl ? 'اختر سيارتك' : 'Select Your Car', goHome)}
          <p className="text-sm mb-4" style={{ color:C.muted }}>
            {isRtl ? 'اختر السيارة التي تريد طلب قطع الغيار لها' : "Pick the car you're requesting spare parts for"}
          </p>
          {carsLoading ? (
            <div className="flex items-center justify-center py-14"><Loader2 size={22} className="animate-spin" style={{ color:C.gold }}/></div>
          ) : cars.length === 0 ? (
            <div className="text-center py-10 space-y-3">
              <Car size={36} style={{ color:`${C.gold}60` }} className="mx-auto"/>
              <p className="text-sm" style={{ color:C.muted }}>{isRtl ? 'لا توجد سيارات في حسابك بعد — أضف سيارة من صفحة "حسابي" أولاً' : "You don't have any cars on file yet — add one from your Profile page first"}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {cars.map(car => (
                <button key={car.id} onClick={()=>pickCar(car)}
                  className="w-full flex items-center gap-3 p-3.5 rounded-2xl text-start transition-all active:scale-[0.98]"
                  style={{ background:C.panel, border:`1px solid ${C.border}` }}>
                  <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ background:`${C.gold}15` }}><Car size={18} style={{ color:C.gold }}/></div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-sm truncate" style={{ color:C.text }}>{[carTypeLabel(car, carBrands, lang), carCategoryLabel(car, carCategories, lang), car.production_year].filter(Boolean).join(' · ')}</p>
                    {car.plate_number && <p className="text-xs mt-0.5" style={{ color:C.muted }}>{car.plate_number}</p>}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {step === 'categories' && (
        <div>
          <div className="flex items-center justify-between gap-2">
            {headerBar(isRtl ? 'توفير قطع غيار' : 'Spare Parts', ()=>setStep('carGate'))}
            <button onClick={()=>setStep('custom')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all active:scale-95 flex-shrink-0 mb-4"
              style={{ background:'#8A1538', color:C.gold }}>
              <HelpCircle size={14}/>{isRtl?'لا أقدر على تحديد القطع المطلوبة':"Can't identify the part"}
            </button>
          </div>
          {catsLoading ? (
            <div className="flex items-center justify-center py-14"><Loader2 size={22} className="animate-spin" style={{ color:C.gold }}/></div>
          ) : categories.length === 0 ? (
            <p className="text-sm text-center py-10" style={{ color:C.muted }}>{isRtl ? 'لا توجد تصنيفات بعد' : 'No categories yet'}</p>
          ) : (
            <div className={`grid gap-x-3 gap-y-0 ${gridCols === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
              {categories.map((cat, i) => (
                <button key={cat.id} onClick={()=>openCategory(cat)}
                  className="relative rounded-2xl text-start transition-all duration-300 active:scale-[0.97]"
                  style={{
                    background:C.panel, boxShadow:'0 20px 40px -14px rgba(0,0,0,0.4), 0 4px 10px rgba(0,0,0,0.12)', border:`1px solid ${C.border}`,
                    ...gridItemStyle(i),
                  }}>
                  <div className="relative h-40 md:h-56 flex items-center justify-center p-6 overflow-hidden">
                    <div className="absolute w-28 h-28 md:w-36 md:h-36 rounded-full pointer-events-none"
                      style={{ background:`radial-gradient(circle, ${C.gold}55 0%, ${C.gold}00 72%)` }}/>
                    {cat.image_url
                      ? <img src={cat.image_url} alt="" className="relative max-w-full max-h-full object-contain" style={{ filter:'drop-shadow(0 8px 10px rgba(0,0,0,0.35))' }}/>
                      : <Package size={48} className="relative" style={{ color:`${C.gold}70` }}/>
                    }
                  </div>
                  <p className="px-2.5 pb-3.5 font-black text-sm md:text-base text-center" style={{ color:C.text }}>{cat.name?.[lang] || cat.name?.ar}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {step === 'parts' && (
        <div>
          {headerBar(selectedCat?.name?.[lang] || selectedCat?.name?.ar, ()=>setStep('categories'))}
          {partsLoading ? (
            <div className="flex items-center justify-center py-14"><Loader2 size={22} className="animate-spin" style={{ color:C.gold }}/></div>
          ) : childrenOf(null).length === 0 ? (
            <p className="text-sm text-center py-10" style={{ color:C.muted }}>{isRtl ? 'لا توجد قطع في هذا التصنيف بعد' : 'No parts in this category yet'}</p>
          ) : (
            <div className="rounded-2xl divide-y px-2" style={{ background:C.panel, border:`1px solid ${C.border}`, borderColor:C.border }}>
              {childrenOf(null).map(part => (
                <PartTreeRow key={part.id} part={part} depth={0} childrenOf={childrenOf} expandedIds={expandedIds} toggleExpanded={toggleExpanded}
                  cart={cart} toggleCartItem={toggleCartItem} lang={lang} isRtl={isRtl}/>
              ))}
            </div>
          )}
        </div>
      )}

      {step === 'custom' && (
        <div className="max-w-lg mx-auto">
          {headerBar(isRtl ? 'لا أقدر على تحديد القطع المطلوبة' : "Can't identify the part", ()=>setStep('categories'))}
          <p className="text-sm mb-4" style={{ color:C.muted }}>
            {isRtl
              ? 'صِف لنا القطعة التي تحتاجها، وأرفق أي صورة أو ملف يساعدنا على تحديدها — سيتواصل معك فريقنا بعرض السعر'
              : "Describe the part you need, and attach any photo or file that helps us identify it — our team will get back to you with a quote"}
          </p>
          {selectedCar && (
            <div className="flex items-center gap-2 text-sm px-3 py-2 rounded-xl mb-4" style={{ background:`${C.gold}10`, color:C.text }}>
              <Car size={14} style={{ color:C.gold }}/>
              {[carTypeLabel(selectedCar, carBrands, lang), carCategoryLabel(selectedCar, carCategories, lang), selectedCar.production_year].filter(Boolean).join(' · ')}
            </div>
          )}
          {customItems.length > 0 && (
            <div className="space-y-2 mb-4">
              <p className="text-sm font-bold" style={{ color:C.text }}>{isRtl?`القطع المضافة (${customItems.length})`:`Added parts (${customItems.length})`}</p>
              {customItems.map((it, idx) => (
                <div key={it.id} className="flex items-start gap-2.5 p-2.5 rounded-xl" style={{ background:`${C.gold}08` }}>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold" style={{ color:C.text }}>{idx+1}. {it.desc}</p>
                    {it.partNumber && <p className="text-xs mt-0.5" style={{ color:C.muted }} dir="ltr">{it.partNumber}</p>}
                    {it.files.length > 0 && <p className="text-xs mt-0.5" style={{ color:C.muted }}>{isRtl?`${it.files.length} ملف مرفق`:`${it.files.length} file(s) attached`}</p>}
                  </div>
                  <button onClick={()=>removeCustomItem(it.id)} className="p-1.5 rounded-lg flex-shrink-0" style={{ color:'#ef4444' }}><Trash2 size={14}/></button>
                </div>
              ))}
            </div>
          )}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold mb-1.5" style={{ color:C.text }}>{isRtl?'وصف القطعة':'Part Description'}</label>
              <textarea value={customDesc} onChange={e=>setCustomDesc(e.target.value)} rows={4}
                placeholder={isRtl?'مثال: قطعة بلاستيك تحت الباب الأمامي شمال، فيها فيش كهرباء...':'e.g. A plastic piece under the front left door, with an electrical connector...'}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
                style={{ background:C.input || C.panel, border:`1px solid ${C.border}`, color:C.text }}/>
            </div>
            <div>
              <label className="block text-sm font-bold mb-1.5" style={{ color:C.text }}>{isRtl?'رقم القطعة (إن وُجد)':'Part Number (if you have one)'}</label>
              <input value={customPartNumber} onChange={e=>setCustomPartNumber(e.target.value)} dir="ltr"
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background:C.input || C.panel, border:`1px solid ${C.border}`, color:C.text }}/>
            </div>
            <div>
              <label className="block text-sm font-bold mb-1.5" style={{ color:C.text }}>{isRtl?'صور أو ملفات (اختياري)':'Photos or files (optional)'}</label>
              <div className="flex flex-wrap gap-2.5">
                {customFiles.map((file, idx) => (
                  <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden border flex items-center justify-center flex-shrink-0" style={{ borderColor:C.border, background:`${C.gold}08` }}>
                    {file.type.startsWith('image/')
                      ? <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-cover"/>
                      : <FileImage size={20} style={{ color:C.gold }}/>}
                    <button onClick={()=>removeCustomFile(idx)}
                      className="absolute inset-0 bg-black/50 flex items-center justify-center text-white">
                      <Trash2 size={14}/>
                    </button>
                  </div>
                ))}
                <label className="w-16 h-16 border-2 border-dashed rounded-xl flex items-center justify-center flex-shrink-0 cursor-pointer" style={{ borderColor:C.border }}>
                  <Upload size={16} style={{ color:C.muted }}/>
                  <input type="file" accept="image/*,.pdf" multiple className="hidden"
                    onChange={e=>{ addCustomFiles(e.target.files); e.target.value=''; }}/>
                </label>
              </div>
            </div>
            <button onClick={addCustomItem} disabled={!customDesc.trim()}
              className="w-full py-2.5 rounded-xl text-sm font-black transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-1.5"
              style={{ background:'transparent', border:`1.5px solid ${C.gold}`, color:C.gold }}>
              <Plus size={14}/>{isRtl?'إضافة قطعة أخرى':'Add another part'}
            </button>
            <button onClick={submitCustomRequest} disabled={(!customItems.length && !customDesc.trim()) || customSubmitting}
              className="w-full py-3 rounded-xl text-sm font-black transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
              style={{ background:C.gold, color:C.btnTxt }}>
              {customSubmitting && <Loader2 size={14} className="animate-spin"/>}
              {isRtl?'إرسال الطلب':'Send Request'}
            </button>
          </div>
        </div>
      )}

      {/* Floating cart button — stays visible while browsing categories/parts */}
      {cart.length > 0 && (step === 'categories' || step === 'parts') && (
        <button onClick={()=>setCartOpen(true)}
          className="fixed bottom-5 inset-x-4 md:inset-x-auto md:end-6 md:w-80 z-40 flex items-center justify-between gap-3 px-5 py-3.5 rounded-2xl shadow-2xl transition-all active:scale-[0.98]"
          style={{ background:C.gold, color:C.btnTxt }}>
          <span className="flex items-center gap-2 font-black text-sm">
            <ShoppingCart size={16}/>{isRtl ? `السلة (${cart.length})` : `Cart (${cart.length})`}
          </span>
          <span className="font-black text-sm">{isRtl ? 'مراجعة الطلب ←' : '→ Review'}</span>
        </button>
      )}

      {/* Cart review / submit drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end" style={{ background:'rgba(0,0,0,0.65)' }} onClick={()=>setCartOpen(false)}>
          <div className="rounded-t-3xl p-5 pb-8 space-y-4 max-h-[85vh] overflow-y-auto"
            style={{ background:C.panel, border:`1px solid ${C.gold}25` }} onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base" style={{ color:C.text }}>{isRtl ? 'طلب قطع الغيار' : 'Spare Parts Request'}</h3>
              <button onClick={()=>setCartOpen(false)} className="p-1 rounded-lg" style={{ color:C.muted }}><X size={18}/></button>
            </div>
            {selectedCar && (
              <div className="flex items-center gap-2 text-sm px-3 py-2 rounded-xl" style={{ background:`${C.gold}10`, color:C.text }}>
                <Car size={14} style={{ color:C.gold }}/>
                {[carTypeLabel(selectedCar, carBrands, lang), carCategoryLabel(selectedCar, carCategories, lang), selectedCar.production_year].filter(Boolean).join(' · ')}
              </div>
            )}
            <div className="space-y-2">
              {cart.map(part => (
                <div key={part.id} className="flex items-center gap-2.5 p-2 rounded-xl" style={{ background:`${C.gold}08` }}>
                  {part.image_url
                    ? <img src={part.image_url} alt="" className="w-9 h-9 rounded-lg object-cover flex-shrink-0"/>
                    : <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background:`${C.gold}15` }}><Package size={14} style={{ color:C.gold }}/></div>
                  }
                  <span className="flex-1 min-w-0 text-sm font-bold truncate" style={{ color:C.text }}>{part.name?.[lang] || part.name?.ar}</span>
                  <button onClick={()=>toggleCartItem(part)} className="p-1.5 rounded-lg flex-shrink-0" style={{ color:'#ef4444' }}><Trash2 size={14}/></button>
                </div>
              ))}
            </div>
            <div>
              <label className="block text-sm font-bold mb-1.5" style={{ color:C.text }}>{isRtl?'ملاحظات (اختياري)':'Notes (optional)'}</label>
              <textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={2}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
                style={{ background:C.input || C.panel, border:`1px solid ${C.border}`, color:C.text }}/>
            </div>
            <div className="flex gap-2">
              <button onClick={()=>submitRequest('quote')} disabled={submitting || cart.length===0}
                className="flex-1 py-3 rounded-xl text-sm font-black transition-all active:scale-95 disabled:opacity-50"
                style={{ background:'transparent', border:`1.5px solid ${C.gold}`, color:C.gold }}>
                {isRtl?'طلب عرض سعر':'Request a Quote'}
              </button>
              <button onClick={()=>submitRequest('order')} disabled={submitting || cart.length===0}
                className="flex-1 py-3 rounded-xl text-sm font-black transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                style={{ background:C.gold, color:C.btnTxt }}>
                {submitting && <Loader2 size={14} className="animate-spin"/>}
                {isRtl?'طلب القطع':'Request the Parts'}
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 'confirm' && (
        <div className="max-w-lg mx-auto text-center py-14 space-y-4">
          <CheckCircle2 size={48} style={{ color:'#22c55e' }} className="mx-auto"/>
          <div>
            <p className="font-black text-lg" style={{ color:C.text }}>{isRtl ? 'تم إرسال طلبك بنجاح' : 'Your request was sent'}</p>
            <p className="text-sm mt-1" style={{ color:C.muted }}>
              {confirmedType === 'quote'
                ? (isRtl ? 'سيتواصل معك فريقنا بعرض السعر قريباً' : "We'll get back to you with a quote soon")
                : (isRtl ? 'سيقوم فريقنا بمراجعة طلبك وتأكيد السعر قريباً' : "Our team will review your request and confirm the price soon")}
            </p>
          </div>
          <button onClick={goHome} className="px-6 py-2.5 rounded-xl text-sm font-bold" style={{ background:`${C.gold}15`, color:C.gold, border:`1px solid ${C.gold}30` }}>
            {isRtl ? '← الرئيسية' : 'Home →'}
          </button>
        </div>
      )}
    </div>
  );
}

function MyOrdersView({ lang, tr, isRtl, user, profile, onCountChange, theme, highlightJobNumber, highlightRequestNumber }) {
  const [tab, setTab]           = useState('active');
  const [appts, setAppts]       = useState([]);
  const [orders, setOrders]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [openVideoId, setOpenVideoId] = useState(null);
  const [carBrandsRef, setCarBrandsRef] = useState([]);
  const [carCatsRef, setCarCatsRef]     = useState([]);
  // Collapsed by default — with several orders on file, every one of them
  // used to render its full body (map, timeline, quotation, payment...) all
  // at once, making it hard to tell them apart at a glance. Only the id
  // being deep-linked to (see highlightJobNumber below) starts open.
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  // Discount-code redemption (see redeem_discount_code) — keyed by order id
  // since several decided-but-unpaid quotations can be open on this screen
  // at once, each with its own code input/result.
  const [discountInputs, setDiscountInputs] = useState({});
  const [discountBusyId, setDiscountBusyId] = useState(null);
  const [discountMsg, setDiscountMsg] = useState({});
  const seenIdsRef = useRef(new Set());
  // Scrolls to and highlights the job card a staff-shared signing link
  // pointed at (see App()'s highlightJobNumber/?jc= handling) — the ref
  // only ever attaches to the one matching card, and scrolledRef stops it
  // from re-scrolling on every later re-render once it's already happened.
  const highlightRef = useRef(null);
  const scrolledRef = useRef(false);
  useEffect(() => {
    if (!highlightJobNumber || scrolledRef.current || !highlightRef.current) return;
    highlightRef.current.scrollIntoView({ behavior:'smooth', block:'center' });
    scrolledRef.current = true;
  }, [highlightJobNumber, appts]);
  useEffect(() => {
    if (!highlightJobNumber) return;
    for (const a of appts) {
      const match = (a.job_cards || []).find(j => publishedJobCard(j)?.job_number === highlightJobNumber);
      if (match) { setExpandedOrderId(match.id); break; }
    }
  }, [highlightJobNumber, appts]);
  // Must stay above the `if (!user) return` below — a session dropping while
  // this view is mounted (auth listener firing setUser(null) without
  // changing page) would otherwise call fewer hooks on that re-render than
  // the previous one, which crashes the whole app to a blank screen.
  const [sigModal, setSigModal] = useState({ open:false, orderId:null });
  // Separate modal/flow from sigModal above — a phone rejection (staff
  // recorded it, not the customer) only ever needs a confirmation
  // signature on the rejection itself, never a fresh approve/reject pass
  // over the services (those are already decided).
  const [phoneRejectionSigModal, setPhoneRejectionSigModal] = useState({ open:false, orderId:null });
  const [payMethodModal, setPayMethodModal] = useState(null); // { orderId, types } | null
  const [partOrders, setPartOrders] = useState([]);
  const [payPartOrderModal, setPayPartOrderModal] = useState(null); // { partOrderId, amount, requestNumber } | null
  const [viewPartOrder, setViewPartOrder] = useState(null); // the tapped part_orders row, or null
  // Carried in from PublicPartOrderView's "Approve & Pay" button once the
  // customer logs in — same spirit as highlightJobNumber above, but opens
  // the part-order detail modal instead of expanding a job-card order.
  const partOrderOpenedRef = useRef(false);
  useEffect(() => {
    if (!highlightRequestNumber || partOrderOpenedRef.current) return;
    const match = partOrders.find(po => po.request_number === highlightRequestNumber);
    if (match) { setViewPartOrder(match); partOrderOpenedRef.current = true; }
  }, [highlightRequestNumber, partOrders]);
  // viewPartOrder is a snapshot taken at the moment it was opened — without
  // this, a staff-side tracking_stage/status change while the modal is
  // already open would only show up the next time it's reopened, same gap
  // the mobile app's own live subscription just closed.
  useEffect(() => {
    if (!viewPartOrder) return;
    const fresh = partOrders.find(po => po.id === viewPartOrder.id);
    if (fresh && fresh !== viewPartOrder) setViewPartOrder(fresh);
  }, [partOrders, viewPartOrder]);
  const [serviceSelections, setServiceSelections] = useState({}); // { [orderId]: { [serviceKey]: boolean } }
  // Collapsed by default once a service is approved — only its priority,
  // title and final price show until this is toggled open, so an order with
  // several already-approved services doesn't bury the one still awaiting a
  // decision under a wall of line items. { [orderId]: { [serviceKey]: boolean } }
  const [expandedApproved, setExpandedApproved] = useState({});
  const toggleApprovedExpanded = (orderId, key) => setExpandedApproved(prev => ({
    ...prev, [orderId]: { ...(prev[orderId]||{}), [key]: !prev[orderId]?.[key] },
  }));
  // Booking a date/time for a quote-only request the customer just approved —
  // the service decisions and quotation are already locked in, this only
  // needs a date/time, then flips the (already-existing) job card straight
  // to Confirmed instead of staff having to do it manually.
  const [bookingAppt, setBookingAppt] = useState(null);
  const [bookingJcId, setBookingJcId] = useState(null);
  const [bookDate, setBookDate] = useState('');
  const [bookTimeKey, setBookTimeKey] = useState('');
  const [bookTimeSlots, setBookTimeSlots] = useState([]);
  const [bookSlotCounts, setBookSlotCounts] = useState({});
  const [bookBlockedWarning, setBookBlockedWarning] = useState('');
  const [loadingBookSlots, setLoadingBookSlots] = useState(false);
  const [confirmingBooking, setConfirmingBooking] = useState(false);

  useEffect(() => {
    supabase.from('car_brands').select('id,name_ar,name_en').then(({ data }) => setCarBrandsRef(data || []));
    supabase.from('car_categories').select('id,name_ar,name_en').then(({ data }) => setCarCatsRef(data || []));
  }, []);

  const APPT_ST = {
    pending:     { label:tr.apptPending,     bg:'rgba(138,21,56,0.18)',   text:'#8A1538' },
    confirmed:   { label:tr.apptConfirmed,   bg:'rgba(59,130,246,0.15)',  text:'#60a5fa' },
    in_progress: { label:tr.apptInProgress,  bg:'rgba(249,115,22,0.15)',  text:'#f97316' },
    completed:   { label:tr.apptCompleted,   bg:'rgba(34,197,94,0.15)',   text:'#22c55e' },
    cancelled:   { label:tr.apptCancelled,   bg:'rgba(239,68,68,0.15)',   text:'#ef4444' },
  };
  const ORDER_ST = {
    draft:     { label:tr.ordStDraft,     bg:'rgba(100,116,139,0.2)', text:'#94a3b8' },
    pending:   { label:tr.ordStPending,   bg:'rgba(59,130,246,0.15)', text:'#60a5fa' },
    sourcing:  { label:tr.ordStSourcing,  bg:'rgba(234,179,8,0.15)',  text:'#eab308' },
    ready:     { label:tr.ordStReady,     bg:'rgba(34,197,94,0.15)',  text:'#22c55e' },
    delivered: { label:tr.ordStDelivered, bg:'rgba(168,85,247,0.15)', text:'#a855f7' },
    cancelled: { label:tr.ordStCancelled, bg:'rgba(239,68,68,0.15)',  text:'#ef4444' },
  };
  const PART_ORDER_ST = {
    pending:          { label: isRtl ? 'قيد المراجعة' : 'Pending review',      bg:'rgba(59,130,246,0.15)',  text:'#60a5fa' },
    reviewing:        { label: isRtl ? 'قيد المراجعة' : 'Under review',        bg:'rgba(59,130,246,0.15)',  text:'#60a5fa' },
    priced:           { label: isRtl ? 'تم تحديد السعر' : 'Price set',         bg:'rgba(234,179,8,0.15)',   text:'#eab308' },
    awaiting_payment: { label: isRtl ? 'بانتظار الدفع' : 'Awaiting payment',   bg:'rgba(234,179,8,0.15)',   text:'#eab308' },
    paid:             { label: isRtl ? 'تم الدفع' : 'Paid',                    bg:'rgba(34,197,94,0.15)',   text:'#22c55e' },
    sourcing:         { label: isRtl ? 'جاري التجهيز' : 'Sourcing',            bg:'rgba(249,115,22,0.15)',  text:'#f97316' },
    ready:            { label: isRtl ? 'جاهزة للاستلام' : 'Ready',             bg:'rgba(34,197,94,0.15)',   text:'#22c55e' },
    delivered:        { label: isRtl ? 'تم التسليم' : 'Delivered',             bg:'rgba(168,85,247,0.15)',  text:'#a855f7' },
    cancelled:        { label: isRtl ? 'ملغي' : 'Cancelled',                   bg:'rgba(239,68,68,0.15)',   text:'#ef4444' },
    declined:         { label: isRtl ? 'مرفوض' : 'Declined',                   bg:'rgba(239,68,68,0.15)',   text:'#ef4444' },
  };

  const loadPartOrders = async () => {
    if (!user) return;
    const { data } = await supabase.from('part_orders')
      .select('*, part_order_payments(*), part_order_items(*)')
      .eq('profile_id', user.id)
      .order('created_at', { ascending: false });
    setPartOrders(data || []);
  };

  const loadData = async () => {
    if (!user) { setLoading(false); return; }
    loadPartOrders();
    const { data: apptData } = await supabase.from('appointments')
      .select('*, cars(car_type, car_category, production_year, plate_number, chassis_number, registration_image_url, registration_image_url_2), job_cards(id, job_number, job_status, status_history, invoice_ready, closed_at, customer_complaints, work_done, general_notes, mileage_in, mileage_out, reception_video_url, reception_videos, workshop_notes_videos, computer_scan_urls, customer_snapshot, pickup_tracking_active, return_tracking_active, pickup_driver_id, return_driver_id, is_parts_only, source_part_order_id)')
      .eq('profile_id', user.id)
      .order('appointment_date', { ascending: false });
    setAppts(apptData || []);
    if (apptData?.length) {
      const ids = apptData.map(a => a.id);
      const { data: ordData } = await supabase
        .from('orders').select('*, order_items(*), payments(*), wallet_transactions(amount, status, type)')
        .in('appointment_id', ids).order('created_at', { ascending: false });
      const loaded = ordData || [];
      // order_items has no reliable storage order of its own (an in-place
      // update on one row can relocate it in Postgres's heap) — sort
      // explicitly by sort_order so services show in the order staff added
      // them, same as sndk-admin's own quotation editor.
      loaded.forEach(o => { if (o.order_items) o.order_items = [...o.order_items].sort((a,b) => (a.sort_order ?? 1e9) - (b.sort_order ?? 1e9)); });
      setOrders(loaded);
      // init seen set with already-known ids (no notification for existing on first load)
      if (seenIdsRef.current.size === 0) {
        loaded.filter(o => o.sent_to_customer).forEach(o => seenIdsRef.current.add(o.id));
      }
      // auto-switch to orders tab if there are any active orders
      if (loaded.some(o => o.sent_to_customer)) setTab('active');
      const pending = loaded.filter(o => o.sent_to_customer && hasUndecidedService(o)).length;
      onCountChange?.(pending);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    setLoading(true);
    requestNotifPerm();
    loadData();
  }, [user]);

  // redeem_discount_code already refuses a closed/already-discounted/
  // fully-paid order, or an invalid/used/expired code — this just turns
  // each of those into the right Arabic/English message and, on success,
  // reloads so Paid/Remaining/Total reflect the new discount immediately.
  const redeemDiscountCode = async (orderId) => {
    const code = (discountInputs[orderId] || '').trim();
    if (!code || discountBusyId) return;
    setDiscountBusyId(orderId);
    setDiscountMsg(m => ({ ...m, [orderId]: null }));
    const { data, error } = await supabase.rpc('redeem_discount_code', { p_order_id: orderId, p_code: code });
    setDiscountBusyId(null);
    if (error) {
      const text = error.message?.includes('invalid_code') ? (isRtl?'الكود غير صحيح':'Invalid code')
        : error.message?.includes('already_redeemed') ? (isRtl?'تم استخدام هذا الكود من قبل':'This code has already been used')
        : error.message?.includes('expired') ? (isRtl?'انتهت صلاحية هذا الكود':'This code has expired')
        : error.message?.includes('already_paid') ? (isRtl?'تم دفع هذا الطلب بالكامل بالفعل':'This has already been paid in full')
        : error.message?.includes('order_already_discounted') ? (isRtl?'تم تطبيق خصم على هذا الطلب بالفعل':'A discount is already applied to this')
        : (isRtl?'حدث خطأ، حاول مرة أخرى':'Something went wrong, please try again');
      setDiscountMsg(m => ({ ...m, [orderId]: { type:'error', text } }));
      return;
    }
    const giftText = data.referrer_name
      ? (isRtl ? ` — هدية من صديقك ${data.referrer_name} 🎁` : ` — a gift from your friend ${data.referrer_name} 🎁`)
      : '';
    setDiscountMsg(m => ({ ...m, [orderId]: { type:'success', text: (isRtl ? `تم تفعيل كود ${data.code} — خصم ${data.discount_pct}%${giftText}! 🎉` : `Code ${data.code} activated — ${data.discount_pct}% discount applied${giftText}! 🎉`) } }));
    setDiscountInputs(m => ({ ...m, [orderId]: '' }));
    loadData();
  };

  // Checks for newly-sent quotations (and merges any other live order
  // change) — used to run on a 20s poll, now fired the moment staff
  // actually change something instead.
  const checkForNewQuotations = async () => {
    if (!user) return;
    const { data: apptData } = await supabase.from('appointments')
      .select('id').eq('profile_id', user.id);
    if (!apptData?.length) return;
    const ids = apptData.map(a => a.id);
    const { data: ordData } = await supabase.from('orders')
      .select('*, order_items(*), payments(*)')
      .in('appointment_id', ids)
      .eq('sent_to_customer', true);
    if (!ordData) return;
    ordData.forEach(o => { if (o.order_items) o.order_items = [...o.order_items].sort((a,b) => (a.sort_order ?? 1e9) - (b.sort_order ?? 1e9)); });
    // detect newly sent quotations
    ordData.forEach(o => {
      if (!seenIdsRef.current.has(o.id)) {
        seenIdsRef.current.add(o.id);
        showBrowserNotif(
          isRtl ? '📋 وصلك عرض سعر جديد!' : '📋 New Quotation!',
          isRtl ? 'راجع الطلبات وأعطِ موافقتك على عرض السعر.' : 'Check your orders and approve the quotation.'
        );
      }
    });
    setOrders(prev => {
      const updated = [...prev];
      ordData.forEach(newOrd => {
        const idx = updated.findIndex(o => o.id === newOrd.id);
        if (idx >= 0) updated[idx] = newOrd; else updated.push(newOrd);
      });
      return updated;
    });
    const pending = ordData.filter(o => hasUndecidedService(o)).length;
    onCountChange?.(pending);
  };
  useLiveTables(['orders'], checkForNewQuotations, !!user);
  useLiveTables(['appointments', 'job_cards', 'part_orders', 'part_order_payments', 'part_order_items', 'order_items', 'payments', 'wallet_transactions'], loadData, !!user);

  const serviceKeysOf = (order) => {
    const seen = new Set();
    const keys = [];
    (order?.order_items || []).forEach(i => {
      const key = i.service_name?.group_id || i.service_name?.ar || i.service_name?.en;
      if (key && !seen.has(key)) { seen.add(key); keys.push(key); }
    });
    return keys;
  };
  // Same "fresh work to decide on" rule the Confirm & Sign button below
  // uses: an order with no per-service breakdown at all falls back to the
  // plain order-level flags, but one that DOES have services is pending
  // whenever any of them still lacks a locked-in decision — not just when
  // the order was never decided at all. Without this, staff sending an
  // additional quotation after the customer already approved an earlier
  // round left the new services silently invisible to the pending-count
  // badge, even though the customer still had something to act on.
  const hasUndecidedService = (order) => {
    const keys = serviceKeysOf(order);
    if (keys.length === 0) return !order?.customer_approved && !order?.customer_rejected;
    return keys.some(k => !order?.service_decisions?.[k]);
  };

  // Live total of only the services the customer has checked (or, once a
  // decision is locked in, only the ones actually approved) — items with no
  // service group (general/unspecified) always count, since there's no
  // checkbox for them to opt out with. Pass itemType ('part'|'labor') to
  // narrow it to just that column's payment row.
  // Flat discounts stored on the order (staff extra discount + the customer's
  // discount code) — spread proportionally across parts/labor, same as the
  // admin and the payment functions do.
  const orderFlatDiscount = (order) => Number(order?.extra_discount_amount || 0) + Number(order?.code_discount_amount || 0);
  const selectedQuotationTotal = (order, itemType = null) => {
    const allItems = rawSelectedItemsTotal(order, null);
    const flat = Math.min(orderFlatDiscount(order), allItems);
    const keep = allItems > 0 ? 1 - flat / allItems : 1;
    if (itemType) return rawSelectedItemsTotal(order, itemType) * keep;
    const pickupTowingAmount = (order?.towing_required && order?.pickup_method === 'flatbed') ? Number(order?.flatbed_price || 0) : 0;
    const returnTowingAmount = (order?.return_towing_required && order?.return_pickup_method === 'flatbed') ? Number(order?.return_flatbed_price || 0) : 0;
    return allItems * keep + pickupTowingAmount + returnTowingAmount;
  };
  const rawSelectedItemsTotal = (order, itemType = null) => {
    const itemsTotal = (order?.order_items || [])
      .filter(it => it.visible_to_customer !== false && (!itemType || it.item_type === itemType))
      .reduce((sum, it) => {
        const lt = Number(it.sell_price||0) * Number(it.quantity||1) * (1 - Math.min(Number(it.discount_pct||0),100)/100);
        const key = it.service_name?.group_id || it.service_name?.ar || it.service_name?.en;
        if (!key) return sum + lt;
        // A service already decided in a previous round (staff sent an
        // additional quotation later) uses its locked-in decision; a new,
        // not-yet-decided one uses whatever the customer has picked live.
        const locked = !!order?.service_decisions?.[key];
        const included = locked ? order.service_decisions[key] === 'approved' : isServiceSelected(order.id, key);
        return included ? sum + lt : sum;
      }, 0);
    // The flatbed fee (if any) folds into the overall total — but only the
    // grand total, never the per-type ('part'/'labor') breakdown it's asked
    // for elsewhere, since towing is neither.
    return itemsTotal;
  };
  // Same inclusion rule as selectedQuotationTotal above, but sums the
  // discount amount taken off each included line instead of its net total.
  const selectedQuotationDiscount = (order) => (order?.order_items || [])
    .filter(it => it.visible_to_customer !== false)
    .reduce((sum, it) => {
      const discountAmt = Number(it.sell_price||0) * Number(it.quantity||1) * Math.min(Number(it.discount_pct||0),100)/100;
      const key = it.service_name?.group_id || it.service_name?.ar || it.service_name?.en;
      if (!key) return sum + discountAmt;
      const locked = !!order?.service_decisions?.[key];
      const included = locked ? order.service_decisions[key] === 'approved' : isServiceSelected(order.id, key);
      return included ? sum + discountAmt : sum;
    }, 0);

  // Each service needs an explicit 'approved' or 'rejected' decision — no
  // implicit default — so "Confirm & Sign" can require every service to be
  // decided before it's even clickable, instead of silently treating
  // whatever wasn't checked as rejected.
  const setServiceDecision = (orderId, key, decision) => {
    setServiceSelections(prev => ({ ...prev, [orderId]: { ...(prev[orderId]||{}), [key]: decision } }));
  };
  const setAllServiceSelection = (orderId, decision) => {
    const order = orders.find(o => o.id === orderId);
    const allKeys = serviceKeysOf(order);
    setServiceSelections(prev => ({ ...prev, [orderId]: Object.fromEntries(allKeys.map(k=>[k,decision])) }));
  };
  const getServiceDecision = (orderId, key) => serviceSelections[orderId]?.[key]; // undefined | 'approved' | 'rejected'
  const isServiceSelected  = (orderId, key) => getServiceDecision(orderId, key) === 'approved';
  // Only services not already locked in from a previous round need a fresh
  // local decision — this is what lets staff send an additional quotation
  // later without re-asking about services the customer already settled.
  const undecidedServiceKeys = (orderId) => {
    const order = orders.find(o => o.id === orderId);
    return serviceKeysOf(order).filter(k => !order?.service_decisions?.[k]);
  };
  const allServicesDecided = (orderId) => {
    const undecided = undecidedServiceKeys(orderId);
    if (undecided.length === 0) return true;
    return undecided.every(k => getServiceDecision(orderId, k) !== undefined);
  };

  const [choosingPickup, setChoosingPickup] = useState(null); // orderId currently saving
  // 'team' is free and final the moment it's picked; 'flatbed' just records
  // intent — staff still has to set flatbed_price before there's anything
  // to pay. Written straight onto the order, same defense-in-depth ownership
  // check every other direct customer write in this view already does.
  const choosePickupMethod = async (order, method) => {
    setChoosingPickup(order.id);
    const { data: apptCheck } = await supabase.from('appointments').select('id').eq('id', order.appointment_id).eq('profile_id', user.id).maybeSingle();
    if (!apptCheck) {
      alert(isRtl ? 'حدث خطأ — لا يمكن التحقق من ملكية هذا الطلب' : 'Something went wrong — could not verify ownership of this order');
      setChoosingPickup(null);
      return;
    }
    const { error } = await supabase.from('orders').update({ pickup_method: method }).eq('id', order.id);
    setChoosingPickup(null);
    if (error) { alert((isRtl?'خطأ: ':'Error: ') + error.message); return; }
    setOrders(prev => prev.map(o => o.id === order.id ? { ...o, pickup_method: method } : o));
  };

  const approveWithSignature = async (sigData, sigName, wantsOldParts) => {
    const orderId = sigModal.orderId;
    if (!orderId) return;
    const now = new Date().toISOString();
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    // orders has no profile_id column of its own (only via appointment_id) —
    // this is a re-pricing write, so re-verify ownership through the linked
    // appointment as a defense-in-depth check independent of RLS.
    const { data: apptCheck } = await supabase.from('appointments').select('id').eq('id', order.appointment_id).eq('profile_id', user.id).maybeSingle();
    if (!apptCheck) {
      alert(isRtl ? 'حدث خطأ — لا يمكن التحقق من ملكية هذا الطلب' : 'Something went wrong — could not verify ownership of this order');
      return;
    }
    const serviceKeys = serviceKeysOf(order);
    const selection = serviceSelections[orderId] || {};
    // Services already decided in an earlier round (order.service_decisions)
    // stay exactly as they were — only the ones the customer just picked in
    // this round get written, so an additional quotation sent later never
    // re-litigates work already approved and done.
    const decisions = { ...(order.service_decisions || {}) };
    serviceKeys.forEach(key => {
      if (decisions[key]) return;
      decisions[key] = selection[key] === 'approved' ? 'approved' : 'rejected';
    });
    const approvedCount = Object.values(decisions).filter(d => d === 'approved').length;
    // A quotation with no service groups (legacy / general-only) is a simple whole-order approval
    const isApproved = serviceKeys.length === 0 ? true : approvedCount > 0;
    const isRejected = serviceKeys.length === 0 ? false : approvedCount === 0;

    // Re-price the order to only what was actually approved (plus any
    // general/ungrouped items, which have no checkbox to reject) — otherwise
    // the payment request RPC would still bill for rejected services since it
    // reads these columns directly.
    const lineTotal = it => Number(it.sell_price||0) * Number(it.quantity||1) * (1 - Math.min(Number(it.discount_pct||0),100)/100);
    const approvedItems = (order.order_items || []).filter(it => {
      if (it.visible_to_customer === false) return false;
      const key = it.service_name?.group_id || it.service_name?.ar || it.service_name?.en;
      return !key || decisions[key] === 'approved';
    });
    const newPartsTotal = approvedItems.filter(it => it.item_type === 'part').reduce((s,it) => s + lineTotal(it), 0);
    const newLaborTotal = approvedItems.filter(it => it.item_type === 'labor').reduce((s,it) => s + lineTotal(it), 0);

    // The moment the customer approves, parts status moves on its own from
    // "awaiting customer approval" to "preparing parts" — only if it's still
    // sitting at 'pending', so it never steps on progress staff already made.
    const autoPartsStatus = (isApproved && order.status === 'pending') ? { status: 'sourcing', parts_status_at: now } : {};
    // A second (or later) approval round must not silently erase the
    // previous one's signature — snapshot whatever's currently in the
    // "live" columns into history before this round overwrites them. Those
    // live columns keep holding only the LATEST round on purpose: every
    // print/PDF/live view that already reads them needs no changes to keep
    // showing just the latest signature; staff see the full history separately.
    const hadPriorRound = !!order.approved_at;
    const newApprovalHistory = hadPriorRound
      ? [...(order.approval_history || []), {
          approved_at: order.approved_at, customer_approved: order.customer_approved, customer_rejected: order.customer_rejected,
          service_decisions: order.service_decisions, signature_data: order.signature_data, signed_by: order.signed_by,
          wants_old_parts: order.wants_old_parts, total_parts_price: order.total_parts_price, total_labor_price: order.total_labor_price,
        }]
      : (order.approval_history || []);
    // One write, not two — the decision/totals and the signature used to be
    // two separate sequential .update() calls. If the second (signature)
    // call ever failed on its own — a dropped connection right after the
    // first succeeded, routine on mobile data — the order was left
    // permanently "approved" with every service_decisions key already
    // locked in, but no valid signature on file at all, and no way back in
    // (the confirm button only shows while something's still undecided).
    // A single update makes that impossible: either the whole round lands
    // together, or none of it does.
    const localSig = {};
    if (sigData) localSig.signature_data = sigData;
    if (sigName) localSig.signed_by = sigName;
    const { error: submitErr } = await supabase.from('orders').update({
      customer_approved: isApproved, customer_rejected: isRejected, approved_at: now,
      service_decisions: decisions,
      total_parts_price: newPartsTotal, total_labor_price: newLaborTotal,
      approval_history: newApprovalHistory,
      ...localSig,
      // Only meaningful when this round actually had part items — the
      // signature modal only asks the question (and passes non-null) then.
      ...(wantsOldParts !== null && wantsOldParts !== undefined ? { wants_old_parts: wantsOldParts } : {}),
      ...autoPartsStatus,
    }).eq('id', orderId);
    if (submitErr) {
      alert(isRtl ? 'خطأ في حفظ القرار: ' + submitErr.message : 'Error saving decision: ' + submitErr.message);
      return;
    }

    setOrders(prev => prev.map(o => o.id === orderId
      ? { ...o, customer_approved:isApproved, customer_rejected:isRejected, approved_at:now, service_decisions:decisions,
          total_parts_price:newPartsTotal, total_labor_price:newLaborTotal, approval_history:newApprovalHistory,
          ...(wantsOldParts !== null && wantsOldParts !== undefined ? { wants_old_parts: wantsOldParts } : {}),
          ...autoPartsStatus,
          ...localSig }
      : o
    ));
    setSigModal({ open:false, orderId:null });

    if (isApproved) {
      const linkedAppt = appts.find(a => a.id === order.appointment_id);
      const linkedJc = order.job_card_id
        ? linkedAppt?.job_cards?.find(j => j.id === order.job_card_id)
        : linkedAppt?.job_cards?.[0];
      const jobNumber = linkedJc?.job_number;
      // 'clever-endpoint' is the notify-staff Edge Function's actual deployed slug
      // (auto-assigned by the Supabase dashboard's "Via Editor" flow, doesn't match its display name).
      // Fire-and-forget — approving the quotation must never hang or fail because a
      // staff notification is slow/broken. Still logged, not silently swallowed.
      supabase.functions.invoke('clever-endpoint', {
        body: { event: 'quotation_approved', jobNumber, customerName: profile?.full_name },
      }).then(({ error: notifyErr }) => { if (notifyErr) console.error('notify-staff failed:', notifyErr); })
        .catch((notifyErr) => console.error('notify-staff failed:', notifyErr));
    }
  };

  // Confirms a staff-recorded phone rejection — only ever shown when the car
  // was already in our custody (car_received or later) at rejection time, so
  // this is purely a confirmation signature on a decision already made, not
  // a fresh approve/reject pass; service_decisions/customer_rejected are
  // left untouched.
  const signPhoneRejection = async (sigData, sigName) => {
    const orderId = phoneRejectionSigModal.orderId;
    if (!orderId) return;
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    const { data: apptCheck } = await supabase.from('appointments').select('id').eq('id', order.appointment_id).eq('profile_id', user.id).maybeSingle();
    if (!apptCheck) {
      alert(isRtl ? 'حدث خطأ — لا يمكن التحقق من ملكية هذا الطلب' : 'Something went wrong — could not verify ownership of this order');
      return;
    }
    const now = new Date().toISOString();
    const update = { phone_rejection_signed_at: now };
    if (sigData) update.phone_rejection_signature_data = sigData;
    if (sigName) update.phone_rejection_signed_by = sigName;
    const { error } = await supabase.from('orders').update(update).eq('id', orderId);
    if (error) {
      alert(isRtl ? 'خطأ في حفظ التوقيع: ' + error.message : 'Error saving signature: ' + error.message);
      return;
    }
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, ...update } : o));
    setPhoneRejectionSigModal({ open:false, orderId:null });
  };

  const cancelAppt = async (appt) => {
    if (!window.confirm(tr.apptCancelConfirm)) return;
    setCancellingId(appt.id);
    const { error } = await supabase.from('appointments').update({
      status: 'cancelled',
      cancelled_at: new Date().toISOString(),
      cancelled_by: 'customer',
    }).eq('id', appt.id).eq('profile_id', user.id);
    if (error) { alert(isRtl ? 'خطأ: ' + error.message : 'Error: ' + error.message); }
    else { setAppts(prev => prev.map(a => a.id === appt.id ? { ...a, status: 'cancelled' } : a)); }
    setCancellingId(null);
  };

  // Loads once when the booking modal opens — kept above the `if (!user)`
  // guard below for the same rules-of-hooks reason as sigModal/serviceSelections.
  useEffect(() => {
    if (!bookingAppt) return;
    supabase.from('time_slots').select('*').eq('is_active', true).order('sort_order').order('slot_key')
      .then(({ data }) => setBookTimeSlots(data || []));
  }, [bookingAppt?.id]);

  useEffect(() => {
    if (!bookingAppt || !bookDate) { setBookSlotCounts({}); setBookBlockedWarning(''); return; }
    let cancelled = false;
    setLoadingBookSlots(true);
    (async () => {
      const { data: blocked } = await supabase.from('blocked_dates').select('reason').eq('blocked_date', bookDate).maybeSingle();
      if (cancelled) return;
      if (blocked) {
        setBookBlockedWarning(blocked.reason || (isRtl?'هذا اليوم غير متاح للحجز':'This day is not available for booking'));
        setBookTimeKey('');
        setLoadingBookSlots(false);
        return;
      }
      setBookBlockedWarning('');
      const { data: counts } = await supabase.rpc('get_slot_availability', { p_date: bookDate });
      if (cancelled) return;
      const map = {};
      (counts||[]).forEach(c => { map[c.appointment_time] = Number(c.booked_count)||0; });
      setBookSlotCounts(map);
      setLoadingBookSlots(false);
    })();
    return () => { cancelled = true; };
  }, [bookingAppt?.id, bookDate]);

  const confirmBooking = async () => {
    if (!bookingAppt || !bookDate || !bookTimeKey) return;
    if (bookDate < qatarTodayStr() || isSlotTooSoon(bookDate, bookTimeKey)) { alert(SLOT_TOO_SOON_MSG(isRtl)); return; }
    setConfirmingBooking(true);
    // Re-check right before writing — bookSlotCounts/bookBlockedWarning were
    // only fetched once when the date was picked, which could've been
    // minutes ago (same race the main booking flow's ReviewStep.submit()
    // already guards against).
    const { data: blocked } = await supabase.from('blocked_dates').select('id').eq('blocked_date', bookDate).maybeSingle();
    if (blocked) {
      alert(isRtl ? 'هذا اليوم لم يعد متاحًا للحجز — من فضلك اختر يوماً آخر' : 'This day is no longer available for booking — please pick another day');
      setConfirmingBooking(false);
      return;
    }
    const slotDef = bookTimeSlots.find(s => s.slot_key === bookTimeKey);
    const { data: counts } = await supabase.rpc('get_slot_availability', { p_date: bookDate });
    const bookedCount = Number((counts||[]).find(c => c.appointment_time === bookTimeKey)?.booked_count) || 0;
    if (slotDef && bookedCount >= slotDef.capacity) {
      alert(isRtl ? 'هذا الموعد امتلأ للتو — من فضلك اختر موعداً آخر' : 'This time slot just filled up — please pick another time');
      setConfirmingBooking(false);
      return;
    }
    const nowIso = new Date().toISOString();
    const { error: apptErr } = await supabase.from('appointments').update({
      appointment_date: bookDate, appointment_time: bookTimeKey, is_quote_request: false,
    }).eq('id', bookingAppt.id).eq('profile_id', user.id);
    if (apptErr) {
      alert(apptErr.message?.includes('slot_too_soon') ? SLOT_TOO_SOON_MSG(isRtl) : (isRtl ? 'خطأ في الحجز: ' : 'Booking error: ') + apptErr.message);
      setConfirmingBooking(false);
      return;
    }
    const jc = (bookingJcId && bookingAppt.job_cards?.find(j => j.id === bookingJcId)) || bookingAppt.job_cards?.[0];
    if (jc && jc.job_status === 'waiting') {
      const nextHistory = [...(Array.isArray(jc.status_history) ? jc.status_history : []), { status:'confirmed', at: nowIso }];
      const snapshot = { ...(jc.customer_snapshot || {}), job_status:'confirmed', status_history: nextHistory, published_at: nowIso };
      const { error: jcErr } = await supabase.from('job_cards').update({
        job_status: 'confirmed', status_history: nextHistory, customer_snapshot: snapshot, updated_at: nowIso,
      }).eq('id', jc.id).eq('profile_id', user.id);
      if (jcErr) {
        // The appointment date/time is already saved at this point — don't leave
        // the customer stuck with no explanation just because the status flip
        // (a smaller, recoverable detail) failed.
        alert(isRtl ? 'تم حجز الموعد، لكن تعذّر تحديث حالة أمر الشغل تلقائيًا — سيتولى فريقنا تأكيدها' : 'Your appointment is booked, but the job card status could not update automatically — our team will confirm it shortly');
      }
    }
    setBookingAppt(null); setBookingJcId(null); setBookDate(''); setBookTimeKey('');
    setConfirmingBooking(false);
    await loadData();
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-6">
        <Lock size={44} style={{ color:C.gold, opacity:0.4 }}/>
        <p className="text-lg font-semibold text-center" style={{ color:C.muted }}>{tr.ordSignIn}</p>
      </div>
    );
  }

  const apptMap       = Object.fromEntries(appts.map(a => [a.id, a]));
  const orderByApptId = Object.fromEntries(orders.map(o => [o.appointment_id, o]));
  // Once an appointment can carry two independent job_cards rows (a
  // parts-only one plus a separately-opened car job, both created this way
  // on purpose), the quotation tied to each one has its own job_card_id —
  // falling back to the appointment-wide lookup above only when there's
  // truly just one job card on file, so we never guess which of two orders
  // belongs to which card.
  const orderByJobCardId = Object.fromEntries(orders.filter(o => o.job_card_id).map(o => [o.job_card_id, o]));
  const relOrdForRow = (a, jcRaw) => orderByJobCardId[jcRaw.id] ?? ((a.job_cards?.length || 0) <= 1 ? orderByApptId[a.id] : undefined);

  // Hoisted so the "الحالية"/"الملغية" tabs can stack all three kinds of
  // request (appointments awaiting reception, ones with an active job card,
  // and spare-parts requests) as one combined feed under just two tabs,
  // and so a single shared empty-state can tell when literally nothing
  // in any of the three is left to show.
  const noJcAppts        = appts.filter(a => !a.job_cards?.length && a.status !== 'cancelled');
  // One row per job_cards row, not per appointment — an appointment with a
  // parts-only job card AND a separately-opened car job card must render as
  // two distinct cards, not just whichever one happened to be job_cards[0].
  const jcRows           = appts.flatMap(a => (a.job_cards || []).map(jcRaw => ({ a, jcRaw })))
    .filter(({ a, jcRaw }) => !jcRaw.closed_at && a.status !== 'cancelled' && !rejectedAllOverride(relOrdForRow(a, jcRaw)));
  const cancelledAppts   = appts.filter(a => a.status === 'cancelled');
  const partOrderById = Object.fromEntries(partOrders.map(po => [po.id, po]));
  // A parts-only job card already shows its own source part_order's
  // request number/price/paid status inline (see linkedPO below) — without
  // this, the exact same request showed twice: once as this job card and
  // once as its own standalone "Spare Parts Request" card.
  const linkedPartOrderIds = new Set(
    jcRows.filter(({ jcRaw }) => jcRaw.is_parts_only && jcRaw.source_part_order_id)
      .map(({ jcRaw }) => jcRaw.source_part_order_id)
  );
  // 'delivered' is genuinely done, not just "not cancelled" — it used to
  // fall through to "active" by elimination and sit there forever with
  // nothing left to do. It isn't "cancelled" either; it moves to the car's
  // own maintenance history instead (ProfileView's loadCarHistory), same
  // destination a closed car-service job card already uses.
  const activePartOrders = partOrders.filter(po => !['cancelled','declined','delivered'].includes(po.status) && !linkedPartOrderIds.has(po.id));
  const cancelledPartOrders = partOrders.filter(po => ['cancelled','declined'].includes(po.status) && !linkedPartOrderIds.has(po.id));
  const activeIsEmpty    = noJcAppts.length === 0 && jcRows.length === 0 && activePartOrders.length === 0;
  const cancelledIsEmpty = cancelledAppts.length === 0 && cancelledPartOrders.length === 0;
  // Same catName-based category chip mobile shows — read off service_type
  // the same way parseServices already does for the service-name chips.
  const categoryOf = (a) => {
    const svcs = parseServices(a.service_type);
    if (!svcs) return null;
    const cats = Array.from(new Set(svcs.map(s => (typeof s==='string' ? null : s.catName)).filter(Boolean)));
    return cats.join(' · ') || null;
  };
  // Shared by both the active and cancelled spare-parts sections below —
  // same card either way, just fed from a different filtered array.
  const renderPartCard = (po, pi) => {
    const cc = CARD_BG_CYCLE[pi % 2];
    // Badge always takes the OTHER card color in the cycle, not a
    // status-specific color — guarantees contrast against the card's own
    // alternating gold/maroon background instead of sometimes blending in
    // (e.g. a yellow "Priced" badge on the gold card).
    const badgeC = CARD_BG_CYCLE[(pi + 1) % 2];
    const st = PART_ORDER_ST[po.status] || PART_ORDER_ST.pending;
    const items = sortPartItems(po.part_order_items, lang);
    // Once the customer has decided, a rejected item was never actually
    // billed — summing every item here regardless (as this used to) showed
    // a total bigger than what was really agreed to and charged, same
    // mismatch the approval/PDF views below already guard against.
    const billableItems = po.customer_approved_at ? items.filter(i => (po.item_decisions||{})[i.id] === 'approved') : items;
    const totalQuoted = billableItems.reduce((s,i)=>s+Number(i.quoted_sell_price||0)*Number(i.quantity||1), 0);
    const title = items.length > 1
      ? (isRtl ? `${items.length} قطع غيار` : `${items.length} spare parts`)
      : (items[0]?.part_snapshot?.name?.[lang] || items[0]?.part_snapshot?.name?.ar || '—');
    return (
      <button key={po.id} onClick={()=>setViewPartOrder(po)}
        className="w-full text-start rounded-2xl p-4 space-y-2 transition-all active:scale-[0.98]"
        style={{ background:cc.bg, border:`1px solid ${cc.fg}40` }}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <span className="inline-block text-[11px] font-bold px-2 py-0.5 rounded-full mb-1" style={{ background:'rgba(0,0,0,0.12)', color:cc.txt }}>
              {isRtl ? 'طلب قطع غيار' : 'Spare Parts Request'}
            </span>
            <p className="font-bold text-sm" style={{ color:cc.txt }}>{title}{items.length === 1 && <PartAltName name={items[0]?.part_snapshot?.name} lang={lang}/>}</p>
            <p className="text-xs mt-1 font-mono" style={{ color:cc.sub }}>{po.request_number}</p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-sm font-bold flex-shrink-0" style={{ background:badgeC.bg, color:badgeC.txt }}>{st.label}</span>
        </div>
        {totalQuoted > 0 && (
          <p className="text-base font-black" style={{ color:C.gold }}>{totalQuoted.toFixed(3)} {isRtl?'ر.ق':'QAR'}</p>
        )}
        {partsProgress(po) && (
          <div className="pt-1">
            <PartsProgressBar po={po} isRtl={isRtl} accent={cc.fg} text={cc.txt} muted={cc.sub} track={`${cc.txt}30`} compact/>
          </div>
        )}
        {['priced','awaiting_payment'].includes(po.status) && !po.customer_approved_at && totalQuoted > 0.01 && (
          <p className="text-xs font-bold" style={{ color:cc.fg }}>{isRtl ? '⚠ بانتظار موافقتك وتوقيعك' : '⚠ Awaiting your approval & signature'}</p>
        )}
        {po.payment_status === 'pending' && (
          <p className="text-xs font-semibold" style={{ color:'#eab308' }}>{isRtl ? 'بانتظار تأكيد الدفع من فريقنا' : 'Awaiting payment confirmation from our team'}</p>
        )}
      </button>
    );
  };

  return (
    <div className="p-4 md:p-8 space-y-5 max-w-3xl md:mx-auto">
      <h1 className="text-2xl font-black" style={{ color:C.gold }}>{tr.myOrders}</h1>

      {/* Tabs */}
      <div className="grid grid-cols-2 rounded-2xl overflow-hidden" style={{ border:`1px solid ${C.border}` }}>
        {[{ key:'active',    label: isRtl ? 'الحالية' : 'Active',                                          icon:Calendar },
          { key:'cancelled', label: isRtl ? 'المواعيد أو الطلبات الملغية' : 'Cancelled Appointments/Orders', icon:X }].map(item => (
          <button key={item.key} onClick={() => setTab(item.key)}
            className="flex items-center justify-center gap-2 py-3 text-base font-bold transition-all"
            style={tab===item.key
              ? { background:CARD_BG_CYCLE[0].bg, color:CARD_BG_CYCLE[0].txt }
              : { background:CARD_BG_CYCLE[1].bg, color:CARD_BG_CYCLE[1].txt }}>
            <item.icon size={14}/>{item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 gap-2" style={{ color:C.muted }}>
          <Loader2 size={20} className="animate-spin"/><span>{tr.ordLoading}</span>
        </div>
      ) : (
        <>
          {/* ── الحالية: كل شيء مدمج في تاب واحد (مواعيد بانتظار الاستقبال + طلبات جارية + قطع غيار) ── */}
          {tab==='active' && activeIsEmpty && (
            <div className="py-16 text-center space-y-2" style={{ color:C.muted }}>
              <Calendar size={44} className="mx-auto opacity-25"/>
              <p className="text-base">{isRtl ? 'لا توجد طلبات حالية' : 'No active requests'}</p>
            </div>
          )}
          {tab==='active' && noJcAppts.length > 0 && (() => {
            return (
              <div className="space-y-3">
                {noJcAppts.map((a, ai) => {
                  const cc  = CARD_BG_CYCLE[ai % 2];
                  const car = a.cars;
                  const st  = APPT_ST[a.status] || APPT_ST.pending;
                  return (
                    <div key={a.id} className="rounded-2xl p-4 space-y-3"
                      style={{ background:cc.bg, border:`1px solid ${a.status==='cancelled'?'rgba(239,68,68,0.4)':cc.fg+'40'}` }}>
                      {/* Service + status */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          {categoryOf(a) && (
                            <span className="inline-block text-[11px] font-bold px-2 py-0.5 rounded-full mb-1.5" style={{ background:`${C.gold}20`, color:C.gold }}>
                              {categoryOf(a)}
                            </span>
                          )}
                          {(() => {
                            const svcs = parseServices(a.service_type);
                            return svcs ? (
                              <div className="flex flex-wrap gap-1.5">
                                {svcs.map((s, i) => (
                                  <span key={i} className="text-sm font-semibold px-2.5 py-1 rounded-full"
                                    style={{ background:'rgba(0,0,0,0.12)', color:cc.txt, border:`1px solid ${cc.fg}40` }}>
                                    {s.name || s}
                                  </span>
                                ))}
                              </div>
                            ) : <p className="font-bold text-base" style={{ color:cc.txt }}>{a.service_type||'—'}</p>;
                          })()}
                          {car && (
                            <p className="text-sm mt-1.5 flex items-center gap-1.5" style={{ color:cc.sub }}>
                              <img key={car.id} src={carLogoUrlFor(car, carBrandsRef)} alt=""
                                onError={e => { e.target.style.display = 'none'; }}
                                className="w-6 h-6 object-contain flex-shrink-0"/>
                              {[carTypeLabel(car, carBrandsRef, lang), carCategoryLabel(car, carCatsRef, lang), car.production_year].filter(Boolean).join(' · ')}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-1 flex-shrink-0">
                          {a.is_quote_request && (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold" style={{ background:`${C.gold}20`, color:C.gold }}>
                              {isRtl ? '🏷️ طلب عرض سعر' : '🏷️ Quote request'}
                            </span>
                          )}
                          <span className="px-2.5 py-1 rounded-full text-sm font-bold"
                            style={{ background:st.bg, color:st.text }}>
                            {st.label}
                          </span>
                        </div>
                      </div>
                      {/* Date */}
                      {(a.appointment_date || a.appointment_time) && (
                        <div className="flex items-center gap-2 text-sm" style={{ color:cc.sub }}>
                          <Calendar size={11}/>
                          <span>{a.appointment_date}</span>
                          {a.appointment_time && <span style={{ color:cc.sub }}>· {a.appointment_time}</span>}
                        </div>
                      )}
                      {a.customer_notes && <p className="text-sm italic" style={{ color:cc.sub }}>{a.customer_notes}</p>}
                      {/* Cancel button (only if not cancelled and no job card) */}
                      {a.status !== 'cancelled' && a.status !== 'completed' && (
                        <div className="pt-1 flex flex-wrap gap-2">
                          {appointmentCalendarUrl(a, isRtl) && (
                            <a href={appointmentCalendarUrl(a, isRtl)}
                              className="flex items-center gap-1.5 text-sm font-bold px-3 py-1.5 rounded-xl border transition-all"
                              style={{ borderColor:`${cc.fg}55`, color:cc.fg, background:`${cc.fg}14` }}>
                              <CalendarPlus size={12}/>{isRtl ? 'إضافة الموعد للتقويم' : 'Add to Calendar'}
                            </a>
                          )}
                          <button onClick={() => cancelAppt(a)} disabled={cancellingId === a.id}
                            className="flex items-center gap-1.5 text-sm font-bold px-3 py-1.5 rounded-xl border transition-all disabled:opacity-50"
                            style={{ borderColor:'rgba(239,68,68,0.4)', color:'#ef4444', background:'rgba(239,68,68,0.12)' }}>
                            {cancellingId === a.id ? <Loader2 size={11} className="animate-spin"/> : <X size={11}/>}
                            {tr.apptCancelBtn}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })()}

          {/* ── الحالية (تابع): المواعيد اللي ليها أمر شغل ── */}
          {tab==='active' && jcRows.length > 0 && (() => {
            return (
              <div className="space-y-3">
                {jcRows.map(({ a, jcRaw }, ai) => {
                  const cc     = CARD_BG_CYCLE[1]; // always maroon
                  const jc     = publishedJobCard(jcRaw);
                  const car    = a.cars;
                  const relOrd = relOrdForRow(a, jcRaw);
                  // Merges this job card's header with its source spare-parts
                  // request (title, request number, price, paid status) —
                  // see linkedPartOrderIds above for why the request no
                  // longer also shows as its own separate card.
                  const linkedPO = jc.is_parts_only ? partOrderById[jc.source_part_order_id] : null;
                  const linkedPOItems = sortPartItems(linkedPO?.part_order_items, lang);
                  const linkedPODecisions = linkedPO?.item_decisions || {};
                  const linkedPOBillable = linkedPO?.customer_approved_at ? linkedPOItems.filter(i => linkedPODecisions[i.id]==='approved') : linkedPOItems;
                  const linkedPOTotal = linkedPOBillable.reduce((s,i)=>s+Number(i.quoted_sell_price||0)*Number(i.quantity||1), 0);
                  const linkedPOPaid = (linkedPO?.part_order_payments||[]).reduce((s,p)=>s+Number(p.amount||0),0);
                  const linkedPOTitle = linkedPOItems.length > 1
                    ? (isRtl ? `${linkedPOItems.length} قطع غيار` : `${linkedPOItems.length} spare parts`)
                    : (linkedPOItems[0]?.part_snapshot?.name?.[lang] || linkedPOItems[0]?.part_snapshot?.name?.ar || '—');
                  // Staff added "Car Registration Renewal" straight onto the job card
                  // (walk-in) instead of the customer booking it through the app's own
                  // renewal flow — there's a priced line item but no authorization on
                  // file yet, so it must be collected here before the order can be
                  // confirmed/paid, same two-step idea (authorization, then approve the
                  // amount) as the dedicated flow, just inline.
                  const needsRenewalAuth = !!relOrd?.sent_to_customer && !a.renewal_request?.authorization
                    && (relOrd.order_items || []).some(it => isRenewalServiceName(it.service_name));
                  // "Unavailable parts ordered" fully takes over as the
                  // displayed status (instead of showing alongside the
                  // normal job status) — it's a bigger deal than the other
                  // parts statuses, which stay as a badge next to it.
                  const partsOverride = relOrd?.status === 'unavailable';
                  const rejectedOverride = rejectedAllOverride(relOrd);
                  const jcColor = rejectedOverride ? REJECTED_ALL_COLOR : partsOverride ? PARTS_STATUS_COLOR.unavailable : (JC_STATUS_COLOR[jc.job_status] || '#94a3b8');
                  const jcLabel = rejectedOverride ? (isRtl ? REJECTED_ALL_LABEL.ar : REJECTED_ALL_LABEL.en) : partsOverride ? (isRtl ? PARTS_STATUS_LABEL.unavailable.ar : PARTS_STATUS_LABEL.unavailable.en) : (tr[jc.is_parts_only ? `jc_parts_${jc.job_status}` : `jc_${jc.job_status}`] || jc.job_status);
                  const isHighlighted = highlightJobNumber && jc.job_number === highlightJobNumber;
                  const isExpanded = expandedOrderId === jcRaw.id;
                  // Same per-service check the pending-count badge/Confirm
                  // button use — customer_approved/rejected alone can't tell
                  // a fully-decided order from one a staff follow-up
                  // quotation just added new, still-undecided services to.
                  const needsDecision = !!relOrd?.sent_to_customer && hasUndecidedService(relOrd);
                  return (
                    <div key={jcRaw.id} ref={isHighlighted ? highlightRef : null} className="rounded-2xl overflow-hidden"
                      style={{ background:cc.bg, border: isHighlighted ? `2px solid ${C.gold}` : `1px solid ${cc.fg}30`, boxShadow: isHighlighted ? `0 0 0 4px ${C.gold}30` : undefined }}>

                      {needsDecision && (
                        <button type="button" onClick={() => setExpandedOrderId(isExpanded ? null : jcRaw.id)}
                          className="mx-4 mt-3 mb-1.5 flex items-center gap-1.5 px-2.5 py-1 rounded-full w-fit"
                          style={{ background:'#ef4444' }}>
                          <AlertCircle size={13} style={{ color:'#fff' }}/>
                          <span className="text-[11px] font-bold" style={{ color:'#fff' }}>
                            {isRtl ? 'بانتظار موافقتك' : 'Needs your approval'}
                          </span>
                        </button>
                      )}

                      {/* ── Header — always visible; tap to expand/collapse everything
                          below (map, timeline, quotation, payment...), so several
                          orders can be told apart at a glance instead of each one
                          taking up a full screen of detail by default. ── */}
                      {/* Trimmed to just what's needed to tell orders apart at a
                          glance (car, date, status) — service names, the
                          complaint and staff notes moved into the expanded
                          body below instead of always showing here, so the
                          collapsed card stays compact regardless of how much
                          text those happen to contain (matches the mobile
                          app's compact card). */}
                      {/* Plain div, not a button — the "View Details" pill below is a
                          real <button> of its own now (in the chevron's old spot), and
                          a button can't nest inside a button. Clicking anywhere else on
                          the row still toggles too. */}
                      <div onClick={() => setExpandedOrderId(isExpanded ? null : jcRaw.id)}
                        className="w-full text-inherit px-4 py-3 flex items-center justify-between gap-3 transition-all cursor-pointer"
                        style={{ borderBottom: isExpanded ? `1px solid ${cc.div}` : 'none', textAlign: isRtl ? 'right' : 'left' }}>
                        <div className="flex-1 min-w-0">
                          {linkedPO ? (
                            <>
                              <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mb-1" style={{ background:'rgba(255,255,255,0.15)', color:'#fff' }}>
                                {isRtl ? 'طلب قطع غيار' : 'Spare Parts Request'}
                              </span>
                              <p className="text-sm font-bold" style={{ color:cc.txt }}>{linkedPOTitle}{linkedPOItems.length === 1 && <PartAltName name={linkedPOItems[0]?.part_snapshot?.name} lang={lang}/>}</p>
                              <p className="text-[11px] mt-0.5 font-mono" style={{ color:cc.sub }}>{linkedPO.request_number}</p>
                            </>
                          ) : (
                            <>
                              {categoryOf(a) && (
                                <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mb-1" style={{ background:'rgba(255,255,255,0.15)', color:'#fff' }}>
                                  {categoryOf(a)}
                                </span>
                              )}
                              {car && (
                                <p className="text-sm font-bold" style={{ color:cc.txt }}>
                                  {[carTypeLabel(car, carBrandsRef, lang), carCategoryLabel(car, carCatsRef, lang), car.production_year].filter(Boolean).join(' · ')}
                                </p>
                              )}
                              {a.appointment_date && (
                                <p className="text-[11px] mt-0.5 flex items-center gap-1" style={{ color:cc.sub }}>
                                  <Calendar size={9}/>{a.appointment_date}
                                </p>
                              )}
                            </>
                          )}
                          {linkedPO && linkedPOTotal > 0.001 && (
                            <p className="text-sm font-black mt-1" style={{ color:C.gold }}>{linkedPOTotal.toFixed(3)} {isRtl?'ر.ق':'QAR'}</p>
                          )}
                          {linkedPO && linkedPOPaid > 0.001 && (
                            <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mt-1" style={{ background:'rgba(34,197,94,0.25)', color:'#dcfce7' }}>
                              {isRtl ? 'تم الدفع' : 'Paid'}: {linkedPOPaid.toFixed(3)}
                            </span>
                          )}
                        </div>
                        {/* Job status + number */}
                        <div className="flex flex-col items-end gap-1 flex-shrink-0">
                          <div className="flex items-center gap-1.5">
                            {relOrd && relOrd.sent_to_customer && !partsOverride && !rejectedOverride && PARTS_STATUS_LABEL[relOrd.status] && (
                              <span className="flex flex-col items-end text-[10px] font-bold px-2 py-1 rounded-full text-white leading-tight text-end"
                                style={{ background:PARTS_STATUS_COLOR[relOrd.status] }}>
                                <span>{isRtl ? PARTS_STATUS_LABEL[relOrd.status].ar : PARTS_STATUS_LABEL[relOrd.status].en}</span>
                                {relOrd.parts_status_at && (
                                  <span className="opacity-80 font-normal">
                                    {new Date(relOrd.parts_status_at).toLocaleString(isRtl?'ar-QA':'en-QA',{dateStyle:'short',timeStyle:'short'})}
                                  </span>
                                )}
                              </span>
                            )}
                            <span className="px-2.5 py-1 rounded-full text-sm font-bold text-white" style={{ background:jcColor }}>
                              {jcLabel}
                            </span>
                          </div>
                          <span className="text-[11px] font-mono" style={{ color:cc.sub }}>{jc.job_number}</span>
                          {/* Explicit "View Details" affordance, same idea as the mobile
                              app's own button — right in the chevron's old spot instead of
                              a full-width bar, so it stays a compact part of this column. */}
                          <button type="button" onClick={e => { e.stopPropagation(); setExpandedOrderId(isExpanded ? null : jcRaw.id); }}
                            className="flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-full transition-all active:scale-95 hover:brightness-110"
                            style={{ background:'rgba(255,255,255,0.15)', border:'1px solid rgba(255,255,255,0.25)', color:'#fff' }}>
                            {isExpanded ? (isRtl ? 'إخفاء' : 'Hide') : (isRtl ? 'عرض التفاصيل' : 'Details')}
                            {isRtl
                              ? <ChevronLeft size={12} style={{ transition:'transform 0.2s', transform: isExpanded ? 'rotate(-90deg)' : 'none' }}/>
                              : <ChevronRight size={12} style={{ transition:'transform 0.2s', transform: isExpanded ? 'rotate(90deg)' : 'none' }}/>}
                          </button>
                        </div>
                      </div>

                      {isExpanded && (() => {
                        // Redesigned body: light 3D section cards in a fixed order
                        // (next action → status → transport → quotation → billing →
                        // media → documents → details). `cc` is shadowed so every
                        // reused block below renders legibly on the white cards.
                        const cc = ORDER_LIGHT_CC;
                        const sid = (k) => `ord-${jcRaw.id}-${k}`;
                        const goTo = (k) => document.getElementById(sid(k))?.scrollIntoView({ behavior:'smooth', block:'start' });
                        let secNo = 0; const nx = () => ++secNo;
                        const renderConfirm = () => {
                            const allKeys = serviceKeysOf(relOrd);
                            const hasNewWork = allKeys.length === 0
                              ? !relOrd.customer_approved && !relOrd.customer_rejected
                              : undecidedServiceKeys(relOrd.id).length > 0;
                            if (!hasNewWork) return null;
                            const canConfirm = allServicesDecided(relOrd.id) && !needsRenewalAuth;
                            return (
                              <div>
                                <button onClick={() => canConfirm && setSigModal({ open:true, orderId:relOrd.id })} disabled={!canConfirm}
                                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-base font-black transition-all active:scale-95 disabled:active:scale-100 disabled:cursor-not-allowed"
                                  style={canConfirm ? { background:'#16a34a', color:'#fff' } : { background:'rgba(148,163,184,0.25)', color:cc.sub }}>
                                  <Check size={15}/>{isRtl ? 'تأكيد القرار والتوقيع' : 'Confirm Decision & Sign'}
                                </button>
                                {!canConfirm && (
                                  <p className="text-[11px] text-center mt-1.5" style={{ color:cc.sub }}>
                                    {needsRenewalAuth
                                      ? (isRtl ? 'أكملي ووقّعي تفويض تجديد الاستمارة أعلاه أولًا' : 'Complete and sign the registration renewal authorization above first')
                                      : (isRtl ? 'حدد "موافق" أو "رفض" لكل خدمة قبل التأكيد' : 'Approve or reject every service before confirming')}
                                  </p>
                                )}
                              </div>
                            );
                          };
                        const sent = !!relOrd?.sent_to_customer && !jc.is_parts_only;
                        const svcKeyOf = it => it.service_name?.group_id || it.service_name?.ar || it.service_name?.en;
                        const allSvcKeys = sent ? serviceKeysOf(relOrd) : [];
                        const isAdditionalOrd = sent && allSvcKeys.some(k => relOrd.service_decisions?.[k]) && allSvcKeys.some(k => !relOrd.service_decisions?.[k]);
                        const lineNet = it => Number(it.sell_price||0) * Number(it.quantity||1) * (1 - Math.min(Number(it.discount_pct||0),100)/100);
                        const pendingQuoteAmt = sent ? (relOrd.order_items || [])
                          .filter(it => it.visible_to_customer !== false && svcKeyOf(it) && !relOrd.service_decisions?.[svcKeyOf(it)] && getServiceDecision(relOrd.id, svcKeyOf(it)) !== 'approved')
                          .reduce((s2, it) => s2 + lineNet(it), 0) : 0;
                        const pendingExcessAll = relOrd ? (relOrd.wallet_transactions || []).filter(w => w.type === 'overpayment_credit' && w.status === 'pending').reduce((s2,w) => s2 + Number(w.amount || 0), 0) : 0;
                        const paidAll = relOrd ? (relOrd.payments || []).reduce((s2,p) => s2 + Number(p.amount||0), 0) + pendingExcessAll : 0;
                        const remainingAll = sent && relOrd.order_items?.length ? selectedQuotationTotal(relOrd) - paidAll : 0;
                        const towingPaidAll = relOrd ? (relOrd.payments || []).filter(p => p.purpose === 'towing').reduce((s2,p) => s2 + Number(p.amount||0), 0) : 0;
                        const towingFeeDue = relOrd && relOrd.towing_required && relOrd.pickup_method === 'flatbed' && Number(relOrd.flatbed_price||0) > 0
                          && towingPaidAll < Number(relOrd.flatbed_price||0) - 0.001 && !relOrd.towing_completed;
                        const hasTransport = !!relOrd && (relOrd.towing_required || relOrd.return_towing_required);
                        // Media gallery items
                        let receptionMedia = [];
                        try { receptionMedia = JSON.parse(jc.reception_videos || '[]'); } catch {}
                        if (!receptionMedia.length && jc.reception_video_url) receptionMedia = [jc.reception_video_url];
                        let workshopMedia = [];
                        try { workshopMedia = JSON.parse(jc.workshop_notes_videos || '[]'); } catch {}
                        let inspectionPhotosAll = [];
                        try { inspectionPhotosAll = JSON.parse(jc.inspection_image_urls || '[]'); } catch {}
                        const numbered = (arr, vidAr, imgAr, vidEn, imgEn) => {
                          let v = 0, im = 0;
                          return arr.filter(Boolean).map(url => {
                            const img = isImageUrl(url); const n = img ? ++im : ++v;
                            return { url, label: isRtl ? `${img ? 'صورة' : 'فيديو'} ${n}` : `${img ? 'Photo' : 'Video'} ${n}`,
                              full: isRtl ? `${img ? imgAr : vidAr} ${n}` : `${img ? imgEn : vidEn} ${n}` };
                          });
                        };
                        const mediaGroups = [
                          { key:'reception', title: isRtl ? 'عند الاستلام' : 'At pickup', items: numbered(receptionMedia, 'فيديو الاستلام', 'صورة الاستلام', 'Pickup video', 'Pickup photo') },
                          { key:'workshop', title: isRtl ? 'من الورشة' : 'From the workshop', items: numbered(workshopMedia, 'فيديو الورشة', 'صورة الورشة', 'Workshop video', 'Workshop photo') },
                          { key:'inspection', title: isRtl ? 'الفحص الفني' : 'Technical inspection', items: numbered(inspectionPhotosAll, 'فيديو الفحص', 'صورة الفحص', 'Inspection video', 'Inspection photo') },
                        ];
                        const mediaCount = mediaGroups.reduce((s2,g) => s2 + g.items.length, 0);
                        let computerScansAll = [];
                        try { computerScansAll = JSON.parse(jc.computer_scan_urls || '[]'); } catch {}
                        const hasDocs = sent || jc.invoice_ready || computerScansAll.length > 0 || !!a.renewal_request?.authorization || !!jc.inspection_result;
                        // The single most important thing the customer should do now.
                        let nextAction = null;
                        if (hasTransport && relOrd.towing_required && !relOrd.pickup_method) nextAction = { msg: isRtl ? 'اختر طريقة استلام سيارتك' : 'Choose how your car will be picked up', btn: isRtl ? 'اختيار طريقة الاستلام ↓' : 'Choose pickup method ↓', go: 'transport' };
                        else if (sent && needsRenewalAuth) nextAction = { msg: isRtl ? 'أكمل تفويض تجديد الاستمارة ووقّع عليه' : 'Complete and sign the registration renewal authorization', btn: isRtl ? 'إكمال التفويض ↓' : 'Complete authorization ↓', go: 'quote' };
                        else if (sent && needsDecision) nextAction = isAdditionalOrd
                          ? { msg: isRtl ? 'وصلك عرض سعر إضافي من الورشة' : 'The workshop sent you an additional quotation', btn: isRtl ? 'مراجعة العرض الإضافي ↓' : 'Review additional quotation ↓', go: 'quote' }
                          : { msg: isRtl ? 'راجع عرض السعر ووافق على الخدمات' : 'Review the quotation and approve the services', btn: isRtl ? 'مراجعة عرض السعر ↓' : 'Review quotation ↓', go: 'quote' };
                        else if (sent && relOrd.customer_rejected && !relOrd.customer_approved && relOrd.phone_rejection_needs_signature && !relOrd.phone_rejection_signed_at) nextAction = { msg: isRtl ? 'وقّع لتأكيد رفض الخدمات' : 'Sign to confirm rejecting the services', btn: isRtl ? 'التوقيع ↓' : 'Sign ↓', go: 'quote' };
                        else if (a.is_quote_request && !a.appointment_date && relOrd?.customer_approved) nextAction = { msg: isRtl ? 'تمت الموافقة على عرض السعر — احجز موعد استلام السيارة' : "You've approved the quotation — book a drop-off time", btn: isRtl ? 'احجز موعد' : 'Book appointment', onClick: () => { setBookingAppt(a); setBookingJcId(jcRaw.id); setBookDate(''); setBookTimeKey(''); } };
                        else if (towingFeeDue) nextAction = { msg: isRtl ? 'ادفع رسوم النقل بالساطحة' : 'Pay the flatbed fee', btn: isRtl ? 'الدفع ↓' : 'Pay ↓', go: 'transport' };
                        else if (sent && relOrd.customer_approved && remainingAll > 0.001) nextAction = { msg: isRtl ? `المبلغ المتبقي ${remainingAll.toFixed(3)} ر.ق` : `${remainingAll.toFixed(3)} QAR remaining`, btn: isRtl ? 'الذهاب إلى الدفع ↓' : 'Go to payment ↓', go: 'billing', tone: 'pay' };
                        const curLabel = tr[jc.is_parts_only ? `jc_parts_${jc.job_status}` : `jc_${jc.job_status}`];
                        const curSince = getStatusTimes(jc.status_history, jc.job_status)?.start;
                        const overrideTimeline = partsOverride || rejectedOverride || jc.job_status === 'rejected_closed';
                        const jumps = [
                          ['status', isRtl ? 'الحالة' : 'Status'],
                          (sent || linkedPO) && ['billing', isRtl ? 'الحساب' : 'Billing'],
                          mediaCount > 0 && ['media', isRtl ? 'الصور والفيديو' : 'Media'],
                          hasDocs && ['docs', isRtl ? 'المستندات' : 'Documents'],
                        ].filter(Boolean);
                        return (
                      <div className="p-3 space-y-3" style={{ background:'linear-gradient(180deg,#f7f1e8,#efe6d8)' }} dir={isRtl ? 'rtl' : 'ltr'}>
                        {jumps.length > 1 && (
                          <div className="flex gap-1.5">
                            {jumps.map(([k, lbl], ji) => (
                              <button key={k} type="button" onClick={() => goTo(k)} className="flex-1 py-2 rounded-xl text-xs font-extrabold transition-all active:scale-95"
                                style={ji === 0 ? ORDER_BTN_3D('#8f3b46','#5e232b','#3d151b') : { background:'linear-gradient(180deg,#fff,#eceae6)', color:'#374151', boxShadow:'0 2px 0 #d6d2cb, 0 3px 6px rgba(0,0,0,0.08), inset 0 1px 0 #fff' }}>
                                {lbl}
                              </button>
                            ))}
                          </div>
                        )}

                        {nextAction && (
                          <div className="rounded-2xl p-3" style={nextAction.tone === 'pay'
                            ? { background:'linear-gradient(180deg,#f0fdf4,#dcfce7)', boxShadow:'0 0 0 2px #16a34a, 0 12px 24px -8px rgba(22,163,74,0.4), inset 0 1px 0 #fff' }
                            : { background:'linear-gradient(180deg,#fff5f5,#fde4e4)', boxShadow:'0 0 0 2px #ef4444, 0 12px 24px -8px rgba(239,68,68,0.45), inset 0 1px 0 #fff' }}>
                            <p className="text-xs font-extrabold" style={{ color: nextAction.tone === 'pay' ? '#15803d' : '#b91c1c' }}>{isRtl ? '⚡ المطلوب منك الآن' : '⚡ What you need to do now'}</p>
                            <p className="text-[15px] font-extrabold mt-1 mb-2.5" style={{ color:'#1f2937' }}>{nextAction.msg}</p>
                            <button type="button" onClick={() => nextAction.onClick ? nextAction.onClick() : goTo(nextAction.go)}
                              className="w-full py-2.5 rounded-xl text-sm font-black"
                              style={nextAction.tone === 'pay' ? ORDER_BTN_3D('#34d399','#15803d','#166534') : ORDER_BTN_3D('#f87171','#dc2626','#991b1b')}>
                              {nextAction.btn}
                            </button>
                          </div>
                        )}

                        <OrderSection id={sid('status')} num={nx()} title={isRtl ? 'حالة الطلب' : 'Order Status'} right={curSince ? (isRtl ? `آخر تحديث ${relTimeAr(new Date(curSince), isRtl)}` : `Updated ${relTimeAr(new Date(curSince), isRtl)}`) : null}>
                          {overrideTimeline ? (
                            <JobStatusTimeline jobCard={jc} isRtl={isRtl} tr={tr} textColor={cc.txt} mutedColor={cc.sub} fg={cc.fg}
                              receptionVideos={[]} workshopVideos={[]} openVideoId={openVideoId} setOpenVideoId={setOpenVideoId} partsOverride={partsOverride} rejectedOverride={rejectedOverride}/>
                          ) : (
                            <>
                              <JobStatusStrip jobCard={jc} isRtl={isRtl} tr={tr}/>
                              {curLabel && (
                                <div className="rounded-xl px-3 py-2 mt-2 text-[12.5px] font-bold" style={{ background:'#fffbeb', color:'#78350f' }}>
                                  {isRtl ? `الحالة الحالية: ${curLabel}` : `Current status: ${curLabel}`}
                                </div>
                              )}
                              <OrderCollapsible label={isRtl ? 'عرض السجل الكامل ⌄' : 'Show full history ⌄'} hideLabel={isRtl ? 'إخفاء السجل الكامل ⌃' : 'Hide full history ⌃'}>
                                <JobStatusTimeline jobCard={jc} isRtl={isRtl} tr={tr} textColor={cc.txt} mutedColor={cc.sub} fg={cc.fg}
                                  receptionVideos={[]} workshopVideos={[]} openVideoId={openVideoId} setOpenVideoId={setOpenVideoId} partsOverride={false} rejectedOverride={false}/>
                              </OrderCollapsible>
                            </>
                          )}
                      {linkedPO && (
                        <div className="mt-3">
                          <button type="button" onClick={e => { e.stopPropagation(); setViewPartOrder(linkedPO); }}
                            className="flex items-center gap-1.5 text-sm font-bold px-3 py-1.5 rounded-xl transition-all active:scale-95"
                            style={ORDER_BTN_3D('#93404b','#5e232b','#3d151b')}>
                            {isRtl ? 'عرض تفاصيل الطلب والسعر' : 'View request & price details'}
                          </button>
                        </div>
                      )}
                          {(jc.pickup_driver_id || jc.return_driver_id) && !(jc.pickup_tracking_active || jc.return_tracking_active) && (
                            <div className="mt-2.5">
                              <TrackingCard jc={jc} car={car} carBrands={carBrandsRef} profile={profile} isRtl={isRtl} pickupMethod={relOrd?.pickup_method} returnMethod={relOrd?.return_pickup_method}/>
                            </div>
                          )}
                        </OrderSection>

                        {(jc.pickup_tracking_active || jc.return_tracking_active) && (
                          <TrackingCard jc={jc} car={car} carBrands={carBrandsRef} profile={profile} isRtl={isRtl} pickupMethod={relOrd?.pickup_method} returnMethod={relOrd?.return_pickup_method}/>
                        )}

                        {hasTransport && (
                          <OrderSection id={sid('transport')} title={isRtl ? '🚛 نقل السيارة' : '🚛 Vehicle Transport'}
                            right={relOrd && (relOrd.pickup_method === 'team' || relOrd.return_pickup_method === 'team')
                              && (!relOrd.towing_required || relOrd.pickup_method === 'team')
                              && (!relOrd.return_towing_required || relOrd.return_pickup_method === 'team')
                              ? <span className="inline-block px-3 py-1 rounded-full text-[12px] font-black" style={{ background:'rgba(34,197,94,0.15)', color:'#16a34a' }}>{isRtl ? 'مجاني' : 'Free'}</span>
                              : null}>
                      {/* ── نقل السيارة بالساطحة (ذهاب + عودة) — يجب حسمها ودفعها (لو مطلوب دفع) قبل أي شيء تاني ──
                          Outbound is a decision the customer makes (team vs flatbed); return is
                          staff-set (they know the car's ready and how it's getting back), so it's
                          shown informationally only. Both legs' flatbed fees, if any, are paid
                          together as one combined amount — payments aren't split per leg in the DB. */}
                      {relOrd && (relOrd.towing_required || relOrd.return_towing_required) && (() => {
                        const towingPaidSoFar = (relOrd.payments || []).filter(p=>p.purpose==='towing').reduce((s,p)=>s+Number(p.amount||0),0);
                        const pickupFlatbedPrice = Number(relOrd.flatbed_price || 0);
                        const returnFlatbedPrice = Number(relOrd.return_flatbed_price || 0);
                        const pickupDue = (relOrd.towing_required && relOrd.pickup_method === 'flatbed') ? pickupFlatbedPrice : 0;
                        const returnDue = (relOrd.return_towing_required && relOrd.return_pickup_method === 'flatbed') ? returnFlatbedPrice : 0;
                        const totalTowingDue = pickupDue + returnDue;
                        const towingRemaining = Math.max(totalTowingDue - towingPaidSoFar, 0);
                        const towingCoveredByPayments = totalTowingDue > 0 && towingRemaining <= 0.001;
                        return (
                          <div className="space-y-2">
                            {relOrd.towing_required && (
                              !relOrd.pickup_method ? (
                                <>
                                  <p className="text-sm" style={{ color:cc?cc.txt:C.text }}>{isRtl ? 'كيف تحب استلام سيارتك؟' : 'How would you like your car picked up?'}</p>
                                  <div className="flex gap-2">
                                    <button disabled={choosingPickup===relOrd.id} onClick={()=>choosePickupMethod(relOrd,'team')}
                                      className="flex-1 py-2.5 rounded-xl text-sm font-black transition-all active:scale-95 disabled:opacity-50"
                                      style={{ background: cc?cc.fg:C.gold, color: cc?cc.bg:C.btnTxt }}>
                                      {isRtl ? 'أحد أفراد فريقنا (مجانًا)' : 'Our Team (Free)'}
                                    </button>
                                    <button disabled={choosingPickup===relOrd.id} onClick={()=>choosePickupMethod(relOrd,'flatbed')}
                                      className="flex-1 py-2.5 rounded-xl text-sm font-black border transition-all active:scale-95 disabled:opacity-50"
                                      style={{ borderColor: cc?cc.fg:C.gold, color: cc?cc.txt:C.text }}>
                                      {isRtl ? 'ساطحة' : 'Flatbed Tow'}
                                    </button>
                                  </div>
                                </>
                              ) : relOrd.pickup_method === 'team' ? (
                                // Team pickup has no staff-set "completed" flag of its own
                                // (towing_completed is only ever written for the flatbed
                                // path) — once the job card's own status has reached
                                // car_received or later, the car plainly already got
                                // picked up, so the message should stop reading as a
                                // future promise.
                                !jc?.is_parts_only && JOB_STATUS_ORDER.indexOf(jc?.job_status) >= JOB_STATUS_ORDER.indexOf('car_received') ? (
                                  <p className="text-sm font-bold" style={{ color:'#16a34a' }}>{isRtl ? '✅ تم استلام سيارتك بواسطة أحد أفراد فريقنا.' : '✅ Your car has been picked up by one of our team members.'}</p>
                                ) : (
                                  <p className="text-sm" style={{ color:cc?cc.txt:C.text }}>{isRtl ? '✅ سيتم استلام سيارتك بواسطة أحد أفراد فريقنا.' : '✅ Your car will be picked up by one of our team members.'}</p>
                                )
                              ) : (
                                <>
                                  {relOrd.towing_completed && (
                                    <p className="text-sm font-bold" style={{ color:'#16a34a' }}>{isRtl ? '✅ تم نقل السيارة.' : '✅ Car has been picked up.'}</p>
                                  )}
                                  {pickupFlatbedPrice <= 0 && !relOrd.towing_completed && (
                                    <p className="text-sm" style={{ color:cc?cc.txt:C.text }}>{isRtl ? 'سيتم التواصل معك من أحد أفراد فريقنا لتحديد الموقع والتكلفة.' : 'One of our team members will contact you to determine the location and cost.'}</p>
                                  )}
                                </>
                              )
                            )}
                            {relOrd.return_towing_required && relOrd.return_pickup_method === 'team' && (
                              <p className="text-sm" style={{ color:cc?cc.txt:C.text }}>{isRtl ? '✅ سيتم توصيل سيارتك بواسطة أحد أفراد فريقنا عند التسليم.' : '✅ Your car will be delivered back by one of our team members.'}</p>
                            )}
                            {relOrd.return_towing_completed && (
                              <p className="text-sm font-bold" style={{ color:'#16a34a' }}>{isRtl ? '✅ تم تسليم السيارة.' : '✅ Car has been delivered.'}</p>
                            )}
                            {/* Once staff confirms either leg complete, an unpaid fee no longer
                                blocks anything below — it just stays here as an outstanding
                                amount like any other, same as the old single-leg behavior. */}
                            {totalTowingDue > 0 && (
                              towingCoveredByPayments ? (
                                <p className="text-sm font-bold" style={{ color:'#16a34a' }}>{isRtl ? '✅ تم دفع رسوم النقل بالساطحة.' : '✅ Flatbed fees paid.'}</p>
                              ) : (
                                <PaymentRow
                                  label={isRtl ? 'رسوم النقل بالساطحة' : 'Flatbed Fees'}
                                  amount={towingRemaining}
                                  status="unpaid"
                                  canPay={true}
                                  onPay={() => setPayMethodModal({ orderId: relOrd.id, types: ['towing'], amount: towingRemaining })}
                                  tr={tr} isRtl={isRtl} cc={cc}
                                />
                              )
                            )}
                          </div>
                        );
                      })()}

                          </OrderSection>
                        )}

                        {sent && (
                          <OrderSection id={sid('quote')} num={nx()} title={isRtl ? 'عرض السعر' : 'Quotation'} right={isAdditionalOrd ? (isRtl ? 'أساسي + إضافي' : 'Original + additional') : null}>
                            <div className="space-y-3">
                          {/* Requested services + priority + approve/reject selection */}
                          {(() => {
                            const PRIORITY_STYLE = {
                              high:   { label: isRtl?'أولوية قصوى':'Critical', bg:'#dc2626', text:'#ffffff' },
                              medium: { label: isRtl?'أولوية متوسطة':'Medium', bg:'#f97316', text:'#ffffff' },
                              low:    { label: isRtl?'أولوية منخفضة':'Low',    bg:'#eab308', text:'#1c1300' },
                            };
                            const seen = new Set();
                            const services = [];
                            (relOrd.order_items || []).forEach(i => {
                              const key = i.service_name?.group_id || i.service_name?.ar || i.service_name?.en;
                              if (key && !seen.has(key)) {
                                seen.add(key);
                                services.push({
                                  key, name_ar: i.service_name.ar, name_en: i.service_name.en, priority: i.service_name.priority || 'low',
                                  category_ar: i.service_name.category_ar || '', category_en: i.service_name.category_en || '',
                                  notes_ar: i.service_name.notes_ar || i.service_name.notes || '', notes_en: i.service_name.notes_en || '',
                                  is_warranty: !!i.service_name.is_warranty,
                                });
                              }
                            });
                            if (services.length === 0) return null;
                            const order = { high:0, medium:1, low:2 };
                            // Still-undecided services sort first (need the customer's
                            // attention), decided ones (approved/rejected) after — priority
                            // only breaks ties within each of those two groups.
                            services.sort((a,b) => {
                              const aDecided = relOrd.service_decisions?.[a.key] ? 1 : 0;
                              const bDecided = relOrd.service_decisions?.[b.key] ? 1 : 0;
                              if (aDecided !== bDecided) return aDecided - bDecided;
                              return order[a.priority]-order[b.priority];
                            });
                            // Same-named services (now allowed as separate instances) get a
                            // "(2)", "(3)"... suffix so the customer can tell them apart —
                            // purely cosmetic, matches the admin side's numbering.
                            const nameSeenCount = {};
                            const displaySuffixOf = {};
                            services.forEach(s => {
                              const nm = s.name_ar || s.name_en;
                              nameSeenCount[nm] = (nameSeenCount[nm] || 0) + 1;
                              displaySuffixOf[s.key] = nameSeenCount[nm] > 1 ? ` (${nameSeenCount[nm]})` : '';
                            });
                            // Per-service, not per-order — a service already decided in an
                            // earlier round (staff sent an additional quotation later) must
                            // stay locked and not be re-offered for decision.
                            const undecidedServices = services.filter(s => !relOrd.service_decisions?.[s.key]);
                            return (
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <p className="text-sm font-bold" style={{ color:cc.sub }}>{isRtl?'الخدمات المطلوبة:':'Requested Services:'}</p>
                                  {undecidedServices.length > 1 && (
                                    <div className="flex items-center gap-2">
                                      <button onClick={()=>setAllServiceSelection(relOrd.id, 'approved')} className="text-[11px] font-bold underline" style={{ color:'#22c55e' }}>{isRtl?'الموافقة على الكل':'Approve all'}</button>
                                      <button onClick={()=>setAllServiceSelection(relOrd.id, 'rejected')} className="text-[11px] font-bold underline" style={{ color:'#ef4444' }}>{isRtl?'رفض الكل':'Reject all'}</button>
                                    </div>
                                  )}
                                </div>
                                {(() => { const renderSvc = s => {
                                  const liveDecision = getServiceDecision(relOrd.id, s.key); // undefined | 'approved' | 'rejected' — before signing
                                  const decision = relOrd.service_decisions?.[s.key]; // locked-in decision — after signing
                                  const lineItems = (relOrd.order_items || []).filter(i =>
                                    i.visible_to_customer !== false &&
                                    (i.service_name?.group_id || i.service_name?.ar || i.service_name?.en) === s.key);
                                  const originalLineTotal = it => Number(it.sell_price||0) * Number(it.quantity||1);
                                  const lineTotal = it => originalLineTotal(it) * (1 - Math.min(Number(it.discount_pct||0),100)/100);
                                  const laborItems = lineItems.filter(i => i.item_type === 'labor');
                                  const partItems   = lineItems.filter(i => i.item_type === 'part');
                                  const groupHasDiscount = lineItems.some(it => Number(it.discount_pct||0) > 0);
                                  const groupTotal = lineItems.reduce((s2,it)=>s2+lineTotal(it),0);
                                  const isApproved = decision === 'approved';
                                  const isExpanded = !isApproved || !!expandedApproved[relOrd.id]?.[s.key];
                                  const isRenewalGroup = needsRenewalAuth && isRenewalServiceName({ ar:s.name_ar, en:s.name_en });
                                  return (
                                    <div key={s.key} className="rounded-lg overflow-hidden" style={{ background:'rgba(0,0,0,0.08)' }}>
                                      {isApproved && !isExpanded ? (
                                        // Approved — collapsed to priority + title + final price,
                                        // so an order with several approved services doesn't bury
                                        // whatever's still awaiting a decision under a wall of
                                        // line-item detail. Tap to expand the full breakdown.
                                        <button onClick={()=>toggleApprovedExpanded(relOrd.id, s.key)}
                                          className="flex items-center gap-2 w-full px-3 py-2.5 text-start">
                                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full flex-shrink-0" style={{ background:PRIORITY_STYLE[s.priority].bg, color:PRIORITY_STYLE[s.priority].text }}>
                                            {PRIORITY_STYLE[s.priority].label}
                                          </span>
                                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full flex-shrink-0" style={{ background:'rgba(34,197,94,0.15)', color:'#22c55e' }}>
                                            ✓ {isRtl?'تمت الموافقة':'Approved'}
                                          </span>
                                          <span className="text-sm font-semibold flex-1 min-w-0 truncate" style={{ color:cc.txt }}>{isRtl?(s.name_ar||s.name_en):(s.name_en||s.name_ar)}{displaySuffixOf[s.key]}</span>
                                          <span className="font-black text-sm flex-shrink-0" dir="ltr" style={{ color:cc.fg }}>{groupTotal.toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
                                          <ChevronDown size={14} className="flex-shrink-0" style={{ color:cc.sub }}/>
                                        </button>
                                      ) : (
                                        <>
                                          <div className="flex items-center gap-2 px-3 py-2">
                                            <div className="min-w-0 flex-1">
                                              {(s.category_ar || s.category_en) && (
                                                <p className="text-[10px] font-bold uppercase tracking-wider truncate" style={{ color:cc.sub }}>{isRtl?(s.category_ar||s.category_en):(s.category_en||s.category_ar)}</p>
                                              )}
                                              <span className="text-sm font-semibold" style={{ color:cc.txt }}>{isRtl?(s.name_ar||s.name_en):(s.name_en||s.name_ar)}{displaySuffixOf[s.key]}</span>
                                              {s.is_warranty && (
                                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ms-1.5" style={{background:'rgba(59,130,246,0.15)',color:'#3b82f6'}}>
                                                  🛡️ {isRtl?'ضمان':'Warranty'}
                                                </span>
                                              )}
                                              {s.notes_ar && <p className="text-[11px] mt-0.5 italic" style={{ color:cc.sub }}>{isRtl ? s.notes_ar : (s.notes_en || s.notes_ar)}</p>}
                                            </div>
                                            <div className="flex flex-col items-end gap-1 flex-shrink-0">
                                              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full" style={{ background:PRIORITY_STYLE[s.priority].bg, color:PRIORITY_STYLE[s.priority].text }}>
                                                {PRIORITY_STYLE[s.priority].label}
                                              </span>
                                              {decision && (
                                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full" style={decision==='approved' ? { background:'rgba(34,197,94,0.15)', color:'#22c55e' } : { background:'rgba(239,68,68,0.15)', color:'#ef4444' }}>
                                                  {decision==='approved' ? (isRtl?'تمت الموافقة':'Approved') : (isRtl?'تم الرفض':'Rejected')}
                                                </span>
                                              )}
                                            </div>
                                          </div>
                                          {!decision && (
                                            <div className="flex items-center gap-2 px-3 pb-2">
                                              <button onClick={()=>setServiceDecision(relOrd.id, s.key, 'approved')}
                                                className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-sm font-bold transition-all active:scale-95"
                                                style={liveDecision==='approved'
                                                  ? { background:'#16a34a', color:'#fff' }
                                                  : { background:'transparent', color:'#16a34a', border:'1.5px solid #16a34a60' }}>
                                                <Check size={12}/>{isRtl?'موافق':'Approve'}
                                              </button>
                                              <button onClick={()=>setServiceDecision(relOrd.id, s.key, 'rejected')}
                                                className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-sm font-bold transition-all active:scale-95"
                                                style={liveDecision==='rejected'
                                                  ? { background:'#ef4444', color:'#fff' }
                                                  : { background:'transparent', color:'#ef4444', border:'1.5px solid #ef444460' }}>
                                                <X size={12}/>{isRtl?'رفض':'Reject'}
                                              </button>
                                            </div>
                                          )}
                                          {(partItems.length > 0 || laborItems.length > 0) && (
                                            <div className="px-3 pb-2 pt-1 space-y-1" style={{ borderTop:'1px solid rgba(255,255,255,0.08)' }}>
                                              {partItems.map((it,i) => {
                                                const hasDiscount = Number(it.discount_pct||0) > 0;
                                                return (
                                                <div key={`p-${i}`} className="flex items-center justify-between gap-2 text-xs">
                                                  <span style={{ color:cc.sub }}>
                                                    <span className="opacity-70">{isRtl?'قطعة —':'Part —'}</span> {isRtl?(it.item_name?.ar||it.item_name?.en):(it.item_name?.en||it.item_name?.ar)}
                                                  </span>
                                                  <span className="flex-shrink-0 flex items-center gap-1.5">
                                                    {hasDiscount && <span className="line-through opacity-50" style={{ color:cc.sub }}>{originalLineTotal(it).toFixed(3)}</span>}
                                                    <span className="font-bold" style={{ color: hasDiscount ? '#22c55e' : cc.txt }}>{lineTotal(it).toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
                                                  </span>
                                                </div>
                                                );
                                              })}
                                              {laborItems.map((it,i) => {
                                                const hasDiscount = Number(it.discount_pct||0) > 0;
                                                return (
                                                <div key={`l-${i}`} className="flex items-center justify-between gap-2 text-xs">
                                                  <span style={{ color:cc.sub }}>
                                                    <span className="opacity-70">{it.item_name?.insurance ? (isRtl?'تأمين —':'Insurance —') : (isRtl?'عمالة —':'Labor —')}</span> {isRtl?(it.item_name?.ar||it.item_name?.en):(it.item_name?.en||it.item_name?.ar)}
                                                  </span>
                                                  <span className="flex-shrink-0 flex items-center gap-1.5">
                                                    {hasDiscount && <span className="line-through opacity-50" style={{ color:cc.sub }}>{originalLineTotal(it).toFixed(3)}</span>}
                                                    <span className="font-bold" style={{ color: hasDiscount ? '#22c55e' : cc.txt }}>{lineTotal(it).toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
                                                  </span>
                                                </div>
                                                );
                                              })}
                                              <div className="flex items-center justify-between gap-2 text-xs pt-1 mt-1" style={{ borderTop:'1px dashed rgba(255,255,255,0.15)' }}>
                                                <span className="font-bold" style={{ color:cc.sub }}>{isRtl?'إجمالي الخدمة':'Service total'}</span>
                                                <span className="flex-shrink-0 flex items-center gap-1.5">
                                                  {groupHasDiscount && <span className="line-through opacity-50 text-[11px]" style={{ color:cc.sub }}>{lineItems.reduce((s2,it)=>s2+originalLineTotal(it),0).toFixed(3)}</span>}
                                                  <span className="font-black" style={{ color: groupHasDiscount ? '#22c55e' : cc.fg }}>{groupTotal.toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
                                                </span>
                                              </div>
                                            </div>
                                          )}
                                          {isApproved && (
                                            <button onClick={()=>toggleApprovedExpanded(relOrd.id, s.key)}
                                              className="flex items-center justify-center gap-1 w-full text-[11px] font-bold py-1.5"
                                              style={{ color:cc.sub, borderTop:'1px solid rgba(255,255,255,0.08)' }}>
                                              {isRtl?'إخفاء التفاصيل':'Hide details'}<ChevronDown size={12} style={{ transform:'rotate(180deg)' }}/>
                                            </button>
                                          )}
                                        </>
                                      )}
                                      {/* Renewal authorization always stays attached to its own
                                          service group (not a separate block elsewhere on the
                                          page), visible regardless of collapse state since it's
                                          a signature requirement, not just a line-item detail. */}
                                      {isRenewalGroup && (
                                        <div className="px-3 pb-3 pt-2" style={{ borderTop:'1px solid rgba(255,255,255,0.08)' }}>
                                          <RenewalAuthCard a={a} car={car} relOrd={relOrd} cc={cc} isRtl={isRtl} lang={lang}
                                            carBrandsRef={carBrandsRef} carCatsRef={carCatsRef} profile={profile}
                                            onSaved={(renewal_request) => setAppts(prev => prev.map(x => x.id === a.id ? { ...x, renewal_request } : x))}/>
                                        </div>
                                      )}
                                    </div>
                                  );
                                };
                                  const decidedSvcs = services.filter(s => relOrd.service_decisions?.[s.key]);
                                  const pendingSvcs = services.filter(s => !relOrd.service_decisions?.[s.key]);
                                  if (!(decidedSvcs.length > 0 && pendingSvcs.length > 0)) return services.map(renderSvc);
                                  const newestAt = (relOrd.order_items || []).filter(i => pendingSvcs.some(s => s.key === (i.service_name?.group_id || i.service_name?.ar || i.service_name?.en)))
                                    .map(i => i.created_at).filter(Boolean).sort().pop();
                                  return (
                                    <>
                                      <div className="flex items-center justify-between text-[11.5px] font-extrabold" style={{ color:'#6b7280' }}>
                                        <span>{isRtl ? 'العرض الأساسي' : 'Original quotation'}</span>
                                        <span style={{ color:'#16a34a' }}>{isRtl ? '✓ تم التوقيع' : '✓ Signed'}</span>
                                      </div>
                                      {decidedSvcs.map(renderSvc)}
                                      <div className="relative rounded-2xl p-3 mt-5 space-y-1.5"
                                        style={{ background:'linear-gradient(180deg,#fffbeb,#fef3c7)', boxShadow:'0 0 0 2px #D4AF37, 0 14px 26px -10px rgba(201,160,44,0.6), inset 0 1px 0 #fff' }}>
                                        <span className="absolute -top-3 text-[11px] font-black text-white px-2.5 py-0.5 rounded-full"
                                          style={{ insetInlineStart:12, background:'linear-gradient(180deg,#f87171,#dc2626)', boxShadow:'0 3px 0 #991b1b, 0 6px 10px rgba(220,38,38,0.35)' }}>
                                          {isRtl ? 'جديد · عرض سعر إضافي' : 'New · additional quotation'}{newestAt ? ` · ${new Date(newestAt).toLocaleDateString(isRtl?'ar-QA':'en-QA', { day:'numeric', month:'long' })}` : ''}
                                        </span>
                                        <div className="pt-1.5 space-y-1.5">{pendingSvcs.map(renderSvc)}</div>
                                        {renderConfirm()}
                                        <p className="text-[11px] text-center" style={{ color:'#92400e' }}>{isRtl ? 'لن يتغير شيء في العرض الأساسي الذي وقّعت عليه.' : "Nothing changes in the original quotation you already signed."}</p>
                                      </div>
                                    </>
                                  );
                                })()}
                              </div>
                            );
                          })()}
                          {/* General items (no service group) — always included in the total
                              below but previously invisible here entirely, so the customer
                              had no way to see what they were, only that they were being
                              charged for something. Just a list, no approve/reject — there's
                              no service group to decide on. */}
                          {(() => {
                            const generalItems = (relOrd.order_items || []).filter(i => i.visible_to_customer !== false && !(i.service_name?.group_id || i.service_name?.ar || i.service_name?.en));
                            if (generalItems.length === 0) return null;
                            const originalLineTotal = it => Number(it.sell_price||0) * Number(it.quantity||1);
                            const lineTotal = it => originalLineTotal(it) * (1 - Math.min(Number(it.discount_pct||0),100)/100);
                            return (
                              <div className="rounded-lg overflow-hidden p-3 space-y-1.5" style={{ background:'rgba(0,0,0,0.08)' }}>
                                <p className="text-sm font-bold" style={{ color:cc.sub }}>{isRtl?'بنود عامة':'General Items'}</p>
                                {generalItems.map(it => {
                                  const hasDiscount = Number(it.discount_pct||0) > 0;
                                  return (
                                    <div key={it.id} className="flex items-center justify-between text-sm">
                                      <span style={{ color:cc.txt }}>{it.item_name?.[isRtl?'ar':'en'] || it.item_name?.ar || '—'}{Number(it.quantity||1) > 1 ? ` × ${it.quantity}` : ''}</span>
                                      <span className="flex-shrink-0 flex items-center gap-1.5" dir="ltr">
                                        {hasDiscount && <span className="line-through opacity-50" style={{ color:cc.sub }}>{originalLineTotal(it).toFixed(3)}</span>}
                                        <span className="font-bold" style={{ color: hasDiscount ? '#22c55e' : cc.fg }}>{lineTotal(it).toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            );
                          })()}
                          {!isAdditionalOrd && renderConfirm()}
                          {/* Approved summary + signature */}
                          {relOrd.customer_approved && (() => {
                            const decisions = relOrd.service_decisions || {};
                            const total = Object.keys(decisions).length;
                            const approvedN = Object.values(decisions).filter(d=>d==='approved').length;
                            const allApproved = total === 0 || approvedN === total;
                            return (
                              <div className="space-y-2">
                                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl"
                                  style={{ background:'rgba(34,197,94,0.1)', border:'1px solid rgba(34,197,94,0.2)' }}>
                                  <CheckCircle2 size={14} style={{ color:'#22c55e' }}/>
                                  <span className="text-base font-bold" style={{ color:'#22c55e' }}>
                                    {allApproved
                                      ? (isRtl ? 'تمت الموافقة على كل الخدمات ✅' : 'All services approved ✅')
                                      : (isRtl ? `تمت الموافقة على ${approvedN} من ${total} خدمات، وتم رفض الباقي` : `Approved ${approvedN} of ${total} services, rest rejected`)}
                                  </span>
                                </div>
                                {relOrd.signature_data && (
                                  <div className="px-2 py-2 rounded-xl" style={{ background:`${C.gold}08`, border:`1px solid ${C.gold}20` }}>
                                    <p className="text-[11px] font-bold mb-1.5" style={{ color:C.dim }}>{isRtl ? 'توقيعك:' : 'Your signature:'}</p>
                                    <img src={relOrd.signature_data} alt="sig"
                                      style={{ maxWidth:180, height:'auto', background:'#fff', padding:3, borderRadius:8, border:`1px solid ${C.border}`, display:'block' }}/>
                                  </div>
                                )}
                                {relOrd.signed_by && !relOrd.signature_data && (
                                  <div className="px-3 py-2 rounded-xl" style={{ background:`${C.gold}08`, border:`1px solid ${C.gold}20` }}>
                                    <p className="text-[11px] font-bold mb-1" style={{ color:C.dim }}>{isRtl ? 'توقيعك:' : 'Your signature:'}</p>
                                    <p style={{ fontFamily:'Georgia,serif', fontStyle:'italic', fontSize:20, color:C.text }}>{relOrd.signed_by}</p>
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                          {/* Rejected badge — a staff-recorded phone rejection made once the car
                              was already in our custody (phone_rejection_needs_signature) still
                              needs the customer to sign here before it's fully confirmed. */}
                          {relOrd.customer_rejected && !relOrd.customer_approved && (() => {
                            const needsSig = relOrd.phone_rejection_needs_signature;
                            const signed = relOrd.phone_rejection_signed_at;
                            if (needsSig && !signed) {
                              return (
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl"
                                    style={{ background:'rgba(239,68,68,0.07)', border:'1px solid rgba(239,68,68,0.2)' }}>
                                    <X size={14} style={{ color:'#ef4444' }}/>
                                    <span className="text-sm font-bold" style={{ color:'#ef4444' }}>{isRtl ? 'سجّلنا رفضك لكل الخدمات تليفونيًا — برجاء التوقيع لتأكيد الرفض' : 'We recorded your phone rejection of all services — please sign to confirm'}</span>
                                  </div>
                                  <button onClick={() => setPhoneRejectionSigModal({ open:true, orderId:relOrd.id })}
                                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-base font-black transition-all active:scale-95"
                                    style={{ background:'#ef4444', color:'#fff' }}>
                                    <Check size={15}/>{isRtl ? 'توقيع على الرفض' : 'Sign the Rejection'}
                                  </button>
                                </div>
                              );
                            }
                            return (
                              <div className="space-y-2">
                                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl"
                                  style={{ background:'rgba(239,68,68,0.07)', border:'1px solid rgba(239,68,68,0.2)' }}>
                                  <X size={14} style={{ color:'#ef4444' }}/>
                                  <span className="text-sm font-bold" style={{ color:'#ef4444' }}>{isRtl ? 'تم رفض كل الخدمات — بانتظار مراجعة الفريق' : 'All services rejected — awaiting review'}</span>
                                </div>
                                {needsSig && signed && relOrd.phone_rejection_signature_data && (
                                  <div className="px-2 py-2 rounded-xl" style={{ background:`${C.gold}08`, border:`1px solid ${C.gold}20` }}>
                                    <p className="text-[11px] font-bold mb-1.5" style={{ color:C.dim }}>{isRtl ? 'توقيعك على الرفض:' : 'Your rejection signature:'}</p>
                                    <img src={relOrd.phone_rejection_signature_data} alt="sig"
                                      style={{ maxWidth:180, height:'auto', background:'#fff', padding:3, borderRadius:8, border:`1px solid ${C.border}`, display:'block' }}/>
                                  </div>
                                )}
                                {needsSig && signed && relOrd.phone_rejection_signed_by && !relOrd.phone_rejection_signature_data && (
                                  <div className="px-3 py-2 rounded-xl" style={{ background:`${C.gold}08`, border:`1px solid ${C.gold}20` }}>
                                    <p className="text-[11px] font-bold mb-1" style={{ color:C.dim }}>{isRtl ? 'توقيعك على الرفض:' : 'Your rejection signature:'}</p>
                                    <p style={{ fontFamily:'Georgia,serif', fontStyle:'italic', fontSize:20, color:C.text }}>{relOrd.phone_rejection_signed_by}</p>
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                            </div>
                          </OrderSection>
                        )}

                        {sent && (
                          <OrderSection id={sid('billing')} num={nx()} title={isRtl ? 'الحساب' : 'Billing'}>
                            <div className="space-y-2.5">
                          {/* Total — reflects only the services currently checked (0 until the customer picks any).
                              Gated on there being a quotation at all (order_items present), not on the total
                              being positive — a single free/fully-discounted service has a real total of 0
                              and must still show, instead of looking like the quotation never sent. */}
                          {(relOrd.order_items?.length > 0) && (() => {
                            // Spelled out as Services + Flatbed when towing applies, instead of
                            // just a bare grand total — otherwise the flatbed fee (shown as its
                            // own line above) looks disconnected from this number, especially
                            // before any service is approved, when the total is towing-only.
                            const pickupTowingAmount = (relOrd.towing_required && relOrd.pickup_method === 'flatbed') ? Number(relOrd.flatbed_price||0) : 0;
                            const returnTowingAmount = (relOrd.return_towing_required && relOrd.return_pickup_method === 'flatbed') ? Number(relOrd.return_flatbed_price||0) : 0;
                            const towingAmount = pickupTowingAmount + returnTowingAmount;
                            const grandTotal = selectedQuotationTotal(relOrd);
                            const servicesTotal = rawSelectedItemsTotal(relOrd);
                            const codeDiscountAmt = Math.min(Number(relOrd.code_discount_amount || 0), rawSelectedItemsTotal(relOrd));
                            const totalDiscount = selectedQuotationDiscount(relOrd) + Math.min(Number(relOrd.extra_discount_amount || 0), rawSelectedItemsTotal(relOrd));
                            return (
                              <div className="rounded-xl px-3 py-2.5 space-y-1.5" style={{ background:'rgba(0,0,0,0.08)' }}>
                                {towingAmount > 0 && (
                                  <>
                                    <div className="flex items-center justify-between text-sm">
                                      <span style={{ color:cc.sub }}>{isRtl?'إجمالي الخدمات':'Services Total'}</span>
                                      <span className="font-bold" dir="ltr" style={{ color:cc.txt }}>{servicesTotal.toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
                                    </div>
                                    {pickupTowingAmount > 0 && (
                                      <div className="flex items-center justify-between text-sm">
                                        <span style={{ color:cc.sub }}>{isRtl?'🚛 ساطحة الذهاب':'🚛 Flatbed (Outbound)'}</span>
                                        <span className="font-bold" dir="ltr" style={{ color:cc.txt }}>{pickupTowingAmount.toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
                                      </div>
                                    )}
                                    {returnTowingAmount > 0 && (
                                      <div className="flex items-center justify-between text-sm">
                                        <span style={{ color:cc.sub }}>{isRtl?'🚛 ساطحة العودة':'🚛 Flatbed (Return)'}</span>
                                        <span className="font-bold" dir="ltr" style={{ color:cc.txt }}>{returnTowingAmount.toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
                                      </div>
                                    )}
                                    <div style={{ borderTop:`1px dashed ${cc.sub}40`, margin:'6px 0' }}/>
                                  </>
                                )}
                                {totalDiscount > 0 && (
                                  <div className="flex items-center justify-between text-sm">
                                    <span style={{ color:'#dc2626' }}>{isRtl?'إجمالي الخصم':'Total Discount'}</span>
                                    <span className="font-bold" dir="ltr" style={{ color:'#dc2626' }}>-{totalDiscount.toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
                                  </div>
                                )}
                                {codeDiscountAmt > 0 && (
                                  <div className="flex items-center justify-between text-sm">
                                    <span style={{ color:'#dc2626' }}>🎟️ {isRtl?'خصم كود الخصم':'Discount Code'}</span>
                                    <span className="font-bold" dir="ltr" style={{ color:'#dc2626' }}>-{codeDiscountAmt.toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
                                  </div>
                                )}
                                <div className="flex items-center justify-between">
                                  <span className="text-sm" style={{ color:cc.sub }}>{isRtl ? 'إجمالي عرض السعر:' : 'Quotation Total:'}</span>
                                  <span className="text-lg font-black" style={{ color:cc.fg }}>{grandTotal.toFixed(3)} {isRtl ? 'ر.ق' : 'QAR'}</span>
                                </div>
                              </div>
                            );
                          })()}
                          {pendingQuoteAmt > 0.001 && (
                            <div className="flex items-center justify-between text-[12.5px] italic px-1" style={{ color:'#a16207' }}>
                              <span>{isRtl ? '⏳ خدمات بانتظار موافقتك (غير محتسبة في الإجمالي)' : '⏳ Services awaiting your approval (not in the total)'}</span>
                              <span dir="ltr">+{pendingQuoteAmt.toFixed(3)}</span>
                            </div>
                          )}
                          {/* Paid / Remaining */}
                          {(relOrd.order_items?.length > 0) && (() => {
                            const paidFromPayments = (relOrd.payments || []).reduce((s,p)=>s+Number(p.amount||0),0);
                            // A payment taken before all services were added (so it looked like
                            // "excess" at the time) is held as a pending wallet credit against
                            // this order — it's still genuinely money the customer already paid,
                            // so it must count here too, or Paid/Remaining stay stuck showing the
                            // quotation as unpaid even after the customer already covered it.
                            const pendingExcessRaw = (relOrd.wallet_transactions || [])
                              .filter(w => w.type === 'overpayment_credit' && w.status === 'pending')
                              .reduce((s,w) => s + Number(w.amount || 0), 0);
                            const paid = paidFromPayments + pendingExcessRaw;
                            // Same live, decision-aware total as "Quotation Total" above —
                            // otherwise this stays pinned to the persisted order total and
                            // doesn't move as the customer approves/rejects services before
                            // confirming.
                            const remaining = selectedQuotationTotal(relOrd) - paid;
                            const pendingExcess = remaining < -0.001 ? -remaining : 0;
                            return (
                              <div className="rounded-xl px-3 py-2 space-y-1" style={{ background:'rgba(0,0,0,0.08)' }}>
                                <div className="flex items-center justify-between">
                                  <span className="text-sm" style={{ color:cc.sub }}>{isRtl ? 'المدفوع:' : 'Paid:'}</span>
                                  <span className="text-base font-bold" style={{ color:'#22c55e' }}>{paid.toFixed(3)} {isRtl ? 'ر.ق' : 'QAR'}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="text-sm" style={{ color:cc.sub }}>{isRtl ? 'المتبقي:' : 'Remaining:'}</span>
                                  <span className="text-base font-bold" style={{ color: pendingExcess > 0.001 ? '#ef4444' : remaining > 0.001 ? cc.fg : '#22c55e' }}>{Math.max(remaining,0).toFixed(3)} {isRtl ? 'ر.ق' : 'QAR'}</span>
                                </div>
                                {pendingExcess > 0.001 && (
                                  <div className="flex items-center justify-between pt-1 mt-1" style={{ borderTop:`1px dashed ${cc.sub}40` }}>
                                    <span className="text-xs font-bold" style={{ color:C.gold }}>{isRtl ? 'الزيادة:' : 'Overpaid:'}</span>
                                    <span className="text-base font-bold" style={{ color:C.gold }}>+{pendingExcess.toFixed(3)} {isRtl ? 'ر.ق' : 'QAR'}</span>
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                          {/* Attached receipts — whether the customer uploaded it themselves or
                              staff attached it while recording a "فوري"/instant-transfer payment
                              on their behalf, it lands in the same payments table and shows here
                              the same way, so there's one shared place both sides can open it. */}
                          {(relOrd.payments || []).filter(p => p.receipt_url).length > 0 && (
                            <div className="rounded-lg overflow-hidden p-3 space-y-1.5" style={{ background:'rgba(0,0,0,0.08)' }}>
                              <p className="text-sm font-bold" style={{ color:cc.sub }}>{isRtl?'الإيصالات المرفقة':'Attached Receipts'}</p>
                              {(relOrd.payments || []).filter(p => p.receipt_url).map(p => (
                                <div key={p.id} className="flex items-center justify-between text-sm">
                                  <span style={{ color:cc.txt }}>{Number(p.amount||0).toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
                                  <button type="button"
                                    onClick={async () => {
                                      // Opened synchronously, before the await below, so Safari's
                                      // popup blocker (which only allows window.open in direct
                                      // response to the click, not after an async gap) doesn't eat it.
                                      const win = window.open('', '_blank');
                                      const url = await resolveSignedUrl(p.receipt_url, 'transfer-receipts');
                                      if (win) win.location.href = url;
                                    }}
                                    className="text-xs font-bold underline" style={{ color:cc.fg }}>
                                    {isRtl?'عرض الإيصال':'View Receipt'}
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                      {/* ── الدفع (قطع أولاً ثم شغل اليد) — يعكس الخدمات المختارة/الموافق عليها فقط ── */}
                      {relOrd && (() => {
                        const partsTotal = selectedQuotationTotal(relOrd, 'part');
                        const laborTotal = selectedQuotationTotal(relOrd, 'labor');
                        // Vehicle pickup (if this job card needs a paid flatbed tow) must be
                        // settled before parts/labor become payable — see the towing block above.
                        // Once staff confirms the car was actually picked up (towing_completed),
                        // this stops blocking even if unpaid — the fee just stays outstanding
                        // like any other balance instead of being a hard prerequisite.
                        const towingPending = relOrd.towing_required && relOrd.pickup_method === 'flatbed' && Number(relOrd.flatbed_price||0) > 0 &&
                          (relOrd.payments || []).filter(p=>p.purpose==='towing').reduce((s,p)=>s+Number(p.amount||0),0) < Number(relOrd.flatbed_price||0) - 0.001 &&
                          !relOrd.towing_completed;
                        // Payments aren't split by type in the DB, but the flow always collects parts first —
                        // so if what's already been paid covers the parts total, parts are settled even if
                        // parts_payment_status wasn't flipped to 'paid' (e.g. a manually recorded payment).
                        // Towing payments are excluded — they're a separate bucket, never counted toward parts/labor.
                        // A pending overpayment credit (see "Paid/Remaining" below) is real money the
                        // customer already paid — without it here, re-pricing a quotation down after an
                        // early payment could leave parts/labor showing as still payable even though the
                        // Paid/Remaining summary already shows the order as settled, letting the customer
                        // be charged again for money that's already sitting as wallet credit.
                        const pendingExcessForGating = (relOrd.wallet_transactions || [])
                          .filter(w => w.type === 'overpayment_credit' && w.status === 'pending')
                          .reduce((s,w) => s + Number(w.amount || 0), 0);
                        const paidSoFar = (relOrd.payments || []).filter(p=>p.purpose!=='towing').reduce((s,p)=>s+Number(p.amount||0),0) + pendingExcessForGating;
                        const partsCoveredByPayments = paidSoFar >= partsTotal - 0.001;
                        const partsRemaining = Math.max(partsTotal - paidSoFar, 0);
                        const partsIsPartial = paidSoFar > 0.001 && !partsCoveredByPayments;
                        // Once covered, show what parts actually cost (i.e. what was paid) — never 0.
                        // Only show the remaining balance while a partial payment is outstanding.
                        const partsDisplayAmount = partsIsPartial ? partsRemaining : partsTotal;
                        // The status flags (parts_payment_status/labor_payment_status) can lag behind
                        // reality (e.g. a payment recorded manually without flipping the flag) — trust
                        // the actual money recorded first, falling back to the flag otherwise. Anything
                        // paid beyond the parts total is credited toward labor (parts is always settled first).
                        const partsEffectiveStatus = partsCoveredByPayments ? 'paid' : (relOrd.parts_payment_status || 'unpaid');
                        const paidTowardLabor = Math.max(paidSoFar - partsTotal, 0);
                        const laborCoveredByPayments = paidTowardLabor >= laborTotal - 0.001;
                        const laborRemaining = Math.max(laborTotal - paidTowardLabor, 0);
                        const laborIsPartial = paidTowardLabor > 0.001 && !laborCoveredByPayments;
                        const laborDisplayAmount = laborIsPartial ? laborRemaining : laborTotal;
                        const laborEffectiveStatus = laborCoveredByPayments ? 'paid' : (relOrd.labor_payment_status || 'unpaid');
                        const partsSettled = partsCoveredByPayments || relOrd.parts_payment_status === 'paid';
                        // Parts, Labor and the combined Total button all open the moment the
                        // customer approves the quotation — no more waiting on job status or
                        // on the other one being paid first (previously Labor needed the job
                        // 'ready'/'delivered'/'completed' AND Parts already settled).
                        // A follow-up quotation's new services must be approved (or
                        // rejected) before anything can be paid — the payment
                        // functions only charge approved services.
                        const awaitingApproval = hasUndecidedService(relOrd);
                        const canPayBase = relOrd.customer_approved && relOrd.status !== 'draft' && !towingPending && !awaitingApproval;
                        const outstandingTypes = [
                          ...(partsSettled ? [] : ['parts']),
                          ...(laborCoveredByPayments ? [] : ['labor']),
                        ];
                        return (
                        <div className="-mx-3.5" style={{ borderTop:`1px solid ${cc.div}` }}>
                          {awaitingApproval && relOrd.customer_approved && (
                            <div className="mx-4 my-3 px-3 py-2.5 rounded-xl text-[13px] font-bold flex items-start gap-2" style={{ background:'rgba(239,68,68,0.08)', color:'#b91c1c', border:'1px solid rgba(239,68,68,0.25)' }}>
                              <AlertCircle size={15} className="flex-shrink-0 mt-0.5"/>
                              <span>{isRtl ? 'يوجد في عرض السعر خدمات جديدة بانتظار موافقتك. يرجى الموافقة عليها أو رفضها أولًا، ثم إتمام الدفع.' : 'Your quotation has new services awaiting your approval. Please approve or reject them first, then complete the payment.'}</span>
                            </div>
                          )}
                          {partsTotal > 0 && (
                            <PaymentRow
                              label={(isRtl ? 'قطع الغيار' : 'Parts') + (partsIsPartial ? (isRtl ? ' (المتبقي)' : ' (Remaining)') : '')}
                              amount={partsDisplayAmount}
                              status={partsEffectiveStatus}
                              canPay={canPayBase && !partsCoveredByPayments}
                              onPay={() => setPayMethodModal({ orderId: relOrd.id, types: ['parts'], amount: partsDisplayAmount })}
                              tr={tr} isRtl={isRtl} cc={cc}
                            />
                          )}
                          {laborTotal > 0 && (
                            <PaymentRow
                              label={(isRtl ? 'شغل اليد' : 'Labor') + (laborIsPartial ? (isRtl ? ' (المتبقي)' : ' (Remaining)') : '')}
                              amount={laborDisplayAmount}
                              status={laborEffectiveStatus}
                              canPay={canPayBase && !laborCoveredByPayments}
                              disabledHint={towingPending ? (isRtl ? 'ادفع تكلفة الساطحة أولاً' : 'Pay the flatbed fee first') : undefined}
                              onPay={() => setPayMethodModal({ orderId: relOrd.id, types: ['labor'], amount: laborDisplayAmount })}
                              tr={tr} isRtl={isRtl} cc={cc}
                            />
                          )}
                          {canPayBase && outstandingTypes.length > 0 && (
                            <div className="px-4 py-3" style={{ borderTop:`1px solid ${cc?cc.div:C.border}` }}>
                              <button onClick={() => setPayMethodModal({ orderId: relOrd.id, types: outstandingTypes, amount: (outstandingTypes.includes('parts')?partsDisplayAmount:0) + (outstandingTypes.includes('labor')?laborDisplayAmount:0) })}
                                className="w-full py-2.5 rounded-xl text-sm font-black transition-all active:scale-95 hover:brightness-110"
                                style={{ background: cc?cc.fg:C.gold, color: cc?cc.bg:C.btnTxt }}>
                                {isRtl ? 'ادفع الإجمالي' : 'Pay Total'}
                              </button>
                            </div>
                          )}
                        </div>
                        );
                      })()}

                          {/* Discount code — only once the quotation is actually signed (not
                              while services are still being decided, since redeem_discount_code
                              reduces the CURRENT total_parts_price/total_labor_price directly; a
                              later decision change would leave an already-applied discount
                              amount stale against a now-different total) and only while there's
                              still something left to pay. */}
                          {relOrd.customer_approved && !(Number(relOrd.code_discount_amount)>0) && (() => {
                            const paidFromPayments = (relOrd.payments || []).reduce((s,p)=>s+Number(p.amount||0),0);
                            const pendingExcessRaw = (relOrd.wallet_transactions || [])
                              .filter(w => w.type === 'overpayment_credit' && w.status === 'pending')
                              .reduce((s,w) => s + Number(w.amount || 0), 0);
                            const remaining = selectedQuotationTotal(relOrd) - (paidFromPayments + pendingExcessRaw);
                            if (remaining <= 0.001) return null;
                            const msg = discountMsg[relOrd.id];
                            return (
                              <div className="rounded-xl p-3 space-y-2" style={{ background:'rgba(0,0,0,0.08)' }}>
                                <p className="text-sm font-bold" style={{ color:cc.sub }}>{isRtl?'هل لديك كود خصم؟':'Have a discount code?'}</p>
                                <div className="flex items-center gap-2">
                                  <input value={discountInputs[relOrd.id] || ''} onChange={e=>setDiscountInputs(m=>({...m,[relOrd.id]:e.target.value.toUpperCase()}))}
                                    placeholder={isRtl?'اكتب الكود هنا':'Enter code here'} dir="ltr"
                                    className="flex-1 px-3 py-2 rounded-lg text-sm outline-none" style={{ background:'rgba(255,255,255,0.08)', color:cc.txt, border:`1px solid ${cc.sub}40` }}/>
                                  <button onClick={()=>redeemDiscountCode(relOrd.id)} disabled={discountBusyId===relOrd.id || !(discountInputs[relOrd.id]||'').trim()}
                                    className="px-4 py-2 rounded-lg text-sm font-bold flex-shrink-0 disabled:opacity-40 transition-all active:scale-95"
                                    style={{ background:C.gold, color:C.btnTxt }}>
                                    {discountBusyId===relOrd.id ? <Loader2 size={14} className="animate-spin"/> : (isRtl?'تطبيق':'Apply')}
                                  </button>
                                </div>
                                {msg && <p className="text-xs font-bold" style={{ color: msg.type==='error' ? '#ef4444' : '#22c55e' }}>{msg.text}</p>}
                              </div>
                            );
                          })()}
                            </div>
                          </OrderSection>
                        )}
                        {!jc.is_parts_only && !relOrd?.sent_to_customer && (
                          <OrderSection id={sid('quote')} num={nx()} title={isRtl ? 'عرض السعر' : 'Quotation'}>
                            <div className="flex items-center gap-2 text-sm font-bold" style={{ color:'#a16207' }}>
                              <Loader2 size={13} className="animate-spin"/>{isRtl ? 'جارٍ إعداد عرض السعر...' : 'Preparing quotation...'}
                            </div>
                          </OrderSection>
                        )}

                        {mediaCount > 0 && (
                          <OrderSection id={sid('media')} num={nx()} title={isRtl ? 'الصور والفيديوهات' : 'Photos & Videos'} right={String(mediaCount)}>
                            <MediaGallery groups={mediaGroups} isRtl={isRtl}/>
                          </OrderSection>
                        )}

                        {hasDocs && (
                          <OrderSection id={sid('docs')} num={nx()} title={isRtl ? 'المستندات' : 'Documents'}>
                            <div className="space-y-2">
                          {sent && (<>
                          {/* PDF */}
                          <button onClick={() => openQuotationPDF(relOrd, a, profile, jc, carBrandsRef, carCatsRef)}
                            className="flex items-center justify-center gap-2 w-full px-3 py-3 rounded-xl font-black text-base shadow-md hover:shadow-lg active:scale-95 transition-all"
                            style={ORDER_BTN_3D('#93404b','#5e232b','#3d151b')}>
                            <FileImage size={16}/>{isRtl ? 'فتح أمر الشغل PDF' : 'Open Job Card PDF'}
                          </button>
                          </>)}
                          {sent && (<>
                          {/* Invoice — only once staff has issued it AND the balance is fully settled */}
                          {jc.invoice_ready && (() => {
                            const pendingExcessRaw = (relOrd.wallet_transactions || [])
                              .filter(w => w.type === 'overpayment_credit' && w.status === 'pending')
                              .reduce((s,w) => s + Number(w.amount || 0), 0);
                            const paid = (relOrd.payments || []).reduce((s,p)=>s+Number(p.amount||0),0) + pendingExcessRaw;
                            // Same live, decision-aware total as the "Remaining" figure shown
                            // above — using the persisted gt here let this gate and that display
                            // silently disagree whenever a later quotation round changed pricing
                            // before the customer decided on it.
                            const remaining = selectedQuotationTotal(relOrd) - paid;
                            if (remaining > 0.001) return null;
                            return (
                              <button onClick={() => printCustomerInvoice(jc, a, relOrd, profile, carBrandsRef, carCatsRef)}
                                className="flex items-center justify-center gap-2 w-full px-3 py-2.5 rounded-xl font-bold text-base transition-all active:scale-95"
                                style={{ background:'rgba(34,197,94,0.15)', border:'1px solid rgba(34,197,94,0.35)', color:'#16a34a' }}>
                                <FileImage size={14}/>{isRtl ? 'عرض الفاتورة' : 'View Invoice'}
                              </button>
                            );
                          })()}
                          </>)}
                          {jc.invoice_ready && sent && remainingAll > 0.001 && (
                            <p className="text-[11.5px] text-center" style={{ color:'#9ca3af' }}>{isRtl ? '🧾 تظهر الفاتورة بعد سداد المبلغ بالكامل' : '🧾 The invoice appears once fully paid'}</p>
                          )}
                      {/* ── فحص الكمبيوتر ── */}
                      {(() => {
                        let computerScans = [];
                        try { computerScans = JSON.parse(jc.computer_scan_urls || '[]'); } catch {}
                        if (!computerScans.length) return null;
                        return (
                          <div className="space-y-1.5">
                            {computerScans.map((url, idx) => {
                              const label = (isRtl ? `فحص الكمبيوتر ${computerScans.length > 1 ? idx + 1 : ''}` : `Computer Scan ${computerScans.length > 1 ? idx + 1 : ''}`).trim();
                              const ext = /\.([a-zA-Z0-9]{2,5})(\?|$)/.exec(url || '')?.[1] || 'pdf';
                              return (
                                <div key={idx} className="flex items-center gap-2">
                                  <a href={url} target="_blank" rel="noreferrer"
                                    className="flex-1 min-w-0 flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-bold transition-all truncate"
                                    style={{ background:'rgba(0,0,0,0.10)', color:cc.txt }}>
                                    🖥️ {label}
                                  </a>
                                  <button onClick={() => downloadMedia(url, `${label}.${ext}`)}
                                    title={isRtl?'تحميل':'Download'}
                                    className="flex items-center justify-center w-9 h-9 rounded-xl flex-shrink-0 transition-all active:scale-95"
                                    style={{ background:'rgba(0,0,0,0.10)', color:cc.txt }}>
                                    <Download size={14}/>
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        );
                      })()}

                      {/* ── تجديد الاستمارة: التفويض + نتيجة الفحص الفني ── */}
                      {(a.renewal_request?.authorization || jc.inspection_result) && (() => {
                        let inspectionPhotos = [];
                        try { inspectionPhotos = JSON.parse(jc.inspection_image_urls || '[]'); } catch {}
                        return (
                          <div className="space-y-1.5">
                            {a.renewal_request?.authorization && (
                              <button onClick={() => openAuthorizationLetter(a.renewal_request.authorization)}
                                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-bold transition-all active:scale-[0.98]"
                                style={{ background:'rgba(0,0,0,0.10)', color:cc.txt }}>
                                <FileImage size={14}/>{isRtl ? 'عرض خطاب التفويض' : 'View authorization letter'}
                              </button>
                            )}
                            {jc.inspection_result && (
                              <div className="rounded-xl px-3 py-2 text-sm font-bold" style={{ background:'rgba(0,0,0,0.10)', color:cc.txt }}>
                                <span>{isRtl ? 'نتيجة الفحص الفني: ' : 'Technical inspection: '}</span>
                                <span style={{ color: jc.inspection_result === 'passed' ? '#4ade80' : '#f87171' }}>
                                  {jc.inspection_result === 'passed' ? (isRtl ? 'نجحت ✅' : 'Passed ✅') : (isRtl ? 'رسبت ❌' : 'Failed ❌')}
                                </span>
                                {inspectionPhotos.map((url, i) => (
                                  <a key={i} href={url} target="_blank" rel="noreferrer" className="block mt-1.5 underline font-semibold" style={{ color:cc.fg }}>
                                    🖼️ {isRtl ? `صورة الفحص الفني ${inspectionPhotos.length > 1 ? i + 1 : ''}` : `Inspection photo ${inspectionPhotos.length > 1 ? i + 1 : ''}`}
                                  </a>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })()}

                            </div>
                          </OrderSection>
                        )}

                        <OrderSection id={sid('details')} num={nx()} title={isRtl ? 'تفاصيل الطلب' : 'Order Details'}>
                      {/* ── العنوان (الخدمات المعتمدة) والشكوى وملاحظات الموظف — كانت جوه الهيدر الدايم الظهور، اتنقلت هنا عشان الهيدر يفضل صغير ── */}
                      {(() => {
                        const svcs = parseServices(a.service_type);
                        let titleNode;
                        if (svcs) {
                          titleNode = (
                            <div className="flex flex-wrap gap-1 mb-1">
                              {svcs.map((s, i) => (
                                <span key={i} className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                                  style={{ background:'rgba(0,0,0,0.10)', color:cc.txt }}>
                                  {s.name || s}
                                </span>
                              ))}
                            </div>
                          );
                        } else {
                          // Walk-in appointments store the literal Arabic placeholder
                          // "استقبال مباشر" as service_type since there's no formal service
                          // list yet — once staff build the quotation, the real approved
                          // service names live on the order's items instead, and are both a
                          // truer title and correctly bilingual (the raw placeholder isn't).
                          const approvedServiceNames = relOrd?.order_items?.length ? [...new Set(
                            relOrd.order_items
                              .filter(it => {
                                if (!relOrd.customer_approved && !relOrd.customer_rejected) return true;
                                const decisions = relOrd.service_decisions || {};
                                const k = it.service_name?.group_id || it.service_name?.ar || it.service_name?.en;
                                return !k || decisions[k] !== 'rejected';
                              })
                              .map(it => (isRtl ? it.service_name?.ar : it.service_name?.en) || it.service_name?.ar || it.service_name?.en)
                              .filter(Boolean)
                          )] : [];
                          const svcLabel = approvedServiceNames.length ? approvedServiceNames.join(' · ') : (a.service_type || '—');
                          titleNode = <p className="text-base font-bold" style={{ color:cc.txt }}>{svcLabel}</p>;
                        }
                        return (
                          <div>
                            {!linkedPO && titleNode}
                            {jc.customer_complaints && (
                              <p className="text-base font-bold mt-1.5" style={{ color:cc.txt }}>{jc.customer_complaints}</p>
                            )}
                            {jc.general_notes?.ar && (
                              <p className="text-sm mt-1.5" style={{ color:cc.sub }}>
                                📝 {isRtl ? jc.general_notes.ar : (jc.general_notes.en || jc.general_notes.ar)}
                              </p>
                            )}
                          </div>
                        );
                      })()}
                          <div className="mt-2 space-y-0">
                            {car && (
                              <div className="flex items-center justify-between gap-2 text-[13px] py-1.5" style={{ borderBottom:'1px solid #f3f4f6' }}>
                                <span style={{ color:'#6b7280' }}>{isRtl ? 'السيارة' : 'Car'}</span>
                                <span className="font-bold text-end" style={{ color:'#1f2937' }}>{[carTypeLabel(car, carBrandsRef, lang), carCategoryLabel(car, carCatsRef, lang), car.production_year].filter(Boolean).join(' · ')}{car.plate_number ? ` · ${car.plate_number}` : ''}</span>
                              </div>
                            )}
                            {a.appointment_date && (
                              <div className="flex items-center justify-between gap-2 text-[13px] py-1.5" style={{ borderBottom:'1px solid #f3f4f6' }}>
                                <span style={{ color:'#6b7280' }}>{isRtl ? 'تاريخ الموعد' : 'Appointment date'}</span>
                                <span className="font-bold" style={{ color:'#1f2937' }}>{a.appointment_date}</span>
                              </div>
                            )}
                            {jc.mileage_in && (
                              <div className="flex items-center justify-between gap-2 text-[13px] py-1.5" style={{ borderBottom:'1px solid #f3f4f6' }}>
                                <span style={{ color:'#6b7280' }}>{isRtl ? 'عداد الكيلومترات عند الاستلام' : 'Odometer at drop-off'}</span>
                                <span className="font-bold" dir="ltr" style={{ color:'#1f2937' }}>{Number(jc.mileage_in).toLocaleString('en-US')} {isRtl ? 'كم' : 'KM'}</span>
                              </div>
                            )}
                            {(jc.mileage_out || jc.mileage_in) && (
                              <div className="flex items-center justify-between gap-2 text-[13px] py-1.5">
                                <span style={{ color:'#6b7280' }}>{isRtl ? 'عداد الكيلومترات عند التسليم' : 'Odometer at pickup'}</span>
                                {jc.mileage_out
                                  ? <span className="font-bold" dir="ltr" style={{ color:'#1f2937' }}>{Number(jc.mileage_out).toLocaleString('en-US')} {isRtl ? 'كم' : 'KM'}</span>
                                  : <span className="font-semibold" style={{ color:'#9ca3af' }}>{isRtl ? 'يُسجَّل عند التسليم' : 'Recorded at delivery'}</span>}
                              </div>
                            )}
                          </div>
                        </OrderSection>
                      </div>
                        );
                      })()}

                    </div>
                  );
                })}
              </div>
            );
          })()}

          {/* ── الحالية (تابع): طلبات قطع الغيار الجارية ── */}
          {tab==='active' && activePartOrders.length > 0 && (
            <div className="space-y-3">
              {activePartOrders.map((po, pi) => renderPartCard(po, pi))}
            </div>
          )}

          {/* ── الملغية: مواعيد وطلبات قطع غيار ملغية، مدمجة في تاب واحد ── */}
          {tab==='cancelled' && cancelledIsEmpty && (
            <div className="py-16 text-center space-y-2" style={{ color:C.muted }}>
              <X size={44} className="mx-auto opacity-25"/>
              <p className="text-base">{isRtl ? 'لا توجد طلبات ملغية' : 'No cancelled orders'}</p>
            </div>
          )}
          {tab==='cancelled' && cancelledAppts.length > 0 && (() => {
            return (
              <div className="space-y-3">
                {cancelledAppts.map((a, ai) => {
                  const cc  = CARD_BG_CYCLE[ai % 2];
                  const car = a.cars;
                  const jcNumbers = (a.job_cards || []).map(j => j.job_number).filter(Boolean).join(' · ');
                  const cancelledByLabel = a.cancelled_by === 'staff'
                    ? (isRtl ? 'أُلغي بواسطة سندك' : 'Cancelled by SNDK')
                    : (isRtl ? 'أُلغي بواسطتك' : 'Cancelled by you');
                  return (
                    <div key={a.id} className="rounded-2xl p-4 space-y-3"
                      style={{ background:cc.bg, border:'1px solid rgba(239,68,68,0.4)' }}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          {categoryOf(a) && (
                            <span className="inline-block text-[11px] font-bold px-2 py-0.5 rounded-full mb-1.5" style={{ background:`${C.gold}20`, color:C.gold }}>
                              {categoryOf(a)}
                            </span>
                          )}
                          {(() => {
                            const svcs = parseServices(a.service_type);
                            return svcs ? (
                              <div className="flex flex-wrap gap-1.5">
                                {svcs.map((s, i) => (
                                  <span key={i} className="text-sm font-semibold px-2.5 py-1 rounded-full"
                                    style={{ background:'rgba(0,0,0,0.12)', color:cc.txt, border:`1px solid ${cc.fg}40` }}>
                                    {s.name || s}
                                  </span>
                                ))}
                              </div>
                            ) : <p className="font-bold text-base" style={{ color:cc.txt }}>{a.service_type||'—'}</p>;
                          })()}
                          {car && (
                            <p className="text-sm mt-1.5 flex items-center gap-1.5" style={{ color:cc.sub }}>
                              <img key={car.id} src={carLogoUrlFor(car, carBrandsRef)} alt=""
                                onError={e => { e.target.style.display = 'none'; }}
                                className="w-6 h-6 object-contain flex-shrink-0"/>
                              {[carTypeLabel(car, carBrandsRef, lang), carCategoryLabel(car, carCatsRef, lang), car.production_year].filter(Boolean).join(' · ')}
                            </p>
                          )}
                          {jcNumbers && (
                            <p className="text-[11px] mt-0.5 font-mono" style={{ color:cc.sub }}>{jcNumbers}</p>
                          )}
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-sm font-bold flex-shrink-0"
                          style={{ background:'rgba(239,68,68,0.15)', color:'#ef4444' }}>
                          {APPT_ST.cancelled.label}
                        </span>
                      </div>
                      {(a.appointment_date || a.appointment_time) && (
                        <div className="flex items-center gap-2 text-sm" style={{ color:cc.sub }}>
                          <Calendar size={11}/>
                          <span>{a.appointment_date}</span>
                          {a.appointment_time && <span style={{ color:cc.sub }}>· {a.appointment_time}</span>}
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-sm font-semibold" style={{ color:'#ef4444' }}>
                        <X size={11}/>
                        <span>{cancelledByLabel}</span>
                        {a.cancelled_at && <span style={{ color:cc.sub, fontWeight:600 }}>· {new Date(a.cancelled_at).toLocaleDateString(isRtl?'ar-EG':'en-GB')}</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}

          {/* ── الملغية (تابع): طلبات قطع الغيار الملغية/المرفوضة ── */}
          {tab==='cancelled' && cancelledPartOrders.length > 0 && (
            <div className="space-y-3">
              {cancelledPartOrders.map((po, pi) => renderPartCard(po, pi))}
            </div>
          )}
        </>
      )}

      {sigModal.open && (
        <SignatureModal
          isRtl={isRtl}
          theme={theme}
          hasParts={(orders.find(o => o.id === sigModal.orderId)?.order_items || []).some(i => i.item_type === 'part')}
          onConfirm={approveWithSignature}
          onClose={() => setSigModal({ open:false, orderId:null })}
        />
      )}

      {phoneRejectionSigModal.open && (
        <SignatureModal
          isRtl={isRtl}
          theme={theme}
          hasParts={false}
          title={isRtl ? 'توقيع على الرفض' : 'Rejection Signature'}
          subtitle={isRtl ? 'وقّع لتأكيد رفضك لكل الخدمات المعروضة' : 'Sign to confirm you rejected all proposed services'}
          confirmLabel={isRtl ? 'تأكيد الرفض' : 'Confirm Rejection'}
          onConfirm={signPhoneRejection}
          onClose={() => setPhoneRejectionSigModal({ open:false, orderId:null })}
        />
      )}

      {payMethodModal && (
        <PaymentMethodModal
          orderId={payMethodModal.orderId}
          types={payMethodModal.types}
          amount={payMethodModal.amount}
          user={user}
          customerName={profile?.full_name}
          isRtl={isRtl}
          tr={tr}
          onClose={() => setPayMethodModal(null)}
          onDone={(types, opts) => {
            setPayMethodModal(null);
            // A gateway payment already showed its own "تم الدفع بنجاح" alert
            // inside the modal — this generic message is only for the
            // manual-method (cash/transfer) request flow.
            if (opts?.gateway) return;
            alert(isRtl ? 'تم إرسال طلبك — سيتواصل معك فريقنا لإتمام الدفع' : "Your request has been sent — our team will contact you to complete the payment");
          }}
        />
      )}

      {viewPartOrder && (
        <PartOrderDetailModal
          partOrder={viewPartOrder}
          lang={lang}
          isRtl={isRtl}
          profile={profile}
          carBrands={carBrandsRef}
          carCategories={carCatsRef}
          onClose={() => setViewPartOrder(null)}
          onPay={(amountDue) => { setPayPartOrderModal({ partOrderId:viewPartOrder.id, amount:amountDue, requestNumber:viewPartOrder.request_number }); setViewPartOrder(null); }}
        />
      )}

      {payPartOrderModal && (
        <PartOrderPaymentModal
          partOrderId={payPartOrderModal.partOrderId}
          amount={payPartOrderModal.amount}
          requestNumber={payPartOrderModal.requestNumber}
          customerName={profile?.full_name}
          isRtl={isRtl}
          tr={tr}
          onClose={() => setPayPartOrderModal(null)}
          onDone={(opts) => {
            setPayPartOrderModal(null);
            loadPartOrders();
            if (opts?.gateway) return;
            alert(isRtl ? 'تم إرسال طلبك — سيتواصل معك فريقنا لإتمام الدفع' : "Your request has been sent — our team will contact you to complete the payment");
          }}
        />
      )}

      {bookingAppt && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" style={{ background:'rgba(0,0,0,0.6)' }} onClick={e=>{ if(e.target===e.currentTarget) setBookingAppt(null); }}>
          <div className="rounded-2xl w-full max-w-sm p-5 space-y-4" style={{ background:C.card }} dir={isRtl?'rtl':'ltr'}>
            <div className="flex items-center justify-between">
              <p className="font-black" style={{ color:C.cardText }}>{isRtl ? 'احجز موعد استلام السيارة' : 'Book a Car Drop-off Time'}</p>
              <button onClick={() => setBookingAppt(null)} className="p-1 rounded-lg" style={{ color:C.cardMuted }}><X size={16}/></button>
            </div>
            <div>
              <label className="text-xs font-bold mb-1.5 block" style={{ color:C.cardMuted }}>{isRtl?'التاريخ':'Date'}</label>
              <input type="date" value={bookDate} min={qatarTodayStr()}
                onChange={e => {
                  const v = e.target.value;
                  if (v && isFriday(v)) { alert(isRtl ? 'يوم الجمعة إجازة — من فضلك اختر يوماً آخر' : "We're closed on Fridays — please pick another day"); return; }
                  setBookDate(v); setBookTimeKey('');
                }}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none" style={{ background:C.input, border:`1px solid ${C.border}`, color:C.cardText }}/>
            </div>
            {bookDate && (
              loadingBookSlots ? (
                <div className="flex justify-center py-4"><Loader2 size={18} className="animate-spin" style={{ color:C.gold }}/></div>
              ) : bookBlockedWarning ? (
                <p className="text-sm font-bold text-center" style={{ color:'#ef4444' }}>{bookBlockedWarning}</p>
              ) : (
                <div>
                  <label className="text-xs font-bold mb-1.5 block" style={{ color:C.cardMuted }}>{isRtl?'الوقت':'Time'}</label>
                  <div className="grid grid-cols-2 gap-2">
                    {bookTimeSlots.map(slot => {
                      const booked = bookSlotCounts[slot.slot_key] || 0;
                      const full = booked >= slot.capacity || isSlotTooSoon(bookDate, slot.slot_key);
                      const selected = bookTimeKey === slot.slot_key;
                      return (
                        <button key={slot.slot_key} disabled={full} onClick={() => setBookTimeKey(slot.slot_key)}
                          className="py-2 rounded-xl text-sm font-bold transition-all disabled:opacity-40 disabled:line-through"
                          style={selected ? { background:C.gold, color:C.btnTxt } : { background:C.input, color:C.cardText, border:`1px solid ${C.border}` }}>
                          {isRtl ? slot.label_ar : (slot.label_en||slot.label_ar)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )
            )}
            <button onClick={confirmBooking} disabled={!bookDate || !bookTimeKey || confirmingBooking}
              className="w-full py-3 rounded-xl font-black text-sm flex items-center justify-center gap-2 disabled:opacity-40"
              style={{ background:C.gold, color:C.btnTxt }}>
              {confirmingBooking ? <Loader2 size={14} className="animate-spin"/> : <Check size={14}/>}
              {isRtl ? 'تأكيد الحجز' : 'Confirm Booking'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── HOME VIEW ──────────────────────────────────────────────────────────
// ── Announcement preset styles (must match admin ANN_PRESETS) ────────────
const ANN_PRESETS = {
  egypt:  { bg:'linear-gradient(180deg,#CE1126 33.33%,#FFFFFF 33.33% 66.67%,#000000 66.67%)', overlay:'rgba(0,0,0,0.48)', shadow:'rgba(206,17,38,0.45)' },
  qatar:  { bg:'linear-gradient(90deg,#8D1B3D 80%,#FFFFFF 80%)',                              overlay:'rgba(0,0,0,0.45)', shadow:'rgba(141,27,61,0.5)'  },
  maroon: { bg:'linear-gradient(135deg,#8A1538 0%,#3D0818 100%)',                              overlay:'rgba(0,0,0,0.18)', shadow:'rgba(114,47,55,0.45)' },
  gold:   { bg:'linear-gradient(135deg,#B8860B 0%,#7A5C0A 100%)',                              overlay:'rgba(0,0,0,0.3)',  shadow:'rgba(184,134,11,0.5)' },
  blue:   { bg:'linear-gradient(135deg,#1e3a8a 0%,#1e40af 100%)',                              overlay:'rgba(0,0,0,0.3)',  shadow:'rgba(30,58,138,0.5)'  },
  green:  { bg:'linear-gradient(135deg,#14532d 0%,#166534 100%)',                              overlay:'rgba(0,0,0,0.3)',  shadow:'rgba(20,83,45,0.5)'   },
  purple: { bg:'linear-gradient(135deg,#4c1d95 0%,#5b21b6 100%)',                              overlay:'rgba(0,0,0,0.3)',  shadow:'rgba(76,29,149,0.5)'  },
};

// Matches the exact "توفير قطع غيار"/"Spare Parts" category name — the one
// tile that routes into the dedicated parts flow instead of the normal
// cart/booking flow.
const PARTS_CAT_NAMES = new Set(['توفير قطع غيار', 'Spare Parts']);

// ── Compliance landing (see COMPLIANCE_MODE above) — shown instead of
// HomeView to a not-logged-in visitor, describing only SNDK's two licensed
// Commercial Registration activities. Existing customers aren't affected:
// the "Sign In" button here routes into the exact same AuthModal/flow they'd
// normally use, and the full app resumes as soon as they're logged in.
const COMPLIANCE_ACTIVITIES = {
  ar: [
    {
      title: '١. الوساطة في خدمات دعم الأعمال',
      items: [
        { t:'منصة ربط العملاء بمزودي الخدمات', d:'نساعد عملاءنا على إيجاد مزودي الخدمات المناسبين ومقارنة الخيارات بسهولة.' },
        { t:'حجز وتنسيق المواعيد', d:'نرتّب مواعيد الخدمة ونتابعها من الطلب وحتى الإتمام.' },
        { t:'التواصل وتسهيل الخدمة', d:'نُسهّل التواصل بين الأطراف لإتمام الخدمة بسلاسة.' },
      ],
      explain: 'باختصار، نُنسّق ونُسهّل التواصل بين عملائنا ومزودي الخدمات المختلفين، من الطلب وحتى إتمام الخدمة.',
    },
    {
      title: '٢. التجارة الإلكترونية (البيع بالجملة)',
      items: [
        { t:'البيع بالجملة والتجزئة عبر الإنترنت', d:'نوفر منتجات متنوعة للبيع أونلاين بأسعار تنافسية.' },
        { t:'التوصيل حتى باب المنزل', d:'نوصّل طلباتكم مباشرة إلى عنوانكم.' },
        { t:'مقارنة الأسعار وأفضل العروض', d:'نساعدكم في الحصول على أفضل سعر وجودة متاحة.' },
      ],
      explain: 'باختصار، يمكننا توفير أي منتج تودّ شراءه عبر الإنترنت وتوصيله حتى باب منزلك، بأسعار تنافسية وجودة موثوقة.',
    },
  ],
  en: [
    {
      title: '1. Business-Support Intermediation',
      items: [
        { t:'Customer-to-Provider Matching', d:'We help customers find the right service providers and compare options easily.' },
        { t:'Booking & Appointment Coordination', d:'We arrange and follow up on service appointments from request to completion.' },
        { t:'Facilitating Communication', d:'We facilitate communication between parties to complete the service smoothly.' },
      ],
      explain: 'In short, we coordinate and facilitate communication between our customers and various service providers, from request to completion.',
    },
    {
      title: '2. E-Commerce (Online Wholesale)',
      items: [
        { t:'Online Wholesale & Retail', d:'We offer a range of products for sale online at competitive prices.' },
        { t:'Doorstep Delivery', d:'We deliver your orders directly to your address.' },
        { t:'Price Comparison & Best Offers', d:'We help you get the best available price and quality.' },
      ],
      explain: 'In short, we can supply anything you want to buy online, delivered straight to your doorstep, at competitive prices and reliable quality.',
    },
  ],
};

function ComplianceLandingView({ isRtl, setAuthModal }) {
  const activities = COMPLIANCE_ACTIVITIES[isRtl ? 'ar' : 'en'];
  return (
    <div className="max-w-lg mx-auto p-4 md:p-8 space-y-6 text-center">
      <img src="/logo-gear-email.png" alt="SNDK" className="w-20 h-20 mx-auto" style={{ opacity:0.9 }}/>
      <h1 className="text-2xl font-black" style={{ color:C.text }}>سندك — SNDK</h1>
      <div className="space-y-5">
        {activities.map((act, i) => (
          <div key={i} className="rounded-2xl p-6 text-start space-y-4" style={{ background:C.panel, border:`1px solid ${C.border}` }} dir={isRtl?'rtl':'ltr'}>
            <p className="font-black text-lg" style={{ color:'#8A1538' }}>{act.title}</p>
            <div className="space-y-3">
              {act.items.map((it, j) => (
                <div key={j}>
                  <p className="text-base font-bold" style={{ color:C.text }}>{it.t}</p>
                  <p className="text-sm mt-1" style={{ color:C.muted }}>{it.d}</p>
                </div>
              ))}
            </div>
            <p className="text-base pt-3" style={{ color:C.muted, borderTop:`1px solid ${C.border}` }}>{act.explain}</p>
          </div>
        ))}
      </div>
      <button onClick={()=>setAuthModal('signin')}
        className="px-8 py-3 rounded-xl font-black text-sm transition-all active:scale-95" style={{ background:C.gold, color:C.btnTxt }}>
        {isRtl ? 'تسجيل الدخول' : 'Sign In'}
      </button>
    </div>
  );
}

// ── Compliance services page (see COMPLIANCE_MODE above) — shown instead of
// the real ServicesView to a not-logged-in visitor. Deliberately generic,
// non-automotive example services grouped under the same two licensed
// activities as ComplianceLandingView, with nothing bookable/interactive.
const COMPLIANCE_SERVICE_GROUPS = {
  ar: [
    { title:'الوساطة في خدمات دعم الأعمال', items:[
      { t:'حجز الخدمات المنزلية', d:'ربط العملاء بمقدمي خدمات الصيانة المنزلية والتنظيف.' },
      { t:'التوصيل والمشاوير', d:'تنسيق طلبات التوصيل والمشاوير بين العملاء ومقدمي الخدمة.' },
      { t:'حجز المواعيد الشخصية', d:'تسهيل حجز مواعيد الخدمات الشخصية والمهنية.' },
      { t:'الوساطة التجارية بين الشركات', d:'ربط الشركات بمزودي الخدمات والموردين المناسبين.' },
    ]},
    { title:'التجارة الإلكترونية (البيع أونلاين)', items:[
      { t:'التسوق الإلكتروني', d:'تصفح وشراء مجموعة متنوعة من المنتجات أونلاين.' },
      { t:'البيع بالجملة للمتاجر', d:'توفير منتجات بالجملة للمتاجر والموزعين.' },
      { t:'التوصيل حتى باب المنزل', d:'توصيل الطلبات مباشرة لعنوان العميل.' },
      { t:'مقارنة الأسعار والعروض', d:'مساعدة العملاء في العثور على أفضل سعر وجودة.' },
    ]},
  ],
  en: [
    { title:'Business-Support Intermediation', items:[
      { t:'Home Services Booking', d:'Connecting customers with home maintenance and cleaning providers.' },
      { t:'Delivery & Errands', d:'Coordinating delivery and errand requests between customers and providers.' },
      { t:'Personal Appointment Booking', d:'Facilitating bookings for personal and professional services.' },
      { t:'B2B Brokerage', d:'Connecting businesses with suitable service providers and suppliers.' },
    ]},
    { title:'E-Commerce (Online Sales)', items:[
      { t:'Online Shopping', d:'Browse and purchase a variety of products online.' },
      { t:'Wholesale for Retailers', d:'Supplying bulk products to shops and distributors.' },
      { t:'Doorstep Delivery', d:"Delivering orders directly to the customer's address." },
      { t:'Price Comparison & Deals', d:'Helping customers find the best available price and quality.' },
    ]},
  ],
};

function ComplianceServicesView({ isRtl }) {
  const groups = COMPLIANCE_SERVICE_GROUPS[isRtl ? 'ar' : 'en'];
  return (
    <div className="max-w-2xl mx-auto p-4 md:p-8 space-y-8">
      <h1 className="text-2xl font-black text-center" style={{ color:C.text }}>{isRtl?'خدماتنا':'Our Services'}</h1>
      {groups.map((g, i) => (
        <div key={i} className="space-y-3" dir={isRtl?'rtl':'ltr'}>
          <p className="font-black text-lg" style={{ color:'#8A1538' }}>{g.title}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {g.items.map((it, j) => (
              <div key={j} className="rounded-2xl p-4 text-start" style={{ background:C.panel, border:`1px solid ${C.border}` }}>
                <p className="text-base font-bold" style={{ color:C.text }}>{it.t}</p>
                <p className="text-sm mt-1" style={{ color:C.muted }}>{it.d}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// "أحمد م." style — never the reviewer's full name, computed client-side so
// the reviews table never needs to expose another customer's profile row
// (profiles' own RLS only ever allows reading your own row).
function maskReviewerName(fullName, isRtl) {
  const parts = (fullName || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return isRtl ? 'عميل سندك' : 'SNDK Customer';
  const first = parts[0];
  const lastInitial = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return lastInitial ? `${first} ${lastInitial}.` : first;
}

// A public, login-free review page for a staff-shared link
// (?review=<review_share_token>) — unlike every other staff-shared link in
// this app (?jc=, the referral code, etc.), this one is deliberately usable
// with no account at all: the token is the only thing that gates it, and
// the whole flow goes through get_public_review_status/submit_public_review
// (security-definer RPCs, resolved purely by token) instead of the normal
// job_cards/reviews RLS, which is always keyed on auth.uid(). Staff get this
// link from the Reviews screen in sndk-admin, generated once per job card.
function PublicReviewView({ isRtl, token }) {
  const [state, setState] = useState('loading'); // loading | invalid | already | form | submitted
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) { setState('invalid'); return; }
    supabase.rpc('get_public_review_status', { p_token: token }).then(({ data, error }) => {
      const row = Array.isArray(data) ? data[0] : data;
      if (error || !row?.valid) { setState('invalid'); return; }
      setState(row.already_reviewed ? 'already' : 'form');
    }).catch(() => setState('invalid'));
  }, [token]);

  const submit = async () => {
    if (!rating || saving) return;
    setSaving(true);
    setError('');
    const { error } = await supabase.rpc('submit_public_review', {
      p_token: token, p_rating: rating, p_comment: comment.trim() || null,
    });
    setSaving(false);
    if (error) {
      setError(error.message?.includes('already_reviewed')
        ? (isRtl ? 'تم تقييم هذه الخدمة من قبل' : 'This service has already been reviewed')
        : (isRtl ? 'حدث خطأ، حاول مرة أخرى' : 'Something went wrong, please try again'));
      return;
    }
    setState('submitted');
  };

  if (state === 'loading') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 size={28} className="animate-spin" style={{ color: C.gold }}/>
      </div>
    );
  }

  if (state === 'invalid') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-2 px-4 text-center">
        <img src="/logo-static.png" alt="SNDK" className="h-12 mb-2"/>
        <p className="text-lg font-bold" style={{ color: C.text }}>{isRtl ? 'هذا الرابط غير صالح' : 'This link is invalid'}</p>
        <p className="text-sm" style={{ color: C.muted }}>{isRtl ? 'تواصل مع فريق سندك لو تحتاج رابط تقييم جديد' : 'Contact SNDK if you need a new review link'}</p>
      </div>
    );
  }

  if (state === 'already' || state === 'submitted') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 px-4 text-center">
        <img src="/logo-static.png" alt="SNDK" className="h-12 mb-1"/>
        <div className="flex gap-1">
          {[1,2,3,4,5].map(n => <Star key={n} size={26} style={{ color: C.gold }} fill={C.gold}/>)}
        </div>
        <p className="text-lg font-bold" style={{ color: C.text }}>
          {isRtl ? 'شكرًا لتقييمك! 🙏' : 'Thank you for your review! 🙏'}
        </p>
        <p className="text-sm" style={{ color: C.muted }}>
          {isRtl ? 'رأيك يهمنا ويساعدنا نقدّم خدمة أفضل' : 'Your feedback matters and helps us serve you better'}
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto p-4 md:p-6 min-h-[60vh] flex flex-col justify-center space-y-5">
      <div className="text-center">
        <img src="/logo-static.png" alt="SNDK" className="h-12 mx-auto mb-3"/>
        <h1 className="text-xl font-black" style={{ color: C.text }}>{isRtl ? 'قيّم تجربتك' : 'Rate Your Experience'}</h1>
        <p className="text-sm mt-1" style={{ color: C.muted }}>
          {isRtl ? 'اكتب ملاحظاتك لكي نستفيد من رأيك، فهو مهم لنا' : 'Share your feedback — it really matters to us'}
        </p>
      </div>
      <div className="flex items-center justify-center gap-2 py-2">
        {[1,2,3,4,5].map(n => (
          <button key={n} onMouseEnter={()=>setHoverRating(n)} onMouseLeave={()=>setHoverRating(0)} onClick={()=>setRating(n)}>
            <Star size={38} style={{ color:(hoverRating||rating)>=n ? C.gold : C.border }} fill={(hoverRating||rating)>=n ? C.gold : 'none'}/>
          </button>
        ))}
      </div>
      <textarea rows={4} value={comment} onChange={e=>setComment(e.target.value)}
        placeholder={isRtl ? 'شاركنا رأيك (اختياري)' : 'Share your thoughts (optional)'}
        className="w-full px-3 py-2.5 rounded-xl text-sm resize-none outline-none"
        style={{ background:C.input, border:`1px solid ${C.border}`, color:C.text }}/>
      {error && <p className="text-sm text-center" style={{ color:'#ef4444' }}>{error}</p>}
      <button onClick={submit} disabled={!rating || saving}
        className="w-full py-3 rounded-xl text-sm font-black flex items-center justify-center gap-2 disabled:opacity-40 transition-all"
        style={{ background:C.gold, color:C.btnTxt }}>
        {saving && <Loader2 size={14} className="animate-spin"/>}
        {isRtl ? 'إرسال التقييم' : 'Submit Review'}
      </button>
    </div>
  );
}

function ReviewSubmitModal({ isRtl, jobCardId, profile, onClose, onSubmitted }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!rating || saving) return;
    setSaving(true);
    const { error } = await supabase.from('reviews').insert({
      job_card_id: jobCardId,
      profile_id: profile?.id,
      rating,
      comment: comment.trim() || null,
      reviewer_display_name: maskReviewerName(profile?.full_name, isRtl),
    });
    setSaving(false);
    if (error) { alert((isRtl?'حدث خطأ: ':'Something went wrong: ') + error.message); return; }
    onSubmitted?.();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="rounded-2xl w-full max-w-sm p-5 space-y-4" onClick={e=>e.stopPropagation()}
        style={{ background:C.panel, border:`1px solid ${C.border}` }}>
        <div className="flex items-center justify-between">
          <h3 className="font-black text-base" style={{ color:C.text }}>{isRtl?'قيّم تجربتك':'Rate Your Experience'}</h3>
          <button onClick={onClose} className="p-1" style={{ color:C.muted }}><X size={18}/></button>
        </div>
        <div className="flex items-center justify-center gap-1.5 py-2">
          {[1,2,3,4,5].map(n => (
            <button key={n} onMouseEnter={()=>setHoverRating(n)} onMouseLeave={()=>setHoverRating(0)} onClick={()=>setRating(n)}>
              <Star size={32} style={{ color:(hoverRating||rating)>=n ? C.gold : C.border }} fill={(hoverRating||rating)>=n ? C.gold : 'none'}/>
            </button>
          ))}
        </div>
        <textarea rows={3} value={comment} onChange={e=>setComment(e.target.value)}
          placeholder={isRtl ? 'شاركنا رأيك (اختياري)' : 'Share your thoughts (optional)'}
          className="w-full px-3 py-2.5 rounded-xl text-sm resize-none outline-none"
          style={{ background:C.input, border:`1px solid ${C.border}`, color:C.text }}/>
        <button onClick={submit} disabled={!rating || saving}
          className="w-full py-3 rounded-xl text-sm font-black flex items-center justify-center gap-2 disabled:opacity-40 transition-all"
          style={{ background:C.gold, color:C.btnTxt }}>
          {saving && <Loader2 size={14} className="animate-spin"/>}
          {isRtl ? 'إرسال التقييم' : 'Submit Review'}
        </button>
      </div>
    </div>
  );
}

function HomeView({ lang, tr, isRtl, onBookNow, goServices, serviceCategories, allSubServices, cart, addToCart, removeFromCart, expanded, setExpanded, theme, homeAnnouncements, user, profile, goOrders, goParts, goRenewal, goCare, goPeriodic, goDiagnosis, pendingQuotCount, pendingReviewCount, pendingReviewJobCardId, onReviewSubmitted }) {
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const cats = serviceCategories.map(enrichCat);
  const goToCat = (cat) => {
    // Only routes into the real parts flow once staff have turned off
    // "Coming Soon" for this category — until then it behaves exactly like
    // the other not-yet-live tiles (still visually shows the overlay).
    if (!cat.comingSoon && (PARTS_CAT_NAMES.has(cat.ar) || PARTS_CAT_NAMES.has(cat.en))) { goParts?.(); return; }
    if (RENEWAL_CAT_NAMES.has(cat.ar) || RENEWAL_CAT_NAMES.has(cat.en)) { goRenewal?.(); return; }
    if (CARE_CAT_NAMES.has(cat.ar) || CARE_CAT_NAMES.has(cat.en)) { goCare?.(); return; }
    if (PERIODIC_CAT_NAMES.has(cat.ar) || PERIODIC_CAT_NAMES.has(cat.en)) { goPeriodic?.(); return; }
    if (DIAGNOSIS_CAT_NAMES.has(cat.ar) || DIAGNOSIS_CAT_NAMES.has(cat.en)) { goDiagnosis?.(); return; }
    // Everything else (the "plain accordion" categories) just toggles
    // inline below the grid instead of navigating anywhere — there's no
    // separate Services page anymore to navigate to.
    setExpanded(expanded === cat.id ? null : cat.id);
  };

  // Slideshow state
  const [annIdx, setAnnIdx] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (homeAnnouncements.length <= 1) { setAnnIdx(0); return; }
    const timer = setInterval(() => {
      setFading(true);
      setTimeout(() => {
        setAnnIdx(i => (i + 1) % homeAnnouncements.length);
        setFading(false);
      }, 350);
    }, 30000);
    return () => clearInterval(timer);
  }, [homeAnnouncements.length]);

  const goSlide = (i) => {
    if (i === annIdx) return;
    setFading(true);
    setTimeout(() => { setAnnIdx(i); setFading(false); }, 350);
  };

  const ann = homeAnnouncements[annIdx] || null;
  const annStyle = ann ? (ANN_PRESETS[ann.style] || ANN_PRESETS.maroon) : null;

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-4xl md:mx-auto">
      <div className="relative rounded-2xl overflow-hidden p-7 md:p-10 min-h-[190px] md:min-h-[260px] flex flex-col justify-between"
        style={{
          ...(!ann?.video_url && ann?.image_url
            ? { backgroundImage:`url(${ann.image_url})`, backgroundSize:'cover', backgroundPosition:`${ann.image_pos_x??50}% ${ann.image_pos_y??50}%` }
            : { background: ann?.video_url ? '#000' : (annStyle ? annStyle.bg : C.heroBg) }),
          border: `1px solid ${annStyle ? 'rgba(255,255,255,0.18)' : `${C.gold}30`}`,
          boxShadow: `0 0 48px ${annStyle ? annStyle.shadow : C.heroShadow}`,
          transition: 'box-shadow 0.35s ease',
        }}>
        {/* Video background */}
        {ann?.video_url && (
          <video key={ann.video_url} src={ann.video_url}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            autoPlay muted loop playsInline/>
        )}
        {/* Overlay */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: (ann?.video_url || ann?.image_url) ? 'rgba(0,0,0,0.52)' : (annStyle ? annStyle.overlay : C.heroOverlay(isRtl)) }}/>

        {/* Fading content layer */}
        <div className="contents" style={{ opacity: fading ? 0 : 1, transition: 'opacity 0.35s ease' }}>
          {/* Decorative watermark — only the default hero; announcements show no
              emoji/megaphone (Karim: removed entirely). */}
          {!ann && <img src="/logo-gear-email.png" alt="" aria-hidden="true" className="absolute bottom-0 end-0 -mb-4 -me-4 pointer-events-none select-none" width={300} style={{ opacity:0.4 }}/>}
          {/* Main text */}
          <div className="relative">
            {ann ? (
              <>
                <h1 className="text-white font-black text-2xl md:text-4xl leading-snug drop-shadow-lg">
                  {lang==='ar' ? ann.text_ar : (ann.text_en || ann.text_ar)}
                </h1>
              </>
            ) : (
              <>
                <p className="text-xs font-semibold tracking-widest uppercase mb-1.5" style={{ color:`${C.gold}90` }}>QATAR · VIP</p>
                <h1 className="text-white font-black text-2xl md:text-3xl leading-tight">{tr.greeting}</h1>
                <p className="text-sm mt-1" style={{ color:'rgba(246,246,246,0.60)' }}>{tr.greetingSub}</p>
              </>
            )}
          </div>
        </div>

        {/* Slide dots (the hero's booking buttons were removed on request) */}
        <div className="relative flex items-end justify-between mt-5">
          <div/>
          {/* Slide dots */}
          {homeAnnouncements.length > 1 && (
            <div className="flex items-center gap-1.5 pb-0.5">
              {homeAnnouncements.map((_, i) => (
                <button key={i} onClick={() => goSlide(i)}
                  className="rounded-full transition-all duration-300"
                  style={{
                    background: i === annIdx ? '#fff' : 'rgba(255,255,255,0.4)',
                    width: i === annIdx ? '18px' : '6px',
                    height: '6px',
                  }}/>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Orders notification banner */}
      {user && pendingQuotCount > 0 && (
        <button onClick={goOrders}
          className="w-full rounded-2xl px-5 py-4 flex items-center gap-3 transition-all active:scale-[0.98] text-start"
          style={{ background:'rgba(138,21,56,0.10)', border:'1.5px solid rgba(138,21,56,0.35)' }}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background:'rgba(138,21,56,0.18)' }}>
            <ClipboardList size={20} style={{ color:'#8A1538' }}/>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-black text-sm" style={{ color:'#8A1538' }}>
              {isRtl
                ? `لديك ${pendingQuotCount} طلب بانتظار موافقتك`
                : `${pendingQuotCount} order awaiting your approval`}
            </p>
            <p className="text-xs mt-0.5" style={{ color:'rgba(138,21,56,0.65)' }}>
              {isRtl ? 'اضغط لمراجعة عرض السعر' : 'Tap to review the quotation'}
            </p>
          </div>
          {isRtl ? <ChevronLeft size={18} style={{ color:'#8A1538', flexShrink:0 }}/> : <ChevronRight size={18} style={{ color:'#8A1538', flexShrink:0 }}/>}
        </button>
      )}

      {/* Rate-your-service banner */}
      {user && pendingReviewCount > 0 && (
        <button onClick={()=>setReviewModalOpen(true)}
          className="w-full rounded-2xl px-5 py-4 flex items-center gap-3 transition-all active:scale-[0.98] text-start"
          style={{ background:`${C.gold}18`, border:`1.5px solid ${C.gold}50` }}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background:`${C.gold}30` }}>
            <Star size={20} style={{ color:C.gold }}/>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-black text-sm" style={{ color:C.text }}>{isRtl ? 'كيف كانت تجربتك معنا؟' : 'How was your experience?'}</p>
            <p className="text-xs mt-0.5" style={{ color:C.muted }}>{isRtl ? 'قيّم آخر خدمة حصلت عليها' : 'Rate your most recent service'}</p>
          </div>
          {isRtl ? <ChevronLeft size={18} style={{ color:C.gold, flexShrink:0 }}/> : <ChevronRight size={18} style={{ color:C.gold, flexShrink:0 }}/>}
        </button>
      )}
      {reviewModalOpen && pendingReviewJobCardId && (
        <ReviewSubmitModal isRtl={isRtl} jobCardId={pendingReviewJobCardId} profile={profile}
          onClose={()=>setReviewModalOpen(false)} onSubmitted={onReviewSubmitted}/>
      )}

      {cats.length > 0 && (
        <div>
          <p className="text-xs font-bold tracking-widest uppercase mb-3" style={{ color:C.muted }}>{tr.ourServices}</p>
          <div className="grid grid-cols-3 gap-2.5 md:hidden grid-flow-dense">
            {cats.map(s=>(
              <ServiceCard key={s.key} service={s} lang={lang} span={s.span} onClick={()=>goToCat(s)} active={expanded===s.id}/>
            ))}
          </div>
          <div className="hidden md:grid md:grid-cols-3 gap-4">
            {cats.map(s=>(
              <ServiceCard key={s.key} service={s} lang={lang} span={1} onClick={()=>goToCat(s)} active={expanded===s.id}/>
            ))}
          </div>
        </div>
      )}

      {/* Whichever generic category is tapped expands its sub-service list
          right here, below the grid — reuses ServicesView's own
          row+accordion body, just filtered down to that single category so
          its name/icon isn't shown twice. */}
      {expanded && serviceCategories.some(c => c.id === expanded) && (
        <ServicesView lang={lang} tr={tr} isRtl={isRtl} user={user} expanded={expanded} setExpanded={setExpanded}
          serviceCategories={serviceCategories.filter(c => c.id === expanded)} allSubServices={allSubServices} cart={cart} addToCart={addToCart} removeFromCart={removeFromCart}
          theme={theme} goParts={goParts} goRenewal={goRenewal} goCare={goCare} goPeriodic={goPeriodic} goDiagnosis={goDiagnosis} embedded/>
      )}

      <PublicReviewsSection isRtl={isRtl}/>
    </div>
  );
}

// Public trust-building section — reachable even logged-out, same intent as
// ContactView's own logged-out-reachable About blurb.
function PublicReviewsSection({ isRtl }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  // public_reviews() collapses copies of the same review (one customer rating
  // several of their job cards with the same stars + comment) into one, and
  // returns the overall count/average over those de-duplicated reviews.
  // Staff still see every per-job-card row in the admin panel.
  useEffect(() => {
    supabase.rpc('public_reviews').then(({ data }) => { setReviews(data || []); setLoading(false); });
  }, []);

  if (loading || reviews.length === 0) return null;
  const avg = Number(reviews[0].avg_rating).toFixed(1);
  const total = reviews[0].total_count;

  const card = (r, i) => (
    <div key={i} className="rounded-2xl p-4" style={{ background:C.panel, border:`1px solid ${C.border}` }}>
      <div className="flex items-center justify-between mb-1.5">
        <div className="min-w-0">
          <span className="text-sm font-bold" style={{ color:C.text }}>{r.reviewer_display_name}</span>
          {r.car_label && <span className="text-xs block" style={{ color:C.muted }}>{r.car_label}</span>}
        </div>
        <div className="flex flex-shrink-0">
          {[1,2,3,4,5].map(n => <Star key={n} size={12} style={{ color:n<=r.rating?C.gold:C.border }} fill={n<=r.rating?C.gold:'none'}/>)}
        </div>
      </div>
      {r.comment && <p className="text-sm" style={{ color:C.muted }}>{r.comment}</p>}
      {r.staff_reply && (
        <p className="text-xs mt-2 pt-2" style={{ color:C.gold, borderTop:`1px solid ${C.border}` }}>
          {isRtl ? 'رد سندك: ' : "SNDK's reply: "}{r.staff_reply}
        </p>
      )}
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-bold tracking-widest uppercase" style={{ color:C.muted }}>{isRtl ? 'آراء عملائنا' : 'What Our Customers Say'}</p>
        <div className="flex items-center gap-1">
          <Star size={14} style={{ color:C.gold }} fill={C.gold}/>
          <span className="text-sm font-black" style={{ color:C.text }}>{avg}</span>
          <span className="text-xs" style={{ color:C.muted }}>({total})</span>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {reviews.slice(0, 5).map(card)}
      </div>
      {reviews.length > 5 && (
        <button onClick={() => setShowAll(true)} className="w-full mt-3 py-3 rounded-2xl text-sm font-bold"
          style={{ border:`1px solid ${C.gold}`, color:C.gold, background:'transparent' }}>
          {isRtl ? `عرض جميع التقييمات (${total})` : `See all reviews (${total})`}
        </button>
      )}

      {showAll && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-end md:items-center justify-center" onClick={() => setShowAll(false)}>
          <div className="w-full md:max-w-2xl max-h-[88vh] rounded-t-3xl md:rounded-3xl flex flex-col" onClick={e => e.stopPropagation()}
            style={{ background:C.bg || C.panel, border:`1px solid ${C.border}` }}>
            <div className="flex items-center justify-between p-4" style={{ borderBottom:`1px solid ${C.border}` }}>
              <div>
                <h3 className="font-black text-base" style={{ color:C.text }}>{isRtl ? 'آراء عملائنا' : 'What Our Customers Say'}</h3>
                <div className="flex items-center gap-1 mt-0.5">
                  <Star size={13} style={{ color:C.gold }} fill={C.gold}/>
                  <span className="text-sm font-black" style={{ color:C.text }}>{avg}</span>
                  <span className="text-xs" style={{ color:C.muted }}>· {isRtl ? `${total} تقييم` : `${total} reviews`}</span>
                </div>
              </div>
              <button onClick={() => setShowAll(false)} className="p-2 rounded-full" style={{ color:C.muted }}><X size={20}/></button>
            </div>
            <div className="overflow-y-auto p-4 space-y-3">{reviews.map(card)}</div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── SERVICES VIEW ──────────────────────────────────────────────────────
function ServicesView({ lang, tr, isRtl, user, expanded, setExpanded, serviceCategories, allSubServices, cart, addToCart, removeFromCart, theme, goParts, goRenewal, goCare, goPeriodic, goDiagnosis, embedded }) {
  const btnAccent = theme === 'light' ? '#8A1538' : C.gold;
  const loading = serviceCategories.length === 0;
  const [unsureOpenFor, setUnsureOpenFor] = useState(null); // category id whose "describe your fault" box is open
  const [unsureText, setUnsureText] = useState('');

  const confirmUnsure = (cat, catName) => {
    const desc = unsureText.trim();
    if (!desc) return;
    const label = isRtl ? `لست متأكداً: ${desc}` : `Not sure: ${desc}`;
    addToCart(cat.id, `unsure-${cat.id}-${Date.now()}`, label, catName);
    setUnsureOpenFor(null); setUnsureText('');
  };

  return (
    <div className="relative">
      <div className={embedded ? 'space-y-4' : 'p-4 md:p-8 max-w-3xl md:mx-auto space-y-4'} style={embedded ? undefined : { paddingBottom: '24px' }}>
        {embedded ? (
          <p className="text-xs font-bold tracking-widest uppercase" style={{ color:C.muted }}>{tr.ourServices}</p>
        ) : (
          <div className="mb-2">
            <h1 className={`text-2xl font-black ${C.selectCls}`}>{tr.allServices}</h1>
            {!user && <p className="text-sm mt-1" style={{ color:C.muted }}>{tr.browseFreely}</p>}
            <div className="w-10 h-0.5 rounded-full mt-2" style={{ background:`${C.gold}70` }}/>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-12" style={{ color:C.gold }}>
            <Loader2 size={24} className="animate-spin"/>
          </div>
        ) : serviceCategories
          // Categories still flagged "Coming Soon" on the home page shouldn't
          // show up here either — this list has no such overlay, so hide
          // them entirely until Karim takes them off that list.
          .filter(cat => !COMING_SOON_CAT_NAMES.has(cat.name?.ar) && !COMING_SOON_CAT_NAMES.has(cat.name?.en))
          .map((cat, catIdx) => {
          const iconStyle = CAT_STYLE[cat.name?.ar] || CAT_STYLE[cat.name?.en] || DEFAULT_CAT_STYLES[catIdx % DEFAULT_CAT_STYLES.length];
          const logoImg = CAT_LOGO_IMG[cat.name?.ar] || CAT_LOGO_IMG[cat.name?.en];
          const cc     = CARD_BG_CYCLE[catIdx % 2];
          const iconCC = CARD_BG_CYCLE[(catIdx + 1) % 2];
          const Icon   = iconStyle.icon;
          const isOpen = expanded === cat.id;
          const subs   = allSubServices.filter(s => s.category_id === cat.id);
          const catName = cat.name?.[lang] || cat.name?.ar || '';
          const catInCartCount = cart.filter(x => x.catId === cat.id).length;
          // "توفير قطع غيار" is its own independent request/quotation system,
          // not a sub-services accordion — route straight into that flow
          // instead of expanding, same as the home page tile.
          const isPartsCat = PARTS_CAT_NAMES.has(cat.name?.ar) || PARTS_CAT_NAMES.has(cat.name?.en);
          const isComingSoon = COMING_SOON_CAT_NAMES.has(cat.name?.ar) || COMING_SOON_CAT_NAMES.has(cat.name?.en);
          const isRenewalCat = RENEWAL_CAT_NAMES.has(cat.name?.ar) || RENEWAL_CAT_NAMES.has(cat.name?.en);
          const isCareCat = CARE_CAT_NAMES.has(cat.name?.ar) || CARE_CAT_NAMES.has(cat.name?.en);
          const isPeriodicCat = PERIODIC_CAT_NAMES.has(cat.name?.ar) || PERIODIC_CAT_NAMES.has(cat.name?.en);
          const isDiagnosisCat = DIAGNOSIS_CAT_NAMES.has(cat.name?.ar) || DIAGNOSIS_CAT_NAMES.has(cat.name?.en);
          const onRowClick = () => {
            if (isPartsCat && !isComingSoon) { goParts?.(); return; }
            if (isRenewalCat) { goRenewal?.(); return; }
            if (isCareCat) { goCare?.(); return; }
            if (isPeriodicCat) { goPeriodic?.(); return; }
            if (isDiagnosisCat) { goDiagnosis?.(); return; }
            setExpanded(isOpen?null:cat.id);
          };
          return (
            <div key={cat.id} className="rounded-2xl overflow-hidden transition-all" style={{ background:cc.bg, border:`1px solid ${isOpen?`${cc.fg}50`:`${cc.fg}25`}` }}>
              <button onClick={onRowClick}
                className="w-full flex items-center gap-4 p-4 transition-all"
                style={{ borderBottom:isOpen?`1px solid ${cc.div}`:'none' }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden" style={{ background:iconCC.bg }}>
                  {logoImg
                    ? <img src={logoImg} alt="" className="w-full h-full object-contain p-1"/>
                    : <Icon size={22} style={{ color:iconCC.fg }}/>
                  }
                </div>
                <div className="flex-1 text-start">
                  <p className="font-black text-base" style={{ color:cc.txt }}>{catName}</p>
                  <p className="text-xs mt-0.5" style={{ color:cc.sub }}>
                    {isPartsCat
                      ? (isRtl ? 'تصفّح القطع واطلب عرض سعر أو القطعة' : 'Browse parts and request a quote or the part')
                      : isRenewalCat
                      ? (isRtl ? `نجدد استمارتك نيابةً عنك — ${RENEWAL_FEE} ر.ق` : `We renew your registration for you — QAR ${RENEWAL_FEE}`)
                      : <>{subs.length} {isRtl?'خدمة فرعية':'sub-services'}
                          {catInCartCount > 0 && <span style={{ color:cc.fg }}> · {catInCartCount} {isRtl?'مضافة':'added'}</span>}
                        </>}
                  </p>
                </div>
                <div className="transition-transform" style={{ transform:(isOpen&&!isPartsCat&&!isRenewalCat&&!isCareCat)?'rotate(90deg)':'', color:cc.sub }}>
                  {isRtl?<ChevronLeft size={18}/>:<ChevronRight size={18}/>}
                </div>
              </button>

              {isOpen && (
                <div style={{ background: C.panel, borderTop:`1px solid ${C.border}` }}>
                  {subs.length === 0 ? (
                    <p className="px-5 py-6 text-sm text-center" style={{ color:C.muted }}>
                      {isRtl ? 'لا توجد خدمات متاحة حالياً' : 'No services available yet'}
                    </p>
                  ) : (
                    <div className="divide-y" style={{ borderColor:C.border }}>
                      {subs.map((sub, i) => {
                        const inCart = cart.some(x => x.id === sub.id);
                        const subName = sub.name?.[lang] || sub.name?.ar || '';
                        return (
                          <div key={sub.id} className="px-4 py-3.5 gap-3 flex items-start justify-between"
                            style={{ background: i%2===0 ? `${C.border}` : 'transparent' }}>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-0.5" style={{ background: inCart ? btnAccent : C.muted }}/>
                                <span className="text-sm font-semibold" style={{ color: inCart ? btnAccent : C.txt }}>{subName}</span>
                              </div>
                              {(sub.description?.[lang] || sub.description?.ar) && (
                                <p className="text-xs mt-1 ms-3.5 leading-relaxed" style={{ color:C.muted }}>
                                  {sub.description?.[lang] || sub.description?.ar}
                                </p>
                              )}
                            </div>
                            <button
                              onClick={() => inCart ? removeFromCart(sub.id) : addToCart(cat.id, sub.id, subName, catName)}
                              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black flex-shrink-0 transition-all active:scale-95"
                              style={inCart
                                ? { background:btnAccent, color:'#fff' }
                                : { background:'transparent', border:`1px solid ${btnAccent}70`, color:btnAccent }}>
                              {inCart ? tr.cartAdded : tr.cartAdd}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* "Not sure what's wrong" — always available, lets the customer describe the fault instead of picking a service */}
                  <div className="px-4 py-3.5" style={{ borderTop: subs.length>0 ? `1px solid ${C.border}` : 'none' }}>
                    {unsureOpenFor === cat.id ? (
                      <div className="space-y-2">
                        <p className="text-sm font-semibold" style={{ color:C.txt }}>{isRtl?'لست متأكداً':"Not sure"}</p>
                        <textarea autoFocus value={unsureText} onChange={e=>setUnsureText(e.target.value)}
                          placeholder={isRtl?'اكتب وصفاً لما تريده':'Describe what you would like...'}
                          rows={3} className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
                          style={{ background:C.input, border:`1px solid ${C.border}`, color:C.text }}/>
                        <div className="flex items-center gap-2">
                          <button onClick={()=>confirmUnsure(cat, catName)} disabled={!unsureText.trim()}
                            className="flex-1 py-2 rounded-xl text-xs font-black disabled:opacity-40 transition-all active:scale-95"
                            style={{ background:btnAccent, color:'#fff' }}>
                            {tr.cartAdd}
                          </button>
                          <button onClick={()=>{setUnsureOpenFor(null);setUnsureText('');}}
                            className="px-4 py-2 rounded-xl text-xs font-bold" style={{ color:C.muted, border:`1px solid ${C.border}` }}>
                            {isRtl?'إلغاء':'Cancel'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button onClick={()=>{setUnsureOpenFor(cat.id);setUnsureText('');}}
                        className="w-full flex items-center gap-2 text-sm font-semibold"
                        style={{ color:C.muted }}>
                        <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background:C.muted }}/>
                        {isRtl?'لست متأكداً':"Not sure"}
                        <span className="text-xs ms-auto" style={{ color:btnAccent }}>{isRtl?'اكتب وصفاً':'Describe it'}</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
}

// ── "العناية بالسيارات" (Car Care) — a dedicated card-grid page instead of
// the generic accordion (see CARE_CAT_NAMES), reusing the exact same shared
// cart (addToCart/removeFromCart) the accordion's "Add" buttons already
// write to, so the existing floating cart button/drawer and the rest of the
// booking wizard work completely unchanged — this page only needs to toggle
// cards in and out of that same cart.
function CarCareView({ lang, isRtl, serviceCategories, allSubServices, cart, addToCart, removeFromCart, goHome, catNames = CARE_CAT_NAMES, showUnsureCard = false }) {
  const content = useAppContent();
  const loading = serviceCategories.length === 0;
  const cat = serviceCategories.find(c => catNames.has(c.name?.ar) || catNames.has(c.name?.en));
  const subs = (cat ? allSubServices.filter(s => s.category_id === cat.id) : [])
    .filter(s => s.is_active !== false)
    .sort((a, b) => (a.sort_order ?? 9999) - (b.sort_order ?? 9999));
  const catName = cat?.name?.[lang] || cat?.name?.ar || '';
  // Which card's text-only options list is currently dropped open — a card
  // with no options added yet (staff hasn't built any) just keeps the old
  // tap-straight-into-cart behavior instead of expanding to nothing.
  const [expandedId, setExpandedId] = useState(null);
  // The tapped card's own on-screen rect at the moment of tap — lets the
  // overlay grow out from exactly where that card was sitting in the grid
  // (a FLIP transform: render the overlay at its real final size/position,
  // then visually distort it with a translate+scale back to the origin
  // card's rect, and transition that back to identity) instead of just
  // appearing already centered.
  const [originRect, setOriginRect] = useState(null);
  const panelRef = useRef(null);
  useLayoutEffect(() => {
    if (!expandedId || !originRect || !panelRef.current) return;
    const el = panelRef.current;
    const target = el.getBoundingClientRect();
    const dx = (originRect.left + originRect.width / 2) - (target.left + target.width / 2);
    const dy = (originRect.top + originRect.height / 2) - (target.top + target.height / 2);
    const sx = originRect.width / target.width;
    const sy = originRect.height / target.height;
    el.style.transition = 'none';
    el.style.transform = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
    el.style.opacity = '0.5';
    // Force the browser to apply the above before the next frame flips it —
    // otherwise both style writes get batched into one and nothing animates.
    el.getBoundingClientRect();
    requestAnimationFrame(() => {
      if (!panelRef.current) return;
      panelRef.current.style.transition = 'transform 0.4s cubic-bezier(0.22,1,0.36,1), opacity 0.25s ease-out';
      panelRef.current.style.transform = 'translate(0,0) scale(1,1)';
      panelRef.current.style.opacity = '1';
    });
  }, [expandedId, originRect]);

  // Tapping an un-added option opens this small "customize" sub-step
  // (photo upload + a color grid, if the option has one) instead of
  // dropping it straight into the cart — closing/switching cards always
  // resets it so a stale in-progress customization never leaks onto a
  // different option.
  const [customizing, setCustomizing] = useState(null); // `${sub.id}-${opt.id}` or null
  const [customizeColors, setCustomizeColors] = useState([]); // leather/fabric: up to 2
  const [customizePhotos, setCustomizePhotos] = useState([]); // [{url}]
  const [uploadingDesign, setUploadingDesign] = useState(false);
  // PPF's own two-step pick: a finish, then (only for the two colored
  // finishes) a single color from the matching gloss/matte palette, plus a
  // separate, unrelated single-pick for the car's size.
  const [ppfFinish, setPpfFinish] = useState(null);
  const [ppfColor, setPpfColor] = useState(null);
  const [ppfCustomColorText, setPpfCustomColorText] = useState(''); // free-text fallback if the palette doesn't have it
  const [ppfCarSize, setPpfCarSize] = useState(null);
  // The "مش متأكد؟" card's own tiny form (description + optional photos) —
  // only rendered when showUnsureCard is on. Uses the same expandedId/
  // originRect/panelRef spotlight mechanism as a normal option card, keyed
  // by the sentinel id '__unsure__' instead of a real sub.id.
  const [unsureText, setUnsureText] = useState('');
  const [unsurePhotos, setUnsurePhotos] = useState([]); // [{url}]
  const [uploadingUnsurePhoto, setUploadingUnsurePhoto] = useState(false);
  const resetCustomize = () => {
    setCustomizing(null); setCustomizeColors([]); setCustomizePhotos([]);
    setPpfFinish(null); setPpfColor(null); setPpfCustomColorText(''); setPpfCarSize(null);
    setUnsureText(''); setUnsurePhotos([]);
  };

  const uploadUnsurePhotos = async (fileList, catId) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    setUploadingUnsurePhoto(true);
    const uploaded = [];
    for (const file of files) {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
      const path = randomUploadPath(`unsure-${catId}`, ext);
      const { error: upErr } = await supabase.storage.from('part-request-photos').upload(path, file, { contentType: file.type });
      if (!upErr) {
        const { data: { publicUrl } } = supabase.storage.from('part-request-photos').getPublicUrl(path);
        uploaded.push({ url: publicUrl });
      }
    }
    setUnsurePhotos(prev => [...prev, ...uploaded]);
    setUploadingUnsurePhoto(false);
  };

  const uploadDesignPhotos = async (fileList, optId) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    setUploadingDesign(true);
    const uploaded = [];
    for (const file of files) {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
      const path = `${optId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: upErr } = await supabase.storage.from('part-request-photos').upload(path, file, { contentType: file.type });
      if (!upErr) {
        const { data: { publicUrl } } = supabase.storage.from('part-request-photos').getPublicUrl(path);
        uploaded.push({ url: publicUrl });
      }
    }
    setCustomizePhotos(prev => [...prev, ...uploaded]);
    setUploadingDesign(false);
  };

  return (
    <div className="p-4 md:p-8 max-w-3xl md:mx-auto space-y-4">
      <div className="flex items-center gap-3 mb-2">
        <button onClick={goHome} className="p-2 rounded-full flex-shrink-0" style={{ background:C.panel, border:`1px solid ${C.border}` }}>
          {isRtl ? <ArrowRight size={16} style={{ color:C.text }}/> : <ChevronLeft size={16} style={{ color:C.text }}/>}
        </button>
        <h1 className={`text-2xl font-black ${C.selectCls}`}>{catName}</h1>
      </div>

      {loading ? (
        <div className="flex justify-center py-12" style={{ color:C.gold }}>
          <Loader2 size={24} className="animate-spin"/>
        </div>
      ) : subs.length === 0 && !showUnsureCard ? (
        <p className="py-12 text-center text-sm" style={{ color:C.muted }}>
          {isRtl ? 'لا توجد خدمات متاحة حالياً' : 'No services available yet'}
        </p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {subs.map((sub, i) => {
            const opts = sub.options || [];
            const hasOptions = opts.length > 0;
            const inCart = cart.some(x => x.id === sub.id);
            const subName = sub.name?.[lang] || sub.name?.ar || '';
            const cc = CARD_BG_CYCLE[i % 2];
            const anyOptionSelected = hasOptions && opts.some(o => cart.some(x => x.id === `${sub.id}-${o.id}`));
            return (
              <button key={sub.id}
                onClick={(e) => {
                  if (hasOptions) { setOriginRect(e.currentTarget.getBoundingClientRect()); setExpandedId(sub.id); resetCustomize(); return; }
                  inCart ? removeFromCart(sub.id) : addToCart(cat.id, sub.id, subName, catName);
                }}
                className="group relative rounded-2xl p-5 flex flex-col items-center text-center gap-3 transition-all hover:z-10 focus:z-10"
                style={{ background:cc.bg, border:`2px solid ${inCart ? cc.fg : `${cc.fg}25`}` }}>
                {/* The card itself stays put — only the icon grows and
                    spills past its own square (and the card's edge) on
                    hover/press, same idea as the home screen's category
                    logos. No overflow-hidden here on purpose. */}
                <div className="w-full aspect-square rounded-2xl flex items-center justify-center" style={{ background:cc.ic }}>
                  <div className="w-full h-full flex items-center justify-center transition-transform duration-300 ease-out group-hover:scale-125 group-active:scale-125">
                    {sub.icon
                      ? <img src={sub.icon} alt="" className="w-full h-full object-contain p-1"/>
                      : <Sparkles size={48} style={{ color:cc.fg }}/>}
                  </div>
                </div>
                <p className="font-bold text-base leading-snug" style={{ color:cc.txt }}>{subName}</p>
                {hasOptions ? (
                  <span className="flex items-center gap-1 text-[11px] font-bold" style={{ color:cc.sub }}>
                    {anyOptionSelected && (isRtl ? '✓ تم الاختيار · ' : '✓ Selected · ')}
                    {isRtl ? 'اختر الخيار' : 'Choose an option'}
                  </span>
                ) : inCart && (
                  <span className="text-[11px] font-black px-2 py-0.5 rounded-full" style={{ background:cc.fg, color:cc.bg }}>
                    {isRtl ? '✓ مُضافة' : '✓ Added'}
                  </span>
                )}
              </button>
            );
          })}
          {showUnsureCard && (() => {
            const unsureId = `unsure-${cat.id}`;
            const unsureInCart = cart.some(x => x.id === unsureId);
            const ucc = CARD_BG_CYCLE[subs.length % 2];
            return (
              <button key="__unsure_card__"
                onClick={(e) => {
                  if (unsureInCart) { removeFromCart(unsureId); return; }
                  setOriginRect(e.currentTarget.getBoundingClientRect()); setExpandedId('__unsure__'); resetCustomize();
                }}
                className="group relative rounded-2xl p-5 flex flex-col items-center text-center gap-3 transition-all hover:z-10 focus:z-10"
                style={{ background:ucc.bg, border:`2px dashed ${unsureInCart ? ucc.fg : `${ucc.fg}40`}` }}>
                <div className="w-full aspect-square rounded-2xl flex items-center justify-center" style={{ background:ucc.ic }}>
                  <div className="w-full h-full flex items-center justify-center transition-transform duration-300 ease-out group-hover:scale-125 group-active:scale-125">
                    <img src="/not-sure.png" alt="" className="w-full h-full object-contain p-1"/>
                  </div>
                </div>
                <p className="font-bold text-base leading-snug" style={{ color:ucc.txt }}>{isRtl ? 'لست متأكد' : 'Not sure'}</p>
                {unsureInCart ? (
                  <span className="text-[11px] font-black px-2 py-0.5 rounded-full" style={{ background:ucc.fg, color:ucc.bg }}>
                    {isRtl ? '✓ تم الإرسال' : '✓ Sent'}
                  </span>
                ) : (
                  <span className="text-[11px] font-bold" style={{ color:ucc.sub }}>{isRtl ? 'اوصفلنا المشكلة' : 'Describe it to us'}</span>
                )}
              </button>
            );
          })()}
        </div>
      )}

      {/* Tapped card pops up centered + enlarged over a blurred backdrop,
          its options listed right underneath it — instead of dropping the
          options in as another grid row (Karim's explicit ask: make the
          tapped card itself the spotlight, not just a small panel below it). */}
      {expandedId && (() => {
        if (expandedId === '__unsure__') {
          const ucc = CARD_BG_CYCLE[subs.length % 2];
          const unsureId = `unsure-${cat.id}`;
          const canSend = unsureText.trim().length > 0;
          return (
            <div className="spotlight-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
              style={{ background:'rgba(0,0,0,0.6)', backdropFilter:'blur(6px)' }}
              onClick={() => { setExpandedId(null); resetCustomize(); }}>
              <div ref={panelRef} className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-3xl p-5 space-y-4"
                style={{ background:ucc.bg }} onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between">
                  <span/>
                  <button onClick={() => { setExpandedId(null); resetCustomize(); }} className="p-1.5 rounded-full" style={{ background:'rgba(0,0,0,0.12)' }}>
                    <X size={16} style={{ color:ucc.txt }}/>
                  </button>
                </div>
                <div className="flex flex-col items-center text-center gap-3">
                  <div className="w-full aspect-square rounded-2xl flex items-center justify-center overflow-hidden" style={{ background:ucc.ic }}>
                    <img src="/not-sure.png" alt="" className="w-full h-full object-contain p-2"/>
                  </div>
                  <p className="font-black text-xl" style={{ color:ucc.txt }}>{isRtl ? 'غير متأكد من الخدمة المطلوبة؟' : 'Not sure which service you need?'}</p>
                  <p className="text-sm" style={{ color:ucc.sub }}>
                    {isRtl ? 'صِف لنا المشكلة بالتفصيل، ويمكنك إرفاق صور، وسنتواصل معك بعرض سعر مناسب.' : "Describe the issue in detail, attach photos if you'd like, and we'll get back to you with a quote."}
                  </p>
                </div>
                <textarea value={unsureText} onChange={e => setUnsureText(e.target.value)} rows={4}
                  placeholder={isRtl ? 'اكتب وصف المشكلة هنا...' : 'Describe the issue here...'}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none resize-none"
                  style={{ background:'rgba(255,255,255,0.1)', border:`1px solid ${ucc.fg}30`, color:ucc.txt }}/>
                <div>
                  <p className="text-[11px] font-bold mb-1.5" style={{ color:ucc.sub }}>
                    {isRtl ? 'صور (اختياري)' : 'Photos (optional)'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {unsurePhotos.map((p, idx) => (
                      <div key={idx} className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0">
                        <img src={p.url} alt="" className="w-full h-full object-cover"/>
                        <button type="button" onClick={() => setUnsurePhotos(prev => prev.filter((_, i) => i !== idx))}
                          className="absolute top-0.5 right-0.5 p-0.5 rounded-full" style={{ background:'rgba(0,0,0,0.6)' }}>
                          <X size={10} style={{ color:'#fff' }}/>
                        </button>
                      </div>
                    ))}
                    <label className="w-14 h-14 rounded-lg flex items-center justify-center flex-shrink-0 cursor-pointer"
                      style={{ border:`1.5px dashed ${ucc.fg}50` }}>
                      {uploadingUnsurePhoto
                        ? <Loader2 size={16} className="animate-spin" style={{ color:ucc.fg }}/>
                        : <Upload size={16} style={{ color:ucc.fg }}/>}
                      <input type="file" accept="image/*" multiple className="hidden" disabled={uploadingUnsurePhoto}
                        onChange={e => { uploadUnsurePhotos(e.target.files, cat.id); e.target.value = ''; }}/>
                    </label>
                  </div>
                </div>
                <button type="button" disabled={!canSend}
                  onClick={() => {
                    addToCart(cat.id, unsureId, isRtl ? `غير متأكد — ${unsureText.trim()}` : `Not sure — ${unsureText.trim()}`, catName, undefined, { photoUrls: unsurePhotos.map(p=>p.url) });
                    setExpandedId(null); resetCustomize();
                  }}
                  className="w-full py-2.5 rounded-xl text-sm font-black disabled:opacity-40"
                  style={{ background:C.gold, color:C.btnTxt }}>
                  {isRtl ? 'إرسال الطلب' : 'Send Request'}
                </button>
              </div>
            </div>
          );
        }
        const sub = subs.find(s => s.id === expandedId);
        if (!sub) return null;
        const opts = sub.options || [];
        const subName = sub.name?.[lang] || sub.name?.ar || '';
        const cc = CARD_BG_CYCLE[subs.indexOf(sub) % 2];
        return (
          <div className="spotlight-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background:'rgba(0,0,0,0.6)', backdropFilter:'blur(6px)' }}
            onClick={() => { setExpandedId(null); resetCustomize(); }}>
            <div ref={panelRef} className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-3xl p-5 space-y-4"
              style={{ background:cc.bg }} onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <span/>
                <button onClick={() => { setExpandedId(null); resetCustomize(); }} className="p-1.5 rounded-full" style={{ background:'rgba(0,0,0,0.12)' }}>
                  <X size={16} style={{ color:cc.txt }}/>
                </button>
              </div>
              <div className="flex flex-col items-center text-center gap-3">
                <div className="w-full aspect-square rounded-2xl flex items-center justify-center overflow-hidden" style={{ background:cc.ic }}>
                  {sub.icon
                    ? <img src={sub.icon} alt="" className="w-full h-full object-contain p-2"/>
                    : <Sparkles size={72} style={{ color:cc.fg }}/>}
                </div>
                <p className="font-black text-xl" style={{ color:cc.txt }}>{subName}</p>
              </div>
              <div className="space-y-2">
                {opts.map(opt => {
                  const optId = `${sub.id}-${opt.id}`;
                  const optName = opt[lang === 'ar' ? 'name_ar' : 'name_en'] || opt.name_ar || '';
                  const optPrice = Number(opt.sell_price || 0);
                  const optInCart = cart.some(x => x.id === optId);
                  const colorType = opt.color_type || 'none';
                  const palette = colorType === 'leather' ? content('leather_colors') : colorType === 'fabric' ? content('fabric_colors') : null;
                  const isPpf = colorType === 'ppf';
                  // Same idea as PPF's finish×car-size matrix but with no
                  // finish axis — just one price per car size (e.g. Polish).
                  const isCarSize = colorType === 'car_size';
                  // Polish has no use for a design-reference photo — Karim
                  // asked to drop that step for it specifically.
                  const isPolish = sub.name?.ar === 'تلميع (بولش)' || sub.name?.en === 'Polish';
                  // PPF needs a finish + (if that finish is one of the two
                  // colored ones) a color before it can be confirmed — the
                  // leather/fabric colors stay optional, matching how they
                  // already worked before PPF existed.
                  const ppfNeedsColor = ppfFinish?.key === 'color' || ppfFinish?.key === 'matte_color';
                  const ppfPalette = ppfFinish?.key === 'color' ? content('ppf_colors') : ppfFinish?.key === 'matte_color' ? content('ppf_matte_colors') : null;
                  // A PPF option's price depends on the finish×car-size cell
                  // staff priced in سندك-admin — only known once both are
                  // picked, unlike every other option's single flat price.
                  const ppfPrice = isPpf && ppfFinish && ppfCarSize ? Number(opt.ppf_prices?.[ppfFinish.key]?.[ppfCarSize.key] || 0) : 0;
                  // A car_size option's price depends only on the car-size
                  // cell — reuses the same ppfCarSize pick, no finish step.
                  const sizePrice = isCarSize && ppfCarSize ? Number(opt.size_prices?.[ppfCarSize.key] || 0) : 0;
                  // A missing matrix cell (staff never priced this exact
                  // finish×size, or size, combination) must block Confirm —
                  // otherwise it silently falls back to 0 via "|| 0" above,
                  // which both looks free to the customer AND (since booking
                  // only auto-quotes cart.filter(price > 0)) never reaches
                  // staff as a quotation line at all.
                  const priceMissing = (isPpf && ppfFinish && ppfCarSize && ppfPrice <= 0)
                    || (isCarSize && ppfCarSize && sizePrice <= 0);
                  const canConfirm = (!isPpf || (ppfFinish && (!ppfNeedsColor || ppfColor || ppfCustomColorText.trim()) && ppfCarSize))
                    && (!isCarSize || ppfCarSize)
                    && !priceMissing;
                  // Before/outside the customize step, a PPF/car_size option
                  // has no single price to show — once it's in the cart,
                  // show the price that was actually locked in for that pick.
                  const rowPrice = (isPpf || isCarSize) ? Number(cart.find(x => x.id === optId)?.price || 0) : optPrice;

                  // Mid-pick: this option's own glass card swaps to the
                  // customize sub-view (colors/finish, if any, + photo
                  // upload) instead of the normal tap-to-add row.
                  if (customizing === optId) return (
                    <div key={opt.id} className="rounded-xl p-3 space-y-3"
                      style={{ background:'rgba(255,255,255,0.1)', backdropFilter:'blur(10px)', WebkitBackdropFilter:'blur(10px)', border:`1.5px solid ${cc.fg}50` }}>
                      <p className="font-bold text-sm" style={{ color:cc.txt }}>{optName}</p>
                      {palette && (
                        <div>
                          <p className="text-[11px] font-bold mb-1.5" style={{ color:cc.sub }}>
                            {isRtl ? 'اختر لون أو لونين' : 'Pick 1 or 2 colors'}
                          </p>
                          <div className="grid grid-cols-4 gap-2">
                            {palette.map(c => {
                              const picked = customizeColors.some(k => k.key === c.key);
                              return (
                                <button key={c.key} type="button"
                                  onClick={() => setCustomizeColors(prev => picked
                                    ? prev.filter(k => k.key !== c.key)
                                    : (prev.length >= 2 ? [...prev.slice(1), c] : [...prev, c]))}
                                  className="flex flex-col items-center gap-1 p-1.5 rounded-lg transition-all"
                                  style={{ background: picked ? `${cc.fg}25` : 'transparent', border: picked ? `1.5px solid ${cc.fg}` : '1.5px solid transparent' }}>
                                  <span className="w-7 h-7 rounded-full" style={{ background:c.hex, border:'1px solid rgba(0,0,0,0.25)' }}/>
                                  <span className="text-[10px] font-semibold leading-tight" style={{ color:cc.txt }}>{isRtl ? c.ar : c.en}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {isPpf && (
                        <div className="space-y-3">
                          <div>
                            <p className="text-[11px] font-bold mb-1.5" style={{ color:cc.sub }}>
                              {isRtl ? 'نوع التغطية' : 'Finish'}
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                              {PPF_FINISHES.map(f => {
                                const picked = ppfFinish?.key === f.key;
                                return (
                                  <button key={f.key} type="button"
                                    onClick={() => { setPpfFinish(f); setPpfColor(null); setPpfCustomColorText(''); }}
                                    className="py-2 rounded-lg text-xs font-bold transition-all"
                                    style={picked
                                      ? { background:PPF_ACCENT, color:'#fff' }
                                      : { background:'rgba(255,255,255,0.08)', color:cc.txt, border:`1px solid ${cc.fg}30` }}>
                                    {isRtl ? f.ar : f.en}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                          {ppfPalette && (
                            <div>
                              <p className="text-[11px] font-bold mb-1.5" style={{ color:cc.sub }}>
                                {isRtl ? 'اختر اللون' : 'Pick a color'}
                              </p>
                              <div className="grid grid-cols-4 gap-2">
                                {ppfPalette.map(c => {
                                  const picked = ppfColor?.key === c.key;
                                  return (
                                    <button key={c.key} type="button" onClick={() => { setPpfColor(c); setPpfCustomColorText(''); }}
                                      className="flex flex-col items-center gap-1 p-1.5 rounded-lg transition-all"
                                      style={{ background: picked ? `${PPF_ACCENT}25` : 'transparent', border: picked ? `1.5px solid ${PPF_ACCENT}` : '1.5px solid transparent' }}>
                                      <span className="w-7 h-7 rounded-full" style={{ background:c.hex, border:'1px solid rgba(0,0,0,0.25)' }}/>
                                      <span className="text-[10px] font-semibold leading-tight" style={{ color:cc.txt }}>{isRtl ? c.ar : c.en}</span>
                                    </button>
                                  );
                                })}
                              </div>
                              <input value={ppfCustomColorText} onChange={e => { setPpfCustomColorText(e.target.value); if (e.target.value.trim()) setPpfColor(null); }}
                                placeholder={isRtl ? 'اللون غير موجود؟ اكتبه هنا' : "Color not listed? Type it here"}
                                className="w-full mt-2 px-3 py-2 rounded-lg text-xs outline-none"
                                style={{ background:'rgba(255,255,255,0.08)', border:`1px solid ${cc.fg}30`, color:cc.txt }}/>
                            </div>
                          )}
                          <div>
                            <p className="text-[11px] font-bold mb-1.5" style={{ color:cc.sub }}>
                              {isRtl ? 'نوع السيارة' : 'Car Type'}
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                              {PPF_CAR_SIZES.map(s => {
                                const picked = ppfCarSize?.key === s.key;
                                return (
                                  <button key={s.key} type="button" onClick={() => setPpfCarSize(s)}
                                    className="py-2 rounded-lg text-xs font-bold transition-all"
                                    style={picked
                                      ? { background:PPF_ACCENT, color:'#fff' }
                                      : { background:'rgba(255,255,255,0.08)', color:cc.txt, border:`1px solid ${cc.fg}30` }}>
                                    {isRtl ? s.ar : s.en}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                      {isCarSize && (
                        <div>
                          <p className="text-[11px] font-bold mb-1.5" style={{ color:cc.sub }}>
                            {isRtl ? 'نوع السيارة' : 'Car Type'}
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            {PPF_CAR_SIZES.map(s => {
                              const picked = ppfCarSize?.key === s.key;
                              return (
                                <button key={s.key} type="button" onClick={() => setPpfCarSize(s)}
                                  className="py-2 rounded-lg text-xs font-bold transition-all"
                                  style={picked
                                    ? { background:cc.fg, color:'#fff' }
                                    : { background:'rgba(255,255,255,0.08)', color:cc.txt, border:`1px solid ${cc.fg}30` }}>
                                  {isRtl ? s.ar : s.en}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {!isPpf && !isCarSize && !isPolish && (
                      <div>
                        <p className="text-[11px] font-bold mb-1.5" style={{ color:cc.sub }}>
                          {isRtl ? 'صور للتصميم المطلوب (اختياري)' : 'Design reference photos (optional)'}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {customizePhotos.map((p, idx) => (
                            <div key={idx} className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0">
                              <img src={p.url} alt="" className="w-full h-full object-cover"/>
                              <button type="button" onClick={() => setCustomizePhotos(prev => prev.filter((_, i) => i !== idx))}
                                className="absolute top-0.5 right-0.5 p-0.5 rounded-full" style={{ background:'rgba(0,0,0,0.6)' }}>
                                <X size={10} style={{ color:'#fff' }}/>
                              </button>
                            </div>
                          ))}
                          <label className="w-14 h-14 rounded-lg flex items-center justify-center flex-shrink-0 cursor-pointer"
                            style={{ border:`1.5px dashed ${cc.fg}50` }}>
                            {uploadingDesign
                              ? <Loader2 size={16} className="animate-spin" style={{ color:cc.fg }}/>
                              : <Upload size={16} style={{ color:cc.fg }}/>}
                            <input type="file" accept="image/*" multiple className="hidden" disabled={uploadingDesign}
                              onChange={e => { uploadDesignPhotos(e.target.files, optId); e.target.value = ''; }}/>
                          </label>
                        </div>
                      </div>
                      )}
                      {isPpf && ppfFinish && ppfCarSize && (
                        priceMissing ? (
                          <p className="text-[11px] font-bold px-1" style={{ color:'#ef4444' }}>
                            {isRtl ? 'هذا الخيار غير متاح لمقاس السيارة هذا حاليًا — يرجى التواصل معنا' : 'This option isn\'t priced for this car size yet — please contact us'}
                          </p>
                        ) : (
                        <div className="flex items-center justify-between px-1">
                          <span className="text-[11px] font-bold" style={{ color:cc.sub }}>{isRtl ? 'السعر' : 'Price'}</span>
                          <span className="font-black text-sm" style={{ color:cc.fg }}>{ppfPrice.toFixed(3)} {isRtl ? 'ر.ق' : 'QAR'}</span>
                        </div>
                        )
                      )}
                      {isCarSize && ppfCarSize && (
                        priceMissing ? (
                          <p className="text-[11px] font-bold px-1" style={{ color:'#ef4444' }}>
                            {isRtl ? 'هذا الخيار غير متاح لمقاس السيارة هذا حاليًا — يرجى التواصل معنا' : 'This option isn\'t priced for this car size yet — please contact us'}
                          </p>
                        ) : (
                        <div className="flex items-center justify-between px-1">
                          <span className="text-[11px] font-bold" style={{ color:cc.sub }}>{isRtl ? 'السعر' : 'Price'}</span>
                          <span className="font-black text-sm" style={{ color:cc.fg }}>{sizePrice.toFixed(3)} {isRtl ? 'ر.ق' : 'QAR'}</span>
                        </div>
                        )
                      )}
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={resetCustomize}
                          className="flex-1 py-2 rounded-lg text-sm font-bold" style={{ color:cc.txt, background:'rgba(255,255,255,0.08)' }}>
                          {isRtl ? 'إلغاء' : 'Cancel'}
                        </button>
                        <button type="button" disabled={!canConfirm}
                          onClick={() => {
                            let extraLabel = null;
                            if (palette && customizeColors.length) {
                              extraLabel = { ar:customizeColors.map(c=>c.ar).join('، '), en:customizeColors.map(c=>c.en).join(', ') };
                            } else if (isPpf && ppfFinish) {
                              const typedColor = ppfCustomColorText.trim();
                              const colorAr = typedColor || ppfColor?.ar;
                              const colorEn = typedColor || ppfColor?.en;
                              const arParts = [ppfFinish.ar, ...(colorAr?[colorAr]:[]), ...(ppfCarSize?[ppfCarSize.ar]:[])];
                              const enParts = [ppfFinish.en, ...(colorEn?[colorEn]:[]), ...(ppfCarSize?[ppfCarSize.en]:[])];
                              extraLabel = { ar:arParts.join('، '), en:enParts.join(', ') };
                            } else if (isCarSize && ppfCarSize) {
                              extraLabel = { ar:ppfCarSize.ar, en:ppfCarSize.en };
                            }
                            addToCart(cat.id, optId, `${subName} — ${optName}`, catName, isPpf ? ppfPrice : isCarSize ? sizePrice : optPrice, { extraLabel, photoUrls:customizePhotos.map(p=>p.url) });
                            resetCustomize();
                          }}
                          className="flex-1 py-2 rounded-lg text-sm font-black disabled:opacity-40"
                          style={{ background:C.gold, color:C.btnTxt }}>
                          {isRtl ? 'تأكيد الاختيار' : 'Confirm'}
                        </button>
                      </div>
                    </div>
                  );

                  return (
                    <button key={opt.id}
                      onClick={() => optInCart ? removeFromCart(optId) : setCustomizing(optId)}
                      className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-start transition-all active:scale-[0.98]"
                      style={optInCart
                        ? { background:C.gold, color:C.btnTxt }
                        : { background:'rgba(255,255,255,0.1)', backdropFilter:'blur(10px)', WebkitBackdropFilter:'blur(10px)', border:`1px solid ${cc.fg}30`, color:cc.txt }}>
                      <span className="font-semibold text-sm">{optName}</span>
                      <span className="flex items-center gap-2 flex-shrink-0">
                        {rowPrice > 0 && (
                          <span className="font-black text-sm" style={optInCart ? undefined : { color:cc.fg }}>
                            {rowPrice.toFixed(3)} {isRtl ? 'ر.ق' : 'QAR'}
                          </span>
                        )}
                        {optInCart && <Check size={16}/>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

// Read-only expanded detail for a closed job card in the car's maintenance history —
// same timeline/videos/quotation/payment info as طلباتي, minus the now-irrelevant
// interactive approve/pay controls, plus the same PDF buttons.
function HistoryOrderDetail({ jobCard, order, car, appt, profile, isRtl, tr, openVideoId, setOpenVideoId, carBrands, carCategories }) {
  // A parts-only job card has no appointments/orders/order_items at all — its
  // real data (items, payments, approval signature) lives on the linked
  // part_orders row instead (see loadCarHistory's synthetic rows). Rendering
  // it through the car-service logic below fed openQuotationPDF/
  // printCustomerInvoice an empty order_items:[] with no signature, which is
  // exactly why the customer saw a blank Job Card/Invoice PDF with no
  // signature and no rejected items.
  if (jobCard.is_parts_only && appt?.linkedPartOrder) {
    const po = appt.linkedPartOrder;
    const items = sortPartItems(po.part_order_items, isRtl ? 'ar' : 'en');
    const decisions = po.item_decisions || {};
    const isApproved = !!po.customer_approved_at;
    const approvedItems = isApproved ? items.filter(i => decisions[i.id] === 'approved') : items;
    const rejectedItems = isApproved ? items.filter(i => decisions[i.id] === 'rejected') : [];
    const lineTotal = it => Number(it.quoted_sell_price||0) * Number(it.quantity||1);
    const grandTotal = approvedItems.reduce((s,it)=>s+lineTotal(it),0);
    const totalPaid = (po.part_order_payments || []).reduce((s,p)=>s+Number(p.amount||0),0);
    const remaining = grandTotal - totalPaid;
    const rejectedNames = rejectedItems.map(it => (isRtl ? it.part_snapshot?.name?.ar : it.part_snapshot?.name?.en) || it.part_snapshot?.name?.ar || it.part_snapshot?.name?.en || '—');
    return (
      <div className="px-4 pb-4 space-y-3" style={{ borderTop:`1px solid ${C.border}` }}>
        <div className="pt-3">
          <JobStatusTimeline jobCard={jobCard} isRtl={isRtl} tr={tr} textColor={C.text} mutedColor={C.muted} fg={C.gold}
            openVideoId={openVideoId} setOpenVideoId={setOpenVideoId}/>
        </div>
        {grandTotal > 0 && (
          <div className="rounded-xl p-3 space-y-1.5" style={{ background:`${C.gold}08`, border:`1px solid ${C.gold}20` }}>
            <div className="flex items-center justify-between text-xs">
              <span style={{ color:C.muted }}>{isRtl?'قطع الغيار':'Parts'}</span>
              <span className="font-bold" style={{ color:C.text }}>{grandTotal.toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span style={{ color:C.muted }}>{isRtl?'المدفوع':'Paid'}</span>
              <span className="font-bold" style={{ color:'#22c55e' }}>{totalPaid.toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span style={{ color:C.muted }}>{isRtl?'المتبقي':'Remaining'}</span>
              <span className="font-bold" style={{ color: remaining>0.001?'#ef4444':'#22c55e' }}>{Math.max(remaining,0).toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
            </div>
          </div>
        )}
        {rejectedNames.length > 0 && (
          <div className="rounded-xl p-3 text-xs font-bold" style={{ background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)', color:'#ef4444' }}>
            {isRtl ? `تم رفض: ${rejectedNames.join('، ')}` : `Declined: ${rejectedNames.join(', ')}`}
          </div>
        )}
        <button onClick={() => openPartsQuotePDF(po, profile, carBrands, carCategories)}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl font-bold text-xs"
          style={{ background:'rgba(0,0,0,0.08)', border:`1px solid ${C.border}`, color:C.text }}>
          <FileImage size={13}/>{isRtl?'عرض عرض السعر PDF':'View Price Quote PDF'}
        </button>
        {/* Staff-issued official document — stays a payment receipt until the
            request is delivered, then switches to a real tax invoice (see
            sndk-admin's generatePartOrderDoc). This is a different, separate
            document from the quote PDF above — it's the one the customer
            actually needs for reimbursement/accounting, so it has to say
            "فاتورة ضريبية" once issued, not just show the price quote again.
            invoice_url wins once set since it supersedes the receipt. */}
        {(po.invoice_url || po.receipt_url) && (
          <a href={po.invoice_url || po.receipt_url} target="_blank" rel="noreferrer"
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl font-bold text-xs"
            style={{ background:'rgba(34,197,94,0.15)', border:'1px solid rgba(34,197,94,0.35)', color:'#16a34a' }}>
            <FileImage size={13}/>{po.invoice_url ? (isRtl?'عرض الفاتورة الضريبية':'View Tax Invoice') : (isRtl?'عرض إيصال الدفع':'View Payment Receipt')}
          </a>
        )}
      </div>
    );
  }

  let receptionVideos = [];
  try { receptionVideos = JSON.parse(jobCard.reception_videos || '[]'); } catch {}
  if (!receptionVideos.length && jobCard.reception_video_url) receptionVideos = [jobCard.reception_video_url];
  let workshopVideos = [];
  try { workshopVideos = JSON.parse(jobCard.workshop_notes_videos || '[]'); } catch {}

  const groupKeyOf = it => it.service_name?.group_id || it.service_name?.ar || it.service_name?.en || null;
  const lineTotal = it => Number(it.sell_price||0) * Number(it.quantity||1) * (1 - Math.min(Number(it.discount_pct||0),100)/100);
  const items = (order?.order_items || []).filter(it => it.visible_to_customer !== false);
  const decided = !!order?.customer_approved || !!order?.customer_rejected;
  const decisions = order?.service_decisions || {};
  const approvedItems = decided ? items.filter(it => { const k = groupKeyOf(it); return !k || decisions[k] !== 'rejected'; }) : items;
  const rejectedItems = decided ? items.filter(it => { const k = groupKeyOf(it); return k && decisions[k] === 'rejected'; }) : [];
  const totalParts = approvedItems.filter(i=>i.item_type==='part').reduce((s,i)=>s+lineTotal(i),0);
  const totalLabor = approvedItems.filter(i=>i.item_type==='labor').reduce((s,i)=>s+lineTotal(i),0);
  const pickupTowingAmount = (order?.towing_required && order?.pickup_method === 'flatbed') ? Number(order?.flatbed_price || 0) : 0;
  const returnTowingAmount = (order?.return_towing_required && order?.return_pickup_method === 'flatbed') ? Number(order?.return_flatbed_price || 0) : 0;
  const towingAmount = pickupTowingAmount + returnTowingAmount;
  const extraDiscountAmt = Math.min(Number(order?.extra_discount_amount || 0), totalParts + totalLabor);
  const codeDiscountAmt = Math.min(Number(order?.code_discount_amount || 0), totalParts + totalLabor - extraDiscountAmt);
  const grandTotal = totalParts + totalLabor + towingAmount - extraDiscountAmt - codeDiscountAmt;
  const totalDiscount = approvedItems.reduce((s,i) => s + Number(i.sell_price||0) * Number(i.quantity||1) * Math.min(Number(i.discount_pct||0),100)/100, 0) + extraDiscountAmt;
  const totalPaid = (order?.payments || []).reduce((s,p)=>s+Number(p.amount||0),0);
  const remaining = grandTotal - totalPaid;
  const rejectedNames = [...new Set(rejectedItems.map(groupKeyOf).filter(Boolean))];
  const linked = { ...appt, cars: car };

  return (
    <div className="px-4 pb-4 space-y-3" style={{ borderTop:`1px solid ${C.border}` }}>
      <div className="pt-3">
        <JobStatusTimeline jobCard={jobCard} isRtl={isRtl} tr={tr} textColor={C.text} mutedColor={C.muted} fg={C.gold}
          receptionVideos={receptionVideos} workshopVideos={workshopVideos}
          openVideoId={openVideoId} setOpenVideoId={setOpenVideoId} partsOverride={order?.status === 'unavailable'} rejectedOverride={rejectedAllOverride(order)}/>
      </div>

      {grandTotal > 0 && (
        <div className="rounded-xl p-3 space-y-1.5" style={{ background:`${C.gold}08`, border:`1px solid ${C.gold}20` }}>
          {totalParts > 0 && (
            <div className="flex items-center justify-between text-xs">
              <span style={{ color:C.muted }}>{isRtl?'قطع الغيار':'Parts'}</span>
              <span className="font-bold" style={{ color:C.text }}>{totalParts.toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
            </div>
          )}
          {totalLabor > 0 && (
            <div className="flex items-center justify-between text-xs">
              <span style={{ color:C.muted }}>{isRtl?'شغل اليد':'Labor'}</span>
              <span className="font-bold" style={{ color:C.text }}>{totalLabor.toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
            </div>
          )}
          {pickupTowingAmount > 0 && (
            <div className="flex items-center justify-between text-xs">
              <span style={{ color:C.muted }}>{isRtl?'🚛 ساطحة الذهاب':'Flatbed (Outbound)'}</span>
              <span className="font-bold" style={{ color:C.text }}>{pickupTowingAmount.toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
            </div>
          )}
          {returnTowingAmount > 0 && (
            <div className="flex items-center justify-between text-xs">
              <span style={{ color:C.muted }}>{isRtl?'🚛 ساطحة العودة':'Flatbed (Return)'}</span>
              <span className="font-bold" style={{ color:C.text }}>{returnTowingAmount.toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
            </div>
          )}
          {totalDiscount > 0 && (
            <div className="flex items-center justify-between text-xs">
              <span style={{ color:'#dc2626' }}>{isRtl?'إجمالي الخصم':'Total Discount'}</span>
              <span className="font-bold" style={{ color:'#dc2626' }}>-{totalDiscount.toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
            </div>
          )}
          {codeDiscountAmt > 0 && (
            <div className="flex items-center justify-between text-xs">
              <span style={{ color:'#dc2626' }}>🎟️ {isRtl?'خصم كود الخصم':'Discount Code'}</span>
              <span className="font-bold" style={{ color:'#dc2626' }}>-{codeDiscountAmt.toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-sm pt-1.5 mt-1" style={{ borderTop:`1px dashed ${C.border}` }}>
            <span className="font-bold" style={{ color:C.muted }}>{isRtl?'الإجمالي':'Total'}</span>
            <span className="font-black" style={{ color:C.gold }}>{grandTotal.toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span style={{ color:C.muted }}>{isRtl?'المدفوع':'Paid'}</span>
            <span className="font-bold" style={{ color:'#22c55e' }}>{totalPaid.toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span style={{ color:C.muted }}>{isRtl?'المتبقي':'Remaining'}</span>
            <span className="font-bold" style={{ color: remaining>0.001?'#ef4444':'#22c55e' }}>{remaining.toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
          </div>
        </div>
      )}

      {rejectedNames.length > 0 && (
        <div className="rounded-xl p-3 text-xs font-bold" style={{ background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)', color:'#ef4444' }}>
          {isRtl ? `تم رفض: ${rejectedNames.join('، ')}` : `Declined: ${rejectedNames.join(', ')}`}
        </div>
      )}

      <div className="flex gap-2">
        <button onClick={() => openQuotationPDF(order || {}, linked, profile, jobCard, carBrands, carCategories)}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl font-bold text-xs"
          style={{ background:'rgba(0,0,0,0.08)', border:`1px solid ${C.border}`, color:C.text }}>
          <FileImage size={13}/>{isRtl?'PDF أمر الشغل':'Job Card PDF'}
        </button>
        {jobCard.invoice_ready && remaining <= 0.001 && order && (
          <button onClick={() => printCustomerInvoice(jobCard, linked, order, profile, carBrands, carCategories)}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl font-bold text-xs"
            style={{ background:'rgba(34,197,94,0.15)', border:'1px solid rgba(34,197,94,0.35)', color:'#16a34a' }}>
            <FileImage size={13}/>{isRtl?'الفاتورة':'Invoice'}
          </button>
        )}
      </div>
    </div>
  );
}

// ── PROFILE VIEW ───────────────────────────────────────────────────────
// Customer's home location (profiles.home_lat/home_lng) — pinned on the
// driver-tracking map and available to staff for pickups. Center-pin
// picker: the customer pans the map under a fixed pin, which is easier on
// a phone than dragging a marker.
function HomeLocationCard({ isRtl, user, profile, onSaved }) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const { isLoaded } = useJsApiLoader({ id: 'sndk-google-maps', googleMapsApiKey: apiKey || '' });
  const saved = (profile?.home_lat != null && profile?.home_lng != null) ? { lat: Number(profile.home_lat), lng: Number(profile.home_lng) } : null;
  const [editing, setEditing] = useState(false);
  const [center, setCenter] = useState(saved || { lat: 25.2854, lng: 51.5310 });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const mapRef = useRef(null);
  const pc = CARD_BG_CYCLE[1];
  const startEdit = () => { setCenter(saved || { lat: 25.2854, lng: 51.5310 }); setMsg(''); setEditing(true); };
  const useMyLocation = () => {
    if (!navigator.geolocation) { setMsg(isRtl ? 'المتصفح لا يدعم تحديد الموقع.' : 'Your browser does not support location.'); return; }
    setBusy(true); setMsg('');
    navigator.geolocation.getCurrentPosition(
      pos => {
        const c = { lat: pos.coords.latitude, lng: pos.coords.longitude }; setCenter(c); mapRef.current?.panTo(c); mapRef.current?.setZoom(17); setEditing(true); setBusy(false);
        if ((pos.coords.accuracy ?? 0) > 300) setMsg(isRtl ? 'الموقع الذي أعطاه جهازك تقريبي فقط. فعّل «الموقع الدقيق» أو حرّك الخريطة يدويًا حتى يكون الدبوس فوق منزلك.' : 'Your device only gave an approximate location. Turn on precise location or move the map manually.');
      },
      () => { setBusy(false); setMsg(isRtl ? 'تعذّر تحديد موقعك. اسمح للمتصفح بالوصول إلى الموقع أو حرّك الخريطة يدويًا.' : 'Could not get your location. Allow location access or move the map manually.'); setEditing(true); },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };
  const save = async () => {
    const c = mapRef.current?.getCenter();
    const lat = c ? c.lat() : center.lat; const lng = c ? c.lng() : center.lng;
    setBusy(true);
    const { error } = await supabase.from('profiles').update({ home_lat: lat, home_lng: lng, home_location_updated_at: new Date().toISOString() }).eq('id', user.id);
    setBusy(false);
    if (error) { setMsg((isRtl ? 'خطأ: ' : 'Error: ') + error.message); return; }
    setEditing(false); setMsg(isRtl ? '✅ تم حفظ موقع منزلك.' : '✅ Home location saved.');
    onSaved?.();
  };
  const remove = async () => {
    if (!window.confirm(isRtl ? 'هل تريد حذف موقع المنزل؟' : 'Remove your home location?')) return;
    setBusy(true);
    await supabase.from('profiles').update({ home_lat: null, home_lng: null, home_location_updated_at: new Date().toISOString() }).eq('id', user.id);
    setBusy(false); setMsg(''); onSaved?.();
  };
  return (
    <div className="rounded-2xl overflow-hidden p-5 space-y-3" style={{ background:pc.bg, border:`1px solid ${pc.fg}30` }}>
      <div>
        <p className="font-bold text-sm flex items-center gap-1.5" style={{ color:pc.txt }}><Home size={15} style={{ color:pc.fg }}/>{isRtl ? 'موقع المنزل' : 'Home Location'}</p>
        <p className="text-xs mt-0.5" style={{ color:pc.sub }}>
          {isRtl ? 'يظهر على خريطة تتبع السائق، ويساعد فريقنا في الوصول إليك عند استلام السيارة وتسليمها.' : 'Shown on the driver-tracking map and helps our team reach you for pickup and delivery.'}
        </p>
      </div>
      {(editing || saved) && apiKey && isLoaded && (
        <div className="relative rounded-xl overflow-hidden" style={{ height: editing ? 260 : 150 }}>
          <GoogleMap mapContainerStyle={{ width:'100%', height:'100%' }} center={editing ? center : saved} zoom={editing ? 16 : 15}
            onLoad={m => { mapRef.current = m; }}
            options={{ disableDefaultUI: true, zoomControl: editing, gestureHandling: editing ? 'greedy' : 'none', clickableIcons: false }}/>
          <div className="pointer-events-none absolute left-1/2 top-1/2" style={{ transform:'translate(-50%,-100%)' }}>
            <div style={{ width:36, height:36, borderRadius:'50% 50% 50% 0', transform:'rotate(-45deg)', background:'#722F37', border:'3px solid #fff', boxShadow:'0 6px 12px rgba(0,0,0,0.35)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <span style={{ transform:'rotate(45deg)', fontSize:15 }}>🏠</span>
            </div>
          </div>
          {editing && (
            <span className="absolute top-2 left-1/2 -translate-x-1/2 text-[11px] font-bold px-2.5 py-1 rounded-lg whitespace-nowrap" style={{ background:'rgba(255,255,255,0.94)', color:'#374151' }}>
              {isRtl ? 'حرّك الخريطة حتى يكون الدبوس فوق منزلك' : 'Move the map so the pin is on your home'}
            </span>
          )}
        </div>
      )}
      {!saved && !editing && (
        <p className="text-sm font-semibold" style={{ color:pc.sub }}>{isRtl ? 'لم تُضف موقع منزلك بعد.' : "You haven't added your home location yet."}</p>
      )}
      <div className="flex flex-wrap gap-2">
        {editing ? (
          <>
            <button onClick={save} disabled={busy} className="flex-1 py-2.5 rounded-xl text-sm font-black disabled:opacity-50" style={{ background:C.gold, color:C.btnTxt }}>
              {busy ? <Loader2 size={14} className="animate-spin mx-auto"/> : (isRtl ? 'حفظ الموقع' : 'Save location')}
            </button>
            <button onClick={useMyLocation} disabled={busy} className="flex-1 py-2.5 rounded-xl text-sm font-bold border disabled:opacity-50" style={{ borderColor:pc.fg, color:pc.txt }}>
              <MapPin size={13} className="inline -mt-0.5"/> {isRtl ? 'موقعي الحالي' : 'My current location'}
            </button>
            <button onClick={() => { setEditing(false); setMsg(''); }} className="px-3 py-2.5 rounded-xl text-sm font-bold" style={{ color:pc.sub }}>{isRtl ? 'إلغاء' : 'Cancel'}</button>
          </>
        ) : (
          <>
            <button onClick={saved ? startEdit : useMyLocation} disabled={busy} className="flex-1 py-2.5 rounded-xl text-sm font-black disabled:opacity-50" style={{ background:C.gold, color:C.btnTxt }}>
              {saved ? (isRtl ? 'تعديل الموقع' : 'Edit location') : (isRtl ? 'إضافة موقع المنزل' : 'Add home location')}
            </button>
            {saved && (
              <button onClick={remove} disabled={busy} className="px-4 py-2.5 rounded-xl text-sm font-bold border disabled:opacity-50" style={{ borderColor:`${pc.fg}60`, color:pc.sub }}>
                {isRtl ? 'حذف' : 'Remove'}
              </button>
            )}
          </>
        )}
      </div>
      {msg && <p className="text-xs font-semibold" style={{ color:pc.fg }}>{msg}</p>}
    </div>
  );
}

function ProfileView({ lang, tr, isRtl, profile, user, onBook, goServices, onProfileUpdated, carBrands, carCategories, brandCategories }) {
  const [cars, setCars]               = useState([]);
  const [history, setHistory]         = useState({});
  const [referralCode, setReferralCode] = useState(profile?.referral_code || null);
  const [referralLoading, setReferralLoading] = useState(false);
  const [referralBonusPct, setReferralBonusPct] = useState(10);
  useEffect(() => {
    supabase.from('referral_settings').select('bonus_percentage').eq('id', true).maybeSingle()
      .then(({ data }) => { if (data) setReferralBonusPct(Number(data.bonus_percentage)); });
  }, []);
  // Same rule as the app: only ask while signed in, and re-sync when the
  // signed-in account changes — a code fetched without a user used to be a
  // random one saved to nobody, shown and shared anyway.
  const loadReferralCode = async () => {
    if (!user) return null;
    setReferralLoading(true);
    const { data } = await supabase.rpc('get_or_create_referral_code');
    setReferralLoading(false);
    setReferralCode(data || null);
    return data || null;
  };
  const ensureReferralCode = async () => referralCode || loadReferralCode();
  useEffect(() => {
    setReferralCode(profile?.referral_code || null);
    if (user && !profile?.referral_code) loadReferralCode();
  }, [user?.id, profile?.referral_code]); // eslint-disable-line react-hooks/exhaustive-deps
  const shareReferralCode = async () => {
    const code = await ensureReferralCode();
    if (!code) return;
    // One link carries the code itself — opens straight into the app (if
    // installed, via Universal/App Links) or the website's own sign-up
    // pre-filled, instead of asking the friend to retype the code.
    // www, not the bare domain — sndkqa.com 308-redirects to www.sndkqa.com,
    // and both Apple's AASA fetch and Android's Digital Asset Links check
    // do not reliably follow redirects, so a bare-domain link would quietly
    // never open the app at all despite everything else being configured
    // correctly.
    const inviteLink = `https://www.sndkqa.com/invite/${code}`;
    const message = isRtl
      ? `جرّب سندك لصيانة سيارتك! استخدم كود الدعوة ${code} حتى يحصل كل منّا على رصيد ${referralBonusPct}% في محفظته بعد أول خدمة: ${inviteLink}`
      : `Try SNDK for your car service! Use referral code ${code} so we each get ${referralBonusPct}% wallet credit after your first service: ${inviteLink}`;
    if (navigator.share) {
      navigator.share({ text: message }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(message);
      alert(isRtl ? 'تم نسخ الدعوة — شاركها مع صديقك' : 'Invite copied — share it with your friend');
    }
  };
  const [expandedCar, setExpandedCar] = useState(null);
  const [loadingCars, setLoadingCars] = useState(true);
  const [carsWithHistory, setCarsWithHistory] = useState(new Set());
  // Shown in an in-app modal instead of a new tab/window — on mobile Safari
  // (especially the iPad/PWA case) opening a file with target="_blank" often
  // leaves no obvious way back to the app, since there's no browser chrome
  // to navigate with. An in-app viewer never leaves the page at all.
  const [viewingRegistration, setViewingRegistration] = useState(null);
  // car-registration is a private bucket — every setViewingRegistration(...)
  // call site below still passes the plain stored URL unchanged; resolving
  // it to a short-lived signed URL here, once, means none of those call
  // sites had to become async themselves.
  const [viewingRegistrationSigned, setViewingRegistrationSigned] = useState(null);
  useEffect(() => {
    if (!viewingRegistration) { setViewingRegistrationSigned(null); return; }
    let cancelled = false;
    setViewingRegistrationSigned(null);
    resolveSignedUrl(viewingRegistration, 'car-registration').then(url => { if (!cancelled) setViewingRegistrationSigned(url); });
    return () => { cancelled = true; };
  }, [viewingRegistration]);

  // Edit profile state
  const [editing, setEditing]         = useState(false);
  const [editForm, setEditForm]       = useState({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg]   = useState('');

  // Add car state
  const [showAddCar, setShowAddCar]         = useState(false);
  const [carForm, setCarForm]               = useState({ car_type:'', car_brand_id:null, car_category:'', production_year:'', plate_number:'', chassis_number:'' });
  const [registrationFile, setRegistrationFile] = useState(null);
  const [registrationFile2, setRegistrationFile2] = useState(null);
  const [addingCar, setAddingCar]           = useState(false);
  const [carConflict, setCarConflict]       = useState(false);

  // Edit car state
  const [editingCarId, setEditingCarId]       = useState(null);
  const [editCarForm, setEditCarForm]         = useState({});
  const [registrationEditFile, setRegistrationEditFile] = useState(null);
  const [registrationEditFile2, setRegistrationEditFile2] = useState(null);
  const [savingCar, setSavingCar]             = useState(false);

  // Delete car state
  const [deletingCarId, setDeletingCarId] = useState(null);
  const [carDeleteError, setCarDeleteError] = useState('');

  // Expanded history entry (full order/job-card details)
  const [expandedHistoryId, setExpandedHistoryId] = useState(null);
  const [historyOpenVideoId, setHistoryOpenVideoId] = useState(null);

  // Wallet
  const [walletTxns, setWalletTxns]       = useState([]);
  const [walletLoading, setWalletLoading] = useState(true);
  const [showTopup, setShowTopup]         = useState(false);
  const [topupAmt, setTopupAmt]           = useState('');
  const [requestingTopup, setRequestingTopup] = useState(false);

  const loadCars = () => {
    supabase.from('cars').select('*').eq('profile_id', user.id).order('created_at', { ascending:false })
      .then(async ({ data }) => {
        setCars(data||[]);
        // Which of these cars have ever had a job card — checked upfront
        // (same rule deleteCar already enforced after the fact) so Edit can
        // be disabled/hidden before the customer even tries, not just
        // rejected on click.
        if (data?.length) {
          const { data: hist } = await supabase.from('job_cards').select('car_id')
            .eq('profile_id', user.id).in('car_id', data.map(c=>c.id));
          setCarsWithHistory(new Set((hist||[]).map(h=>h.car_id)));
        } else {
          setCarsWithHistory(new Set());
        }
        setLoadingCars(false);
      });
  };

  useEffect(() => { if (user) loadCars(); }, [user]);
  useLiveTables(['cars'], loadCars, !!user);

  const loadWallet = () => {
    if (!user) return;
    setWalletLoading(true);
    supabase.from('wallet_transactions').select('*').eq('profile_id', user.id).order('created_at', { ascending:false })
      .then(({ data }) => { setWalletTxns(data || []); setWalletLoading(false); });
  };
  useEffect(() => { loadWallet(); }, [user]);
  useLiveTables(['wallet_transactions'], loadWallet, !!user);

  const walletBalance = walletTxns.filter(w => w.status === 'confirmed').reduce((s, w) => s + Number(w.amount || 0), 0);
  // Only top-up requests the customer made are shown as "pending" here — a pending
  // overpayment credit isn't something the customer needs to act on, it just settles
  // itself automatically once the job card closes.
  const pendingTopups  = walletTxns.filter(w => w.status === 'pending' && w.type === 'topup');
  const pendingOverpaymentTotal = walletTxns.filter(w => w.status === 'pending' && w.type === 'overpayment_credit').reduce((s,w)=>s+Number(w.amount||0),0);

  // Straight to SkipCash's hosted card checkout instead of a staff-confirmed
  // pending request — wallet_transactions only ever gets its (already
  // "confirmed") row inserted server-side by skipcash-wallet-webhook once
  // SkipCash actually charges the card, same as every other payment here.
  const paySkipcashTopup = async () => {
    const amt = Number(topupAmt);
    if (!amt || amt <= 0 || requestingTopup) return;
    setRequestingTopup(true);
    const returnUrlObj = new URL(window.location.href);
    returnUrlObj.searchParams.set('wallet_skipcash_order', '1');
    const returnUrl = returnUrlObj.toString();
    const { data, error } = await supabase.functions.invoke('skipcash-wallet-payment', {
      body: { action: 'create', amount: amt, returnUrl },
    });
    if (error || !data?.payUrl) {
      setRequestingTopup(false);
      alert((isRtl ? 'خطأ: ' : 'Error: ') + (data?.error || error?.message || ''));
      return;
    }
    try { sessionStorage.setItem('skipcash_wallet_pending_id', data.skipcashId || ''); } catch { /* private browsing, etc. — degrades to the neutral fallback message */ }
    window.location.href = data.payUrl;
  };

  const loadCarHistory = async (carId) => {
    if (history[carId]) return;
    const [{ data }, { data: partsJobCards }] = await Promise.all([
      supabase
        .from('appointments')
        .select('*, orders(*, order_items(*), payments(*)), job_cards(id, job_number, job_status, status_history, invoice_ready, closed_at, customer_complaints, work_done, general_notes, mileage_in, mileage_out, reception_video_url, reception_videos, workshop_notes_videos, computer_scan_urls, customer_snapshot, pickup_tracking_active, return_tracking_active, is_parts_only)')
        .eq('car_id', carId)
        .order('appointment_date', { ascending: false }),
      // Parts-only job cards are auto-opened directly from a part_order —
      // they never go through `appointments` at all, so the query above can
      // never see them. Fetched separately here and folded into the same
      // history list as synthetic single-job-card "appointments", so a
      // closed spare-parts request shows up in car history exactly like a
      // closed car job does, instead of being stuck looking permanently
      // "active" with no real destination once it's done.
      supabase
        .from('job_cards')
        .select('id, job_number, job_status, status_history, invoice_ready, closed_at, customer_snapshot, is_parts_only, source_part_order_id, part_orders:source_part_order_id(*, part_order_items(*), part_order_payments(*))')
        .eq('car_id', carId)
        .eq('is_parts_only', true),
    ]);
    (data || []).forEach(a => (a.orders || []).forEach(o => {
      if (o.order_items) o.order_items = [...o.order_items].sort((x,y) => (x.sort_order ?? 1e9) - (y.sort_order ?? 1e9));
    }));
    const syntheticPartAppts = (partsJobCards || []).filter(jc => jc.part_orders).map(jc => {
      const po = jc.part_orders;
      const items = sortPartItems(po.part_order_items, lang);
      const billable = po.customer_approved_at ? items.filter(i => (po.item_decisions||{})[i.id] === 'approved') : items;
      const total = billable.reduce((s,i) => s + Number(i.quoted_sell_price||0) * Number(i.quantity||1), 0);
      return {
        id: `po-${jc.id}`,
        car_id: carId,
        appointment_date: (po.created_at || '').slice(0, 10),
        service_type: items.length > 1
          ? (isRtl ? `${items.length} قطع غيار` : `${items.length} spare parts`)
          : (items[0]?.part_snapshot?.name?.[lang] || items[0]?.part_snapshot?.name?.ar || po.request_number),
        job_cards: [jc],
        orders: [{
          status: po.status,
          total_parts_price: total,
          total_labor_price: 0,
          customer_approved: !!po.customer_approved_at,
          customer_rejected: false,
          order_items: [],
        }],
        // The real part_orders row (items, payments, approval signature) — a
        // parts-only job card has no orders/order_items at all, so the PDF
        // for it (HistoryOrderDetail below) reads straight from this instead
        // of from the synthetic `orders[0]` above, which only carries the
        // display totals this summary list itself needs.
        linkedPartOrder: po,
        // Marks this row as already fully resolved (single job card, single
        // matching order) — the per-job-card flattening below must not try
        // to re-match or drop it the way it does for real, appointment-sourced
        // rows (where a parts-only job card sharing the same appointment_id
        // as this one would otherwise show up a second time, unmatched).
        isSyntheticPartRow: true,
      };
    });
    setHistory(p => ({ ...p, [carId]: [...(data || []), ...syntheticPartAppts] }));
  };

  const toggleCar = (carId) => {
    if (expandedCar === carId) { setExpandedCar(null); return; }
    setExpandedCar(carId);
    loadCarHistory(carId);
  };

  const startEdit = () => {
    setEditForm({
      full_name: profile?.full_name || '',
      phone_number: profile?.phone_number || '',
      zone_number: profile?.zone_number || '',
      street_number: profile?.street_number || '',
      building_number: profile?.building_number || '',
    });
    setEditing(true);
    setProfileMsg('');
  };

  const saveProfile = async () => {
    // Phone is optional — if provided at all it must be a valid 8-digit number.
    if (!editForm.full_name?.trim() || (editForm.phone_number?.length > 0 && editForm.phone_number.length !== 8)) return;
    setSavingProfile(true);
    const updatePayload = {
      full_name: editForm.full_name.trim(),
      zone_number: editForm.zone_number?.trim() || null,
      street_number: editForm.street_number?.trim() || null,
      building_number: editForm.building_number?.trim() || null,
    };
    // Only touch phone_number if it actually changed — it's unique across all
    // profiles, so leaving it out when unedited avoids ever tripping over a
    // pre-existing duplicate elsewhere in the table for a field the customer
    // wasn't even trying to change (e.g. just updating their address).
    if (editForm.phone_number !== profile?.phone_number) {
      updatePayload.phone_number = editForm.phone_number || null;
    }
    const { error } = await supabase.from('profiles').update(updatePayload).eq('id', user.id);
    setSavingProfile(false);
    if (error) {
      const msg = error.message?.includes('profiles_phone_number_key')
        ? (isRtl ? 'رقم الجوال هذا مسجل بالفعل على حساب آخر' : 'This phone number is already registered to another account')
        : (isRtl ? 'خطأ في الحفظ: ' : 'Error saving: ') + error.message;
      alert(msg);
      return;
    }
    await onProfileUpdated?.();
    setEditing(false);
    setProfileMsg(tr.prof_save_ok);
    setTimeout(() => setProfileMsg(''), 3000);
  };

  const addCar = async () => {
    if (!carForm.car_type) return;
    if (!registrationFile) {
      alert(isRtl ? '⚠️ صورة الاستمارة مطلوبة' : '⚠️ Registration card image is required');
      return;
    }
    setAddingCar(true);
    const plateKey = sanitizeForPath(carForm.plate_number) || `${Date.now()}`;
    // Namespaced under the owner's user id so a customer can't overwrite or
    // read another customer's registration image by typing their plate
    // number — the bucket is public, so the path itself is the only gate.
    const uploadSide = async (file, suffix) => {
      if (!file) return null;
      const ext = file.name.split('.').pop();
      const path = `${user.id}/${plateKey}${suffix}.${ext}`;
      const { error: upErr } = await supabase.storage.from('car-registration').upload(path, file, { upsert: true });
      if (upErr) throw new Error(upErr.message);
      const { data: { publicUrl } } = supabase.storage.from('car-registration').getPublicUrl(path);
      return publicUrl;
    };
    let registration_image_url, registration_image_url_2;
    try {
      registration_image_url = await uploadSide(registrationFile, '');
      registration_image_url_2 = await uploadSide(registrationFile2, '-back');
    } catch (err) {
      setAddingCar(false);
      alert((isRtl ? 'فشل رفع صورة الاستمارة: ' : 'Failed to upload registration image: ') + err.message);
      return;
    }
    const { error: insErr } = await supabase.from('cars').insert({
      profile_id: user.id,
      car_type: carForm.car_type,
      car_category: carForm.car_category || null,
      production_year: carForm.production_year ? parseInt(carForm.production_year) : null,
      plate_number: carForm.plate_number?.trim() || null,
      chassis_number: carForm.chassis_number?.trim() || null,
      registration_image_url,
      registration_image_url_2,
    });
    setAddingCar(false);
    if (insErr) {
      if (insErr.code === '23505') { setCarConflict(true); return; }
      alert((isRtl ? 'خطأ في إضافة السيارة: ' : 'Error adding car: ') + insErr.message);
      return;
    }
    setCarForm({ car_type:'', car_brand_id:null, car_category:'', production_year:'', plate_number:'', chassis_number:'' });
    setRegistrationFile(null);
    setRegistrationFile2(null);
    setShowAddCar(false);
    loadCars();
  };

  // Get categories filtered by selected brand in the add-car form
  const profileLinkedCatIds = new Set(
    brandCategories.filter(bc => bc.brand_id === carForm.car_brand_id).map(bc => bc.category_id)
  );
  const profileFilteredCats = (carForm.car_brand_id && profileLinkedCatIds.size > 0)
    ? carCategories.filter(c => profileLinkedCatIds.has(c.id))
    : carCategories;

  const deleteCar = async (carId) => {
    setDeletingCarId(carId); setCarDeleteError('');
    // A car with any service history stays on record permanently — the
    // customer can't self-delete it (would orphan/hide past job cards);
    // only staff can handle that, deliberately, via customer service.
    const { data: history } = await supabase.from('job_cards').select('id').eq('car_id', carId).eq('profile_id', user.id).limit(1);
    if (history?.length) {
      setCarDeleteError(isRtl ? 'لا يمكن حذف هذه السيارة لوجود تاريخ صيانة مسجل لها — يرجى الاتصال بخدمة العملاء' : 'This car has service history and can\'t be deleted — please contact customer service');
      setDeletingCarId(null);
      return;
    }
    const msg = isRtl ? 'هل أنت متأكد من حذف هذه السيارة؟' : 'Are you sure you want to delete this car?';
    if (!window.confirm(msg)) { setDeletingCarId(null); return; }
    const { error } = await supabase.from('cars').delete().eq('id', carId).eq('profile_id', user.id);
    if (error) {
      setCarDeleteError(isRtl ? 'لا يمكن الحذف — السيارة مرتبطة بمواعيد مسجلة.' : 'Cannot delete — car has linked appointments.');
    } else {
      setCars(prev => prev.filter(c => c.id !== carId));
      if (expandedCar === carId) setExpandedCar(null);
    }
    setDeletingCarId(null);
  };

  const openEditCar = (car) => {
    if (carsWithHistory.has(car.id)) return;
    const brand = carBrands.find(b => b.name_ar === car.car_type || b.name_en === car.car_type);
    setEditCarForm({
      car_type: car.car_type || '',
      car_brand_id: brand?.id || null,
      car_category: car.car_category || '',
      production_year: car.production_year ? String(car.production_year) : '',
      plate_number: car.plate_number || '',
      chassis_number: car.chassis_number || '',
      registration_image_url: car.registration_image_url || null,
      registration_image_url_2: car.registration_image_url_2 || null,
    });
    setRegistrationEditFile(null);
    setRegistrationEditFile2(null);
    setEditingCarId(car.id);
  };

  const saveEditCar = async (carId) => {
    if (!editCarForm.plate_number?.trim()) {
      alert(isRtl ? 'رقم اللوحة مطلوب' : 'Plate number is required');
      return;
    }
    setSavingCar(true);
    const uploadSide = async (file, suffix) => {
      if (!file) return null;
      const ext = file.name.split('.').pop();
      const path = `${user.id}/${sanitizeForPath(editCarForm.plate_number)}${suffix}.${ext}`;
      const { error: upErr } = await supabase.storage.from('car-registration').upload(path, file, { upsert: true });
      if (upErr) throw new Error(upErr.message);
      const { data: { publicUrl } } = supabase.storage.from('car-registration').getPublicUrl(path);
      return publicUrl;
    };
    let registration_image_url = editCarForm.registration_image_url;
    let registration_image_url_2 = editCarForm.registration_image_url_2;
    try {
      if (registrationEditFile) registration_image_url = await uploadSide(registrationEditFile, '');
      if (registrationEditFile2) registration_image_url_2 = await uploadSide(registrationEditFile2, '-back');
    } catch (err) {
      setSavingCar(false);
      alert((isRtl ? 'فشل رفع صورة الاستمارة: ' : 'Failed to upload registration image: ') + err.message);
      return;
    }
    const { error: updErr } = await supabase.from('cars').update({
      car_type: editCarForm.car_type,
      car_category: editCarForm.car_category || null,
      production_year: editCarForm.production_year ? parseInt(editCarForm.production_year) : null,
      plate_number: editCarForm.plate_number?.trim() || null,
      chassis_number: editCarForm.chassis_number?.trim() || null,
      registration_image_url,
      registration_image_url_2,
    }).eq('id', carId).eq('profile_id', user.id);
    setSavingCar(false);
    if (updErr) {
      alert((isRtl ? 'خطأ في حفظ السيارة: ' : 'Error saving car: ') + updErr.message);
      return;
    }
    setEditingCarId(null);
    setRegistrationEditFile(null);
    loadCars();
  };

  const statusLabel = (status) => APPT_STATUS_LABELS[lang]?.[status] || status;
  const statusColor = { pending:'rgba(234,179,8,0.8)', confirmed:'rgba(59,130,246,0.8)', in_progress:'rgba(249,115,22,0.8)', completed:'rgba(34,197,94,0.8)', cancelled:'rgba(239,68,68,0.8)' };

  const canSaveProfile = editForm.full_name?.trim() && (editForm.phone_number?.length === 0 || editForm.phone_number?.length === 8);

  const inField = (label, field, type='text', ph='', required=false) => (
    <div>
      <label className="block text-[10px] font-bold tracking-widest uppercase mb-1" style={{ color:`${C.gold}80` }}>
        {label}{required && <span className="ms-1" style={{ color:'#f87171' }}>*</span>}
      </label>
      <input type={type} value={editForm[field]||''} placeholder={ph}
        onChange={e => {
          let v = e.target.value;
          if (field === 'phone_number') v = v.replace(/\D/g,'').slice(0,8);
          setEditForm(f => ({ ...f, [field]: v }));
        }}
        className={`w-full px-3 py-2.5 rounded-xl text-sm ${C.selectCls} ${C.phCls} outline-none transition-all`}
        style={{ background:C.input, border:`1px solid ${C.border}` }}
        onFocus={e=>e.target.style.borderColor=C.borderFocus}
        onBlur={e=>e.target.style.borderColor=C.border}/>
    </div>
  );

  const carField = (label, field, type='text', ph='') => (
    <div>
      <label className="block text-[10px] font-bold tracking-widest uppercase mb-1" style={{ color:`${C.gold}80` }}>{label}</label>
      <input type={type} value={carForm[field]} placeholder={ph}
        onChange={e => {
          let v = e.target.value;
          if (field==='production_year') v = v.replace(/\D/g,'').slice(0,4);
          if (field==='chassis_number') v = v.toUpperCase().slice(0,17);
          setCarForm(f => ({ ...f, [field]: v }));
        }}
        maxLength={field==='chassis_number' ? 17 : undefined}
        className={`w-full px-3 py-2.5 rounded-xl text-sm ${C.selectCls} ${C.phCls} outline-none transition-all`}
        style={{ background:C.input, border:`1px solid ${C.border}` }}
        onFocus={e=>e.target.style.borderColor=C.borderFocus}
        onBlur={e=>e.target.style.borderColor=C.border}/>
      {field==='chassis_number' && (
        <p className="text-[10px] mt-0.5 text-end" style={{ color: carForm.chassis_number?.length===17 ? '#22c55e' : `${C.gold}60` }}>
          {carForm.chassis_number?.length||0}/17
        </p>
      )}
    </div>
  );

  return (
    <div className="p-4 md:p-8 max-w-2xl md:mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-black flex-shrink-0" style={{ background:C.gold, color:C.btnTxt }}>
          {(profile?.full_name||user.email||'?')[0].toUpperCase()}
        </div>
        <div>
          <h1 className={`text-xl font-black ${C.selectCls}`}>{profile?.full_name || tr.myProfile}</h1>
          <p className="text-xs mt-0.5" style={{ color:C.muted }}>{user.email}</p>
        </div>
      </div>

      {/* Wallet */}
      <div className="rounded-2xl overflow-hidden" style={{ background:CARD_BG_CYCLE[1].bg, border:`1px solid ${CARD_BG_CYCLE[1].fg}30` }}>
        <div className="p-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background:`${C.gold}20` }}>
              <Wallet size={20} style={{ color:C.gold }}/>
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-widest uppercase" style={{ color:CARD_BG_CYCLE[1].sub }}>{isRtl?'رصيد المحفظة':'Wallet Balance'}</p>
              <p className="text-xl font-black" style={{ color:C.gold }}>{walletBalance.toFixed(3)} {isRtl?'ر.ق':'QAR'}</p>
              {pendingOverpaymentTotal > 0.001 && (
                <p className="text-[10px] font-bold mt-0.5" style={{ color:C.gold, opacity:0.75 }}>
                  {isRtl ? `+ ${pendingOverpaymentTotal.toFixed(3)} ر.ق زيادة الدفع ستُضاف بعد إغلاق أمر الشغل` : `+ ${pendingOverpaymentTotal.toFixed(3)} QAR overpayment, added when the job card closes`}
                </p>
              )}
            </div>
          </div>
          <button onClick={()=>setShowTopup(p=>!p)}
            className="px-4 py-2 rounded-xl text-xs font-black flex-shrink-0" style={{ background:C.gold, color:C.btnTxt }}>
            {isRtl?'اشحن المحفظة':'Top Up'}
          </button>
        </div>

        {showTopup && (
          <div className="px-5 pb-4 flex gap-2">
            <input type="number" min="0" step="0.001" value={topupAmt} onChange={e=>setTopupAmt(e.target.value)}
              placeholder={isRtl?'المبلغ':'Amount'} dir="ltr"
              className={`flex-1 px-3 py-2.5 rounded-xl text-sm ${C.selectCls} outline-none`}
              style={{ background:C.input, border:`1px solid ${C.border}` }}/>
            <button onClick={paySkipcashTopup} disabled={requestingTopup || !Number(topupAmt)}
              className="px-4 py-2.5 rounded-xl text-sm font-black disabled:opacity-40 flex items-center gap-1.5 flex-shrink-0"
              style={{ background:'#16a34a', color:'#fff' }}>
              {requestingTopup ? <Loader2 size={14} className="animate-spin"/> : <Check size={14}/>}
              {isRtl?'ادفع بالبطاقة':'Pay by card'}
            </button>
          </div>
        )}

        {pendingTopups.length > 0 && (
          <div className="px-5 pb-4 space-y-1.5">
            {pendingTopups.map(tx => (
              <div key={tx.id} className="flex items-center justify-between text-xs px-3 py-2 rounded-lg" style={{ background:'rgba(234,179,8,0.12)' }}>
                <span className="font-bold" style={{ color:CARD_BG_CYCLE[1].txt }}>{isRtl?'طلب شحن':'Top-up request'}: {Number(tx.amount).toFixed(3)} {isRtl?'ر.ق':'QAR'}</span>
                <span className="font-bold" style={{ color:'#eab308' }}>{isRtl?'بانتظار التأكيد':'Pending'}</span>
              </div>
            ))}
          </div>
        )}

        {!walletLoading && walletTxns.filter(w=>w.status==='confirmed').length > 0 && (
          <div className="px-5 pb-5 space-y-1.5" style={{ borderTop:`1px solid ${CARD_BG_CYCLE[1].div}`, paddingTop:12 }}>
            {walletTxns.filter(w=>w.status==='confirmed').slice(0,5).map(tx => {
              const isCredit = Number(tx.amount) >= 0;
              const TYPE_LABEL = {
                topup:              isRtl ? 'شحن' : 'Top-up',
                overpayment_credit: isRtl ? 'استرجاع دفع زيادة' : 'Overpayment Credit',
                service_payment:    isRtl ? 'دفع خدمة من المحفظة' : 'Paid via Wallet',
              };
              return (
                <div key={tx.id} className="flex items-center justify-between text-xs">
                  <span style={{ color:CARD_BG_CYCLE[1].sub }}>{TYPE_LABEL[tx.type] || tx.type}</span>
                  <span className="font-bold" style={{ color: isCredit ? '#22c55e' : '#ef4444' }} dir="ltr">
                    {isCredit ? '+' : ''}{Number(tx.amount).toFixed(3)} {isRtl?'ر.ق':'QAR'}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Personal Info */}
      {(() => { const pc = CARD_BG_CYCLE[1]; return (
      <div className="rounded-2xl overflow-hidden" style={{ background:pc.bg, border:`1px solid ${editing?`${pc.fg}60`:`${pc.fg}30`}` }}>
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <h2 className="font-bold text-sm tracking-widest uppercase" style={{ color:pc.fg }}>{tr.myInfo}</h2>
          {!editing && (
            <button onClick={startEdit}
              className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg transition-all"
              style={{ background:'rgba(0,0,0,0.15)', color:pc.fg }}>
              ✏️ {tr.prof_edit}
            </button>
          )}
        </div>

        {editing ? (
          <div className="px-5 pb-5 space-y-3">
            {inField(tr.prof_name, 'full_name', 'text', tr.fullNamePh, true)}
            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase mb-1" style={{ color:`${C.gold}80` }}>
                {tr.prof_phone}<span className="ms-1" style={{ color:'#f87171' }}>*</span>
              </label>
              <div className="flex gap-2">
                <div className="flex items-center px-3 rounded-xl text-sm font-mono whitespace-nowrap flex-shrink-0"
                  style={{ background:C.input, border:`1px solid ${C.border}`, color:C.muted }}>+974</div>
                <input type="tel" value={editForm.phone_number||''} placeholder="8 أرقام"
                  onChange={e=>setEditForm(f=>({...f,phone_number:e.target.value.replace(/\D/g,'').slice(0,8)}))}
                  className={`flex-1 px-3 py-2.5 rounded-xl text-sm ${C.selectCls} ${C.phCls} outline-none transition-all`}
                  style={{ background:C.input, border:`1px solid ${C.border}` }}
                  onFocus={e=>e.target.style.borderColor=C.borderFocus}
                  onBlur={e=>e.target.style.borderColor=C.border}/>
              </div>
              {editForm.phone_number?.length > 0 && editForm.phone_number.length !== 8 && (
                <p className="text-xs mt-1" style={{ color:'#f87171' }}>{tr.phoneError}</p>
              )}
            </div>
            <div className="pt-1">
              <p className="text-[10px] font-bold tracking-widest uppercase mb-2" style={{ color:`${C.gold}55` }}>{tr.prof_addr}</p>
              <div className="grid grid-cols-3 gap-2">
                {inField(tr.prof_zone,     'zone_number',     'text', 'Zone 25')}
                {inField(tr.prof_street,   'street_number',   'text', 'Street 4')}
                {inField(tr.prof_building, 'building_number', 'text', 'Bldg 12')}
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button onClick={()=>setEditing(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all"
                style={{ border:`1px solid ${C.border}`, color:C.muted }}>
                {tr.prof_cancel}
              </button>
              <button onClick={saveProfile} disabled={savingProfile||!canSaveProfile}
                className="flex-1 py-2.5 rounded-xl text-sm font-black flex items-center justify-center gap-2 transition-all disabled:opacity-40"
                style={{ background:C.gold, color:C.btnTxt }}>
                {savingProfile ? <Loader2 size={14} className="animate-spin"/> : null}
                {tr.prof_save}
              </button>
            </div>
          </div>
        ) : (
          <div className="px-5 pb-5 space-y-0 divide-y" style={{ borderColor:pc.div }}>
            {[
              [tr.fullName,  profile?.full_name],
              [tr.phone,     profile?.phone_number ? `+974 ${profile.phone_number}` : null],
              [tr.email,     profile?.email || user.email],
              profile?.zone_number ? [isRtl?'العنوان':'Address',
                `${tr.profileZone} ${profile.zone_number}${profile.street_number?` · ${tr.profileStreet} ${profile.street_number}`:''}${profile.building_number?` · ${tr.profileBuilding} ${profile.building_number}`:''}`
              ] : null,
            ].filter(Boolean).filter(r=>r[1]).map(([label, value], i) => (
              <div key={i} className="flex items-center gap-3 py-2.5">
                <span className="text-xs font-semibold w-20 flex-shrink-0" style={{ color:pc.sub }}>{label}</span>
                <span className="text-sm font-semibold" style={{ color:pc.txt }}>{value}</span>
              </div>
            ))}
            {PHONE_LOGIN_ENABLED && <PhoneConfirmBox profile={profile} user={user} isRtl={isRtl}/>}
            {profileMsg && <p className="text-xs pt-1 font-semibold" style={{ color:pc.fg }}>{profileMsg}</p>}
          </div>
        )}
      </div>
      ); })()}

      {/* Notification settings */}
      {(() => { const pc = CARD_BG_CYCLE[0]; return (
      <div className="rounded-2xl overflow-hidden px-5 py-4 flex items-center justify-between" style={{ background:pc.bg, border:`1px solid ${pc.fg}30` }}>
        <div>
          <p className="font-bold text-sm" style={{ color:pc.txt }}>{isRtl?'إشعارات الطلب':'Order Notifications'}</p>
          <p className="text-xs mt-0.5" style={{ color:pc.sub }}>{isRtl?'إشعارات فورية بتحديثات حجزك وأوامر شغلك':'Instant alerts for your bookings and job card updates'}</p>
        </div>
        <button onClick={async () => {
            const next = !(profile?.push_notifications_enabled ?? true);
            await supabase.from('profiles').update({ push_notifications_enabled: next }).eq('id', user.id);
            onProfileUpdated?.();
          }}
          className="relative w-12 h-7 rounded-full flex-shrink-0 transition-all"
          style={{ background:(profile?.push_notifications_enabled ?? true) ? C.gold : 'rgba(0,0,0,0.15)' }}>
          <span className="absolute top-1 w-5 h-5 rounded-full transition-all"
            style={{ background:'#fff', [isRtl?'right':'left']:(profile?.push_notifications_enabled ?? true) ? 'calc(100% - 24px)' : '4px' }}/>
        </button>
      </div>
      ); })()}

      <HomeLocationCard isRtl={isRtl} user={user} profile={profile} onSaved={onProfileUpdated}/>

      {/* Referral program */}
      {(() => { const pc = CARD_BG_CYCLE[1]; return (
      <div className="rounded-2xl overflow-hidden p-5 space-y-3" style={{ background:pc.bg, border:`1px solid ${pc.fg}30` }}>
        <div>
          <p className="font-bold text-sm" style={{ color:pc.txt }}>{isRtl?'برنامج المكافئات':'Rewards Program'}</p>
          <p className="text-xs mt-0.5" style={{ color:pc.sub }}>
            {isRtl
              ? `شارك كودك — يحصل كل منكما على ${referralBonusPct}% رصيد في المحفظة بعد أول خدمة لصديقك`
              : `Share your code — you both get ${referralBonusPct}% wallet credit after your friend's first service`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1 px-4 py-2.5 rounded-xl font-mono font-black text-center text-sm" style={{ background:'rgba(0,0,0,0.12)', color:pc.fg }} dir="ltr">
            {referralLoading ? <Loader2 size={14} className="animate-spin inline"/> : (referralCode || '••••••••')}
          </div>
          <button onClick={shareReferralCode}
            className="px-4 py-2.5 rounded-xl text-sm font-black flex-shrink-0 transition-all active:scale-95"
            style={{ background:C.gold, color:C.btnTxt }}>
            {isRtl?'مشاركة':'Share'}
          </button>
        </div>
      </div>
      ); })()}

      {/* Add Car CTA */}
      <button onClick={()=>setShowAddCar(p=>!p)}
        className="w-full py-4 rounded-2xl font-black text-base transition-all active:scale-[0.98] flex items-center justify-center gap-2"
        style={{ background:showAddCar?`${C.gold}25`:C.gold, color:showAddCar?C.gold:C.bg, boxShadow:showAddCar?'none':`0 0 28px ${C.gold}50`, border:showAddCar?`2px solid ${C.gold}`:'none' }}>
        <Car size={18}/>{showAddCar ? (isRtl?'إلغاء الإضافة':'Cancel') : tr.prof_add_car}
      </button>

      {/* Add Car Form */}
      {showAddCar && (
        <div className="rounded-2xl p-5 space-y-4" style={{ background:CARD_BG_CYCLE[1].bg, border:`1px solid ${CARD_BG_CYCLE[1].fg}50` }}>
          <h3 className={`font-black text-base ${C.selectCls} flex items-center gap-2`}>
            <Car size={16} style={{ color:C.gold }}/>{tr.prof_add_car}
          </h3>
          <div className="space-y-3">
            {/* Brand dropdown */}
            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase mb-1" style={{ color:`${C.gold}80` }}>
                {tr.prof_car_type} <span style={{ color:'#f87171' }}>*</span>
              </label>
              <BrandSearchSelect
                value={carForm.car_type}
                onSelect={brand => setCarForm(f => ({ ...f, car_type: brand.name_ar||brand.name_en, car_brand_id: brand.id, car_category: '' }))}
                brands={carBrands.length > 0 ? carBrands : CAR_BRANDS.map(b => ({ id:b.key, name_ar:b.ar, name_en:b.en }))}
                lang={lang} placeholder={lang==='ar'?'اختر النوع':'Select Brand'}
              />
            </div>
            {/* Category dropdown - filtered by brand */}
            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase mb-1" style={{ color:`${C.gold}80` }}>{tr.prof_car_cat}</label>
              <select value={carForm.car_category}
                onChange={e => setCarForm(f => ({ ...f, car_category: e.target.value }))}
                disabled={!carForm.car_type}
                className={`w-full px-3 py-2.5 rounded-xl text-sm ${C.selectCls} outline-none transition-all appearance-none cursor-pointer`}
                style={{ background:C.input, border:`1px solid ${C.border}`, opacity:carForm.car_type?1:0.4 }}
                onFocus={e=>e.target.style.borderColor=C.borderFocus}
                onBlur={e=>e.target.style.borderColor=C.border}>
                <option value="">{lang==='ar'?'اختر الفئة':'Select Category'}</option>
                {sortByEn(profileFilteredCats).map(c => { const v=c.name_ar||c.name_en; return <option key={c.id} value={v}>{catLabel(c, lang)}</option>; })}
              </select>
            </div>
            {/* Year dropdown */}
            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase mb-1" style={{ color:`${C.gold}80` }}>{tr.prof_car_year}</label>
              <select value={carForm.production_year}
                onChange={e => setCarForm(f => ({ ...f, production_year: e.target.value }))}
                className={`w-full px-3 py-2.5 rounded-xl text-sm ${C.selectCls} outline-none transition-all appearance-none cursor-pointer`}
                style={{ background:C.input, border:`1px solid ${C.border}` }}
                onFocus={e=>e.target.style.borderColor=C.borderFocus}
                onBlur={e=>e.target.style.borderColor=C.border}>
                <option value="">{lang==='ar'?'اختر السنة':'Select Year'}</option>
                {BOOKING_YEAR_OPTIONS.map(y => <option key={y} value={String(y)}>{y}</option>)}
              </select>
            </div>
            {/* Plate number - free text (optional) */}
            {carField(tr.prof_plate, 'plate_number', 'text', tr.prof_plate_ph)}
            {/* Chassis number */}
            {carField(tr.prof_chassis, 'chassis_number', 'text', tr.prof_chassis_ph)}
            {/* Registration image upload — first required, second optional */}
            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase mb-1" style={{ color:`${C.gold}80` }}>
                {isRtl ? 'صورة الاستمارة' : 'Registration Card'} <span style={{ color:'#f87171' }}>*</span>
              </label>
              <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer text-sm transition-all"
                style={{ background:C.input, border:`1px solid ${registrationFile ? C.gold : C.border}` }}>
                <Upload size={14} style={{ color: registrationFile ? C.gold : C.muted, flexShrink:0 }}/>
                <span className="truncate" style={{ color: registrationFile ? C.gold : C.muted }}>
                  {registrationFile ? registrationFile.name : (isRtl ? 'يرجى رفع صورة الاستمارة للجهتين' : 'Please upload a photo of the registration (both sides)')}
                </span>
                <input type="file" accept="image/*,application/pdf" className="hidden"
                  onChange={e => setRegistrationFile(e.target.files[0] || null)}/>
              </label>
            </div>
            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase mb-1" style={{ color:`${C.gold}80` }}>
                {isRtl ? 'صورة إضافية للاستمارة' : 'Additional Registration Photo'} <span className="normal-case font-normal" style={{ color:C.muted }}>({isRtl?'اختياري':'optional'})</span>
              </label>
              <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer text-sm transition-all"
                style={{ background:C.input, border:`1px solid ${registrationFile2 ? C.gold : C.border}` }}>
                <Upload size={14} style={{ color: registrationFile2 ? C.gold : C.muted, flexShrink:0 }}/>
                <span className="truncate" style={{ color: registrationFile2 ? C.gold : C.muted }}>
                  {registrationFile2 ? registrationFile2.name : (isRtl ? 'صورة إضافية (اختياري)' : 'Additional photo (optional)')}
                </span>
                <input type="file" accept="image/*,application/pdf" className="hidden"
                  onChange={e => setRegistrationFile2(e.target.files[0] || null)}/>
              </label>
            </div>
          </div>
          <button onClick={addCar} disabled={addingCar||!carForm.car_type||!registrationFile}
            className="w-full py-3.5 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-40"
            style={{ background:C.gold, color:C.btnTxt }}>
            {addingCar?<Loader2 size={14} className="animate-spin"/>:<Car size={14}/>}
            {tr.prof_add_car_btn}
          </button>
        </div>
      )}

      {/* Cars list */}
      <div>
        <h2 className="font-bold text-sm tracking-widest uppercase mb-3" style={{ color:C.gold }}>{tr.myCars}</h2>
        {loadingCars ? (
          <div className="flex items-center justify-center py-8 gap-2" style={{ color:C.muted }}>
            <Loader2 size={18} className="animate-spin"/>{isRtl?'جاري التحميل...':'Loading...'}
          </div>
        ) : cars.length === 0 ? (
          <div className="rounded-2xl p-6 text-center space-y-3" style={{ background:CARD_BG_CYCLE[1].bg, border:`1px solid ${CARD_BG_CYCLE[1].fg}30` }}>
            <Car size={40} style={{ color:CARD_BG_CYCLE[1].fg, opacity:0.5, margin:'0 auto' }}/>
            <p className="text-sm" style={{ color:CARD_BG_CYCLE[1].sub }}>{tr.noCars}</p>
            <button onClick={()=>setShowAddCar(true)} className="px-5 py-2 rounded-xl font-bold text-sm" style={{ background:C.gold, color:C.btnTxt }}>{tr.prof_add_car}</button>
          </div>
        ) : (
          <div className="space-y-3">
            {cars.map((car, carIdx) => {
              const cc     = CARD_BG_CYCLE[1]; // always maroon
              const isOpen = expandedCar === car.id;
              // Same rule as the My Orders "orders" tab, mirrored: only a
              // closed job card or a fully-rejected order belongs here —
              // otherwise an active order would show in both places at
              // once. `history[car.id]` itself stays undefined while
              // loading (distinct from an empty filtered result), so the
              // spinner below keeps working exactly as before.
              const rawCarHistory = history[car.id];
              // An appointment can carry more than one job_cards row (a
              // parts-only one auto-opened while staff worked a separate car
              // job, both on the same appointment) — this used to render one
              // row per APPOINTMENT and always grab job_cards[0]/orders[0],
              // so whichever job card the query happened to return first
              // decided the row's status/timeline, with the fallback
              // `?? orders[0]` then pairing it with whatever order it could
              // find — frequently the OTHER job card's order. One real case:
              // a parts-only job card (closed, no order of its own) ended up
              // displayed with a completely unrelated car-service order's
              // labor total and service names. Flattened here into one row
              // per CLOSED/rejected job card instead, each matched to its own
              // order by job_card_id — no row ever borrows another job
              // card's data again. Parts-only job cards are dropped here
              // entirely (they have no `orders` row to match in the first
              // place) since they already get their own, fully-correct row
              // from the separate synthetic part-order query below.
              const carHistory = rawCarHistory
                ? rawCarHistory.flatMap(appt => {
                    // Already a single, correctly-matched row (see
                    // loadCarHistory's synthetic part-order rows) — skip the
                    // real-appointment matching/dedup logic below entirely,
                    // which would otherwise drop it as "parts-only" or try
                    // (and fail) to re-match it to an order it never had.
                    if (appt.isSyntheticPartRow) return [{ ...appt, _jc: appt.job_cards?.[0] || null, _order: appt.orders?.[0] || null }];
                    const jcs = appt.job_cards || [];
                    if (jcs.length === 0) {
                      return rejectedAllOverride(appt.orders?.[0]) ? [{ ...appt, _jc: null, _order: appt.orders?.[0] }] : [];
                    }
                    const orderFor = jc => (jcs.length > 1 ? appt.orders?.find(o => o.job_card_id === jc.id) : appt.orders?.[0]);
                    return jcs
                      .filter(jc => !jc.is_parts_only && (jc.closed_at || rejectedAllOverride(orderFor(jc))))
                      .map(jc => ({ ...appt, id: jcs.length > 1 ? `${appt.id}-${jc.id}` : appt.id, _jc: jc, _order: orderFor(jc) }));
                  })
                : rawCarHistory;
              return (
                <div key={car.id} className="rounded-2xl overflow-hidden transition-all" style={{ background:cc.bg, border:`1px solid ${isOpen?`${cc.fg}50`:`${cc.fg}25`}` }}>
                  <div className="flex items-center gap-2 p-4">
                    <button onClick={()=>toggleCar(car.id)} className="flex items-center gap-4 flex-1 min-w-0">
                      <div className="relative w-16 h-16 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background:'#e2e8f0' }}>
                        <Car size={22} className="relative" style={{ color:'#94a3b8' }}/>
                        <img key={car.id} src={carLogoUrlFor(car, carBrands)} alt=""
                          onLoad={e => { e.target.previousElementSibling.style.display = 'none'; }}
                          onError={e => { e.target.style.display = 'none'; }}
                          className="absolute inset-0 w-full h-full object-contain p-2"/>
                      </div>
                      <div className="flex-1 text-start min-w-0">
                        <p className="font-black" style={{ color:cc.txt }}>{[carTypeLabel(car, carBrands, lang), carCategoryLabel(car, carCategories, lang)].filter(Boolean).join(' · ')}</p>
                        <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                          {car.production_year  && <span className="text-xs" style={{ color:cc.sub }}>{car.production_year}</span>}
                          {car.plate_number     && <span className="text-xs font-mono" style={{ color:cc.fg }}>{car.plate_number}</span>}
                          {car.chassis_number   && <span className="text-xs font-mono" style={{ color:cc.sub }}>{isRtl?'شاصيه:':'VIN:'} {car.chassis_number}</span>}
                        </div>
                      </div>
                      <div style={{ color:cc.fg, transform:isOpen?'rotate(90deg)':'', transition:'transform 0.2s' }}>
                        {isRtl?<ChevronLeft size={18}/>:<ChevronRight size={18}/>}
                      </div>
                    </button>
                    {car.registration_image_url && (
                      car.registration_image_url_2 ? (
                        <>
                          <button
                            onClick={e => { e.stopPropagation(); setViewingRegistration(car.registration_image_url); }}
                            className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl flex-shrink-0 text-xs font-bold transition-all"
                            style={{ background:'rgba(0,0,0,0.10)', color:cc.fg }}>
                            <Eye size={14}/>{isRtl?'صورة ١':'Photo 1'}
                          </button>
                          <button
                            onClick={e => { e.stopPropagation(); setViewingRegistration(car.registration_image_url_2); }}
                            className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl flex-shrink-0 text-xs font-bold transition-all"
                            style={{ background:'rgba(0,0,0,0.10)', color:cc.fg }}>
                            <Eye size={14}/>{isRtl?'صورة ٢':'Photo 2'}
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={e => { e.stopPropagation(); setViewingRegistration(car.registration_image_url); }}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-xl flex-shrink-0 text-xs font-bold transition-all"
                          style={{ background:'rgba(0,0,0,0.10)', color:cc.fg }}>
                          <Eye size={14}/>{isRtl?'عرض استمارة السيارة':'View Car Registration'}
                        </button>
                      )
                    )}
                    {carsWithHistory.has(car.id) ? (
                      <div className="p-2 rounded-xl flex-shrink-0" style={{ background:'rgba(0,0,0,0.10)', color:cc.fg, opacity:0.4 }}
                        title={isRtl?'لها سجل صيانة — تواصل مع خدمة العملاء للتعديل':'Has service history — contact customer service to edit'}>
                        <Lock size={14}/>
                      </div>
                    ) : (
                      <button
                        onClick={e => { e.stopPropagation(); if (!isOpen) setExpandedCar(car.id); openEditCar(car); }}
                        className="p-2 rounded-xl flex-shrink-0 transition-all"
                        style={{ background:'rgba(0,0,0,0.10)', color:cc.fg }}
                        title={tr.prof_edit_car}>
                        <Pencil size={14}/>
                      </button>
                    )}
                  </div>

                  {isOpen && (
                    <div style={{ borderTop:`1px solid ${cc.div}` }}>
                      {/* ── Edit mode ── */}
                      {editingCarId === car.id ? (() => {
                        const editBrand = carBrands.find(b => b.name_ar === editCarForm.car_type || b.name_en === editCarForm.car_type);
                        const editBrandCatIds = new Set(brandCategories.filter(bc => bc.brand_id === (editBrand?.id || editCarForm.car_brand_id)).map(bc => bc.category_id));
                        const editFilteredCats = (editCarForm.car_brand_id && editBrandCatIds.size > 0)
                          ? carCategories.filter(c => editBrandCatIds.has(c.id))
                          : carCategories;
                        const inputStyle = { background:C.input, border:`1px solid ${C.border}`, color:'white' };
                        const focusStyle = { borderColor: C.borderFocus };
                        return (
                          <div className="p-4 space-y-3">
                            <p className="text-xs font-bold tracking-widest uppercase" style={{ color:`${C.gold}80` }}>{tr.prof_edit_car}</p>
                            {/* Brand */}
                            <BrandSearchSelect
                              value={editCarForm.car_type}
                              onSelect={brand => setEditCarForm(f => ({ ...f, car_type: brand.name_ar||brand.name_en, car_brand_id: brand.id, car_category: '' }))}
                              brands={carBrands} lang={lang} placeholder={isRtl?'اختر النوع':'Select Brand'}
                            />
                            {/* Category */}
                            <select value={editCarForm.car_category}
                              onChange={e => setEditCarForm(f => ({ ...f, car_category: e.target.value }))}
                              disabled={!editCarForm.car_type}
                              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none appearance-none cursor-pointer"
                              style={{ ...inputStyle, opacity: editCarForm.car_type ? 1 : 0.4 }} onFocus={e=>Object.assign(e.target.style,focusStyle)} onBlur={e=>e.target.style.borderColor=C.border}>
                              <option value="">{isRtl?'اختر الفئة':'Select Category'}</option>
                              {sortByEn(editFilteredCats).map(c => { const v=c.name_ar||c.name_en; return <option key={c.id} value={v}>{catLabel(c, lang)}</option>; })}
                            </select>
                            {/* Year */}
                            <select value={editCarForm.production_year}
                              onChange={e => setEditCarForm(f => ({ ...f, production_year: e.target.value }))}
                              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none appearance-none cursor-pointer"
                              style={inputStyle} onFocus={e=>Object.assign(e.target.style,focusStyle)} onBlur={e=>e.target.style.borderColor=C.border}>
                              <option value="">{isRtl?'اختر السنة':'Select Year'}</option>
                              {BOOKING_YEAR_OPTIONS.map(y => <option key={y} value={String(y)}>{y}</option>)}
                            </select>
                            {/* Plate (required) */}
                            <div>
                              <p className="text-[10px] mb-1 font-semibold" style={{ color:C.muted }}>
                                {tr.prof_plate} <span style={{ color:'#ef4444' }}>*</span>
                              </p>
                              <input value={editCarForm.plate_number}
                                onChange={e=>setEditCarForm(f=>({...f,plate_number:e.target.value.replace(/[^A-Za-z0-9]/g,'').toUpperCase()}))}
                                placeholder={tr.prof_plate_ph} dir="ltr"
                                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none font-mono"
                                style={{ ...inputStyle, borderColor: !editCarForm.plate_number?.trim() ? 'rgba(239,68,68,0.4)' : C.border }}
                                onFocus={e=>Object.assign(e.target.style,focusStyle)} onBlur={e=>e.target.style.borderColor=editCarForm.plate_number?.trim()?C.border:'rgba(239,68,68,0.4)'}/>
                            </div>
                            {/* Chassis */}
                            <div>
                              <input value={editCarForm.chassis_number}
                                onChange={e=>setEditCarForm(f=>({...f,chassis_number:e.target.value.replace(/[^A-Za-z0-9]/g,'').toUpperCase().slice(0,17)}))}
                                placeholder={tr.prof_chassis_ph} maxLength={17} dir="ltr"
                                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none font-mono"
                                style={inputStyle} onFocus={e=>Object.assign(e.target.style,focusStyle)} onBlur={e=>e.target.style.borderColor=C.border}/>
                              <p className="text-[10px] mt-0.5 text-end" style={{ color: editCarForm.chassis_number?.length===17 ? '#22c55e' : C.dim }}>
                                {editCarForm.chassis_number?.length||0}/17
                              </p>
                            </div>
                            {/* Registration image — front */}
                            <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer text-sm"
                              style={{ background:C.input, border:`1px solid ${registrationEditFile ? C.gold : C.border}` }}>
                              <Upload size={14} style={{ color: registrationEditFile ? C.gold : C.muted, flexShrink:0 }}/>
                              <span className="truncate flex-1" style={{ color: registrationEditFile ? C.gold : C.muted }}>
                                {registrationEditFile ? registrationEditFile.name : (editCarForm.registration_image_url ? (isRtl?'صورة محفوظة — اضغط للتغيير':'Saved — tap to replace') : (isRtl?'يرجى رفع صورة الاستمارة للجهتين':'Please upload a photo of the registration (both sides)'))}
                              </span>
                              {editCarForm.registration_image_url && !registrationEditFile && (
                                <button type="button"
                                  onClick={e=>{ e.stopPropagation(); e.preventDefault(); setViewingRegistration(editCarForm.registration_image_url); }}
                                  className="text-[10px] underline flex-shrink-0" style={{ color:C.gold }}>
                                  {tr.prof_reg_view}
                                </button>
                              )}
                              <input type="file" accept="image/*,application/pdf" className="hidden"
                                onChange={e => setRegistrationEditFile(e.target.files[0] || null)}/>
                            </label>
                            {/* Registration image — back (optional) */}
                            <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer text-sm"
                              style={{ background:C.input, border:`1px solid ${registrationEditFile2 ? C.gold : C.border}` }}>
                              <Upload size={14} style={{ color: registrationEditFile2 ? C.gold : C.muted, flexShrink:0 }}/>
                              <span className="truncate flex-1" style={{ color: registrationEditFile2 ? C.gold : C.muted }}>
                                {registrationEditFile2 ? registrationEditFile2.name : (editCarForm.registration_image_url_2 ? (isRtl?'صورة محفوظة — اضغط للتغيير':'Saved — tap to replace') : (isRtl?'صورة إضافية (اختياري)':'Additional photo (optional)'))}
                              </span>
                              {editCarForm.registration_image_url_2 && !registrationEditFile2 && (
                                <button type="button"
                                  onClick={e=>{ e.stopPropagation(); e.preventDefault(); setViewingRegistration(editCarForm.registration_image_url_2); }}
                                  className="text-[10px] underline flex-shrink-0" style={{ color:C.gold }}>
                                  {tr.prof_reg_view}
                                </button>
                              )}
                              <input type="file" accept="image/*,application/pdf" className="hidden"
                                onChange={e => setRegistrationEditFile2(e.target.files[0] || null)}/>
                            </label>
                            {/* Actions */}
                            <div className="flex gap-2 pt-1">
                              <button onClick={()=>saveEditCar(car.id)} disabled={savingCar || !editCarForm.car_type}
                                className="flex-1 py-2.5 rounded-xl font-black text-sm flex items-center justify-center gap-2 disabled:opacity-40 transition-all"
                                style={{ background:C.gold, color:C.btnTxt }}>
                                {savingCar ? <Loader2 size={13} className="animate-spin"/> : <Check size={13}/>}
                                {tr.prof_save_car}
                              </button>
                              <button onClick={()=>{ setEditingCarId(null); setRegistrationEditFile(null); setRegistrationEditFile2(null); }}
                                className="px-4 py-2.5 rounded-xl font-bold text-sm transition-all"
                                style={{ background:`rgba(255,255,255,0.06)`, color:C.muted }}>
                                {tr.prof_cancel_edit}
                              </button>
                            </div>
                          </div>
                        );
                      })() : (
                      <>
                      <div className="px-4 py-2.5 flex items-center justify-between gap-2">
                        <p className="text-xs font-bold tracking-widest uppercase" style={{ color:`${C.gold}80` }}>{tr.myHistory}</p>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {car.registration_image_url && (
                            <button
                              onClick={e=>{ e.stopPropagation(); setViewingRegistration(car.registration_image_url); }}
                              className="text-xs font-bold px-3 py-1.5 rounded-lg transition-all" style={{ background:'rgba(255,255,255,0.08)', color:C.muted }}>
                              {car.registration_image_url_2 ? (isRtl?'صورة ١':'Photo 1') : tr.prof_reg_view}
                            </button>
                          )}
                          {car.registration_image_url_2 && (
                            <button
                              onClick={e=>{ e.stopPropagation(); setViewingRegistration(car.registration_image_url_2); }}
                              className="text-xs font-bold px-3 py-1.5 rounded-lg transition-all" style={{ background:'rgba(255,255,255,0.08)', color:C.muted }}>
                              {isRtl?'صورة ٢':'Photo 2'}
                            </button>
                          )}
                          <button onClick={()=>onBook(car)} className="text-xs font-bold px-3 py-1.5 rounded-lg transition-all" style={{ background:`${C.gold}20`, color:C.gold }}>
                            + {tr.bookNow}
                          </button>
                        </div>
                      </div>
                      {carHistory && carHistory.length > 0 && (() => {
                        const currentYear = new Date().getFullYear();
                        const yearTotal = carHistory.reduce((sum, a) => {
                          // A parts-only row has no orders/payments of its own — its real
                          // payments live on the linked part_orders row instead (see
                          // loadCarHistory's synthetic rows), so they'd otherwise never
                          // count toward this car's yearly total at all.
                          const carPayments = a.linkedPartOrder
                            ? (a.linkedPartOrder.part_order_payments || [])
                            : (a.orders || []).flatMap(o => o.payments || []);
                          return sum + carPayments
                            .filter(p => new Date(p.created_at).getFullYear() === currentYear)
                            .reduce((s, p) => s + Number(p.amount || 0), 0);
                        }, 0);
                        if (yearTotal <= 0) return null;
                        return (
                          <div className="mx-4 mb-3 px-3.5 py-3 rounded-xl flex items-center gap-3" style={{ background:`${C.gold}12`, border:`1px solid ${C.gold}30` }}>
                            <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background:`${C.gold}20` }}>
                              <Wallet size={16} style={{ color:C.gold }}/>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold leading-snug" style={{ color:C.muted }}>
                                {isRtl ? `إجمالي مصروفاتك على هذه السيارة في ${currentYear}` : `Total spent on this car in ${currentYear}`}
                              </p>
                              <p className="text-lg font-black leading-tight mt-0.5" style={{ color:C.gold }}>
                                {yearTotal.toFixed(3)} {isRtl?'ر.ق':'QAR'}
                              </p>
                            </div>
                          </div>
                        );
                      })()}
                      {!carHistory ? (
                        <div className="flex justify-center py-4" style={{ color:C.muted }}><Loader2 size={16} className="animate-spin"/></div>
                      ) : carHistory.length === 0 ? (
                        <p className="px-4 pb-2 text-sm text-center" style={{ color:C.muted }}>{tr.noHistory}</p>
                      ) : (
                        <div className="divide-y" style={{ borderColor:C.border }}>
                          {carHistory.map(appt => {
                            const svcs = parseServices(appt.service_type);
                            // Pre-matched by the carHistory flattening step above —
                            // one row per job card, each already paired with its own
                            // order via job_card_id (never a blind orders[0] fallback).
                            const jobCardRaw = appt._jc;
                            const order = appt._order;
                            // Walk-in appointments (created by staff at reception, not booked
                            // through the app) store the literal placeholder "استقبال مباشر" as
                            // service_type since there's no formal service list yet — once staff
                            // build the quotation, the real approved service names live on the
                            // order's line items instead, and are a truer title than the placeholder.
                            const approvedServiceNames = !svcs && order?.order_items?.length ? [...new Set(
                              order.order_items
                                .filter(it => {
                                  if (!order.customer_approved && !order.customer_rejected) return true;
                                  const decisions = order.service_decisions || {};
                                  const k = it.service_name?.group_id || it.service_name?.ar || it.service_name?.en;
                                  return !k || decisions[k] !== 'rejected';
                                })
                                .map(it => (isRtl ? it.service_name?.ar : it.service_name?.en) || it.service_name?.ar || it.service_name?.en)
                                .filter(Boolean)
                            )] : [];
                            const svcLabel = svcs ? svcs.map(s => s.name || '').join(' · ')
                              : approvedServiceNames.length ? approvedServiceNames.join(' · ')
                              : (appt.service_type || '—');
                            const jobCard = publishedJobCard(jobCardRaw);
                            const ORD_LABEL = {
                              draft:     isRtl ? 'مسودة عرض السعر'  : 'Draft Quote',
                              pending:   isRtl ? 'بانتظار الموافقة' : 'Awaiting Approval',
                              sourcing:  isRtl ? 'جاري توريد القطع' : 'Sourcing Parts',
                              ready:     isRtl ? 'جاهز للاستلام'    : 'Ready for Pickup',
                              delivered: isRtl ? 'تم التسليم'        : 'Delivered',
                              completed: isRtl ? 'مكتمل'             : 'Completed',
                              cancelled: isRtl ? 'ملغي'              : 'Cancelled',
                            };
                            const ORD_COLOR = { draft:'#94a3b8', pending:'#60a5fa', sourcing:'#eab308', ready:'#22c55e', delivered:'#a855f7', completed:'#22c55e', cancelled:'#ef4444' };
                            const rejectedOverride = rejectedAllOverride(order);
                            const jcColor = rejectedOverride ? REJECTED_ALL_COLOR : jobCard ? (JC_STATUS_COLOR[jobCard.job_status] || '#94a3b8') : null;
                            const jcLabel = rejectedOverride ? (isRtl ? REJECTED_ALL_LABEL.ar : REJECTED_ALL_LABEL.en) : jobCard ? (tr[jobCard.is_parts_only ? `jc_parts_${jobCard.job_status}` : `jc_${jobCard.job_status}`] || jobCard.job_status) : null;
                            const isHistOpen = expandedHistoryId === appt.id;
                            const RowTag = jobCard ? 'button' : 'div';
                            return (
                            <div key={appt.id}>
                              <RowTag
                                {...(jobCard ? { onClick: () => setExpandedHistoryId(id => id === appt.id ? null : appt.id), type:'button' } : {})}
                                className="w-full px-4 py-3 flex items-start justify-between gap-3 text-start">
                              <div className="flex items-start gap-3 flex-1 min-w-0">
                                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background:`${C.gold}20` }}>
                                  <Wrench size={14} style={{ color:C.gold }}/>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className={`text-sm font-semibold ${C.selectCls} leading-snug`}>{svcLabel}</p>
                                  <div className="flex items-center gap-1 mt-1">
                                    <span className="text-xs" style={{ color:C.muted }}>{appt.appointment_date}</span>
                                  </div>
                                  {/* Job card status is the only status shown to customer */}
                                  <div className="mt-2 flex items-center gap-2 flex-wrap">
                                    {jobCard ? (
                                      <>
                                        <span className="text-[10px] font-mono" style={{ color:C.muted }}>{tr.jc_number}: {jobCard.job_number}</span>
                                        <span className="text-[11px] font-black px-2.5 py-1 rounded-full text-white"
                                          style={{ background: jcColor }}>
                                          {jcLabel}
                                        </span>
                                      </>
                                    ) : (
                                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full text-white"
                                        style={{ background: '#94a3b8' }}>
                                        {tr.jc_waiting}
                                      </span>
                                    )}
                                  </div>
                                  {order && (
                                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                                        style={{ color: ORD_COLOR[order.status]||C.muted, background: (ORD_COLOR[order.status]||'#fff') + '18' }}>
                                        {ORD_LABEL[order.status] || order.status}
                                      </span>
                                      {Number(order.total_labor_price) > 0 && (
                                        <span className="text-[10px]" style={{ color:C.muted }}>
                                          {(Number(order.total_parts_price||0)+Number(order.total_labor_price||0)).toLocaleString()} {isRtl?'ر.ق':'QAR'}
                                        </span>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                              {jobCard && (
                                <ChevronDown size={16} style={{ color:C.muted, flexShrink:0, marginTop:2, transform: isHistOpen ? 'rotate(180deg)' : 'none', transition:'transform .2s' }}/>
                              )}
                              </RowTag>
                              {isHistOpen && jobCard && (
                                <HistoryOrderDetail jobCard={jobCard} order={order} car={car} appt={appt} profile={profile}
                                  isRtl={isRtl} tr={tr} openVideoId={historyOpenVideoId} setOpenVideoId={setHistoryOpenVideoId}
                                  carBrands={carBrands} carCategories={carCategories}/>
                              )}
                            </div>
                            );
                          })}
                        </div>
                      )}
                      {/* Delete car button — hidden entirely once the car has
                          any service history on record (deleteCar's own
                          guard also re-checks live, this just avoids showing
                          an action that would only fail). */}
                      {!carsWithHistory.has(car.id) && (
                        <div className="px-4 pb-4 pt-2">
                          {carDeleteError && deletingCarId === null && expandedCar === car.id && (
                            <p className="text-xs text-center mb-2" style={{ color:'rgba(248,113,113,0.9)' }}>{carDeleteError}</p>
                          )}
                          <button
                            onClick={()=>deleteCar(car.id)}
                            disabled={deletingCarId === car.id}
                            className="w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all disabled:opacity-40"
                            style={{ border:'1px solid rgba(248,113,113,0.25)', color:'rgba(248,113,113,0.8)' }}>
                            {deletingCarId === car.id
                              ? <Loader2 size={12} className="animate-spin"/>
                              : <X size={12}/>}
                            {isRtl ? 'حذف هذه السيارة' : 'Remove This Car'}
                          </button>
                        </div>
                      )}
                      </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {carConflict && <CarOwnedByOtherModal isRtl={isRtl} onClose={()=>setCarConflict(false)}/>}

      {/* Registration viewer — in-app instead of a new tab, so there's
          always an obvious way back (mobile Safari/iPad can strand a
          user on a target="_blank" file with no visible way to return). */}
      {viewingRegistration && (
        <div className="fixed inset-0 z-[100] flex flex-col" style={{ background:'rgba(0,0,0,0.92)' }} onClick={()=>setViewingRegistration(null)}>
          <div className="flex items-center justify-between p-4 flex-shrink-0">
            <span className="text-sm font-bold text-white">{tr.prof_reg_view}</span>
            <button onClick={()=>setViewingRegistration(null)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-white"
              style={{ background:'rgba(255,255,255,0.15)' }}>
              <X size={14}/>{isRtl?'إغلاق':'Close'}
            </button>
          </div>
          <div className="flex-1 min-h-0" onClick={e=>e.stopPropagation()}>
            {viewingRegistrationSigned ? (
              <iframe src={viewingRegistrationSigned} title="registration" className="w-full h-full border-0" style={{ background:'#fff' }}/>
            ) : (
              <div className="w-full h-full flex items-center justify-center"><Loader2 size={28} className="animate-spin text-white"/></div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── SERVICE CARD ──────────────────────────────────────────────────────
function ServiceCard({ service, lang, span, onClick, active }) {
  const Icon = service.icon;
  return (
    <button onClick={onClick}
      className={`group relative rounded-2xl text-start h-36 md:h-48 transition-all duration-300 hover:z-10 focus:z-10 ${span===2?'col-span-2':'col-span-1'}`}
      style={{ backgroundColor:service.bg, boxShadow: active ? `0 0 0 2px ${service.bg==='#FFCB74' ? '#111' : C.gold}, 0 4px 20px rgba(0,0,0,0.35)` : '0 4px 20px rgba(0,0,0,0.35)' }}>
      {/* Only this layer clips to the card's rounded corners — the logo
          below sits outside it on purpose, so it's free to grow past the
          card's edge on hover/press instead of being cut off. */}
      <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
        <div className="absolute inset-0" style={{ background:'linear-gradient(160deg, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.25) 100%)' }}/>
        <div className="absolute inset-0 rounded-2xl" style={{ boxShadow:`inset 0 0 0 1px ${C.gold}25` }}/>
        {service.comingSoon && (
          <div className="absolute inset-0 flex items-center justify-center" style={{ background:'rgba(0,0,0,0.55)' }}>
            <span className="font-black text-white uppercase tracking-wide text-xl md:text-2xl drop-shadow-lg" style={{ textShadow:'0 2px 8px rgba(0,0,0,0.6)' }}>
              {lang==='ar' ? 'قريباً' : 'Coming Soon'}
            </span>
          </div>
        )}
      </div>
      {/* Above the logo (z-20) on purpose — the title must stay the
          clearest thing on the card no matter how busy the artwork behind
          it is, at rest or mid pop-out. */}
      <div className="absolute top-0 start-0 end-0 p-3 md:p-4 z-30 pointer-events-none" style={{ background:'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.15) 60%, transparent 100%)' }}>
        <p className="font-black text-[15px] md:text-[18px] leading-snug text-white"
          style={{ textShadow: service.bg==='#FFCB74' ? '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000' : '0 1px 3px rgba(0,0,0,0.9), 0 2px 8px rgba(0,0,0,0.75)' }}>
          {service[lang]}
        </p>
      </div>
      <div className="absolute bottom-0 end-0 -mb-3 -me-3 pointer-events-none z-20 transition-transform duration-300 ease-out group-hover:scale-125 group-active:scale-125 group-hover:-translate-y-2 group-active:-translate-y-2 origin-bottom-right">
        {service.ar === 'صيانة دورية' ? (
          <img src="/periodic-service.png" alt="" aria-hidden="true"
            width={span===2?170:140} className="md:!w-[190px] rotate-[-6deg]" style={{ opacity:0.6, filter:'drop-shadow(6px 10px 8px rgba(0,0,0,0.45))' }}/>
        ) : (service.ar === 'توفير قطع غيار' || service.en === 'Spare Parts') ? (
          <img src="/parts-logo.png" alt="" aria-hidden="true"
            width={span===2?170:140} className="md:!w-[190px] rotate-[-6deg]" style={{ opacity:0.6, filter:'drop-shadow(6px 10px 8px rgba(0,0,0,0.45))' }}/>
        ) : (service.ar === 'إصلاح وتشخيص أعطال' || service.en === 'Fault Diagnosis') ? (
          <img src="/diagnosis.png" alt="" aria-hidden="true"
            width={span===2?170:140} className="md:!w-[190px] rotate-[-6deg]" style={{ opacity:0.6, filter:'drop-shadow(6px 10px 8px rgba(0,0,0,0.45))' }}/>
        ) : (service.ar === 'إصلاح حوادث' || service.en === 'Collision Repair') ? (
          <img src="/accident-v3.png" alt="" aria-hidden="true"
            width={span===2?170:140} className="md:!w-[190px] rotate-[-6deg]" style={{ opacity:0.6, filter:'drop-shadow(6px 10px 8px rgba(0,0,0,0.45))' }}/>
        ) : (service.ar === 'تجديد استمارة السيارة' || service.en === 'Car Registration Renewal') ? (
          <img src="/istimara-qatar.png" alt="" aria-hidden="true"
            width={span===2?170:140} className="md:!w-[190px] rotate-[-16deg]" style={{ opacity:0.6, filter:'drop-shadow(6px 10px 8px rgba(0,0,0,0.45))' }}/>
        ) : (service.ar === 'عناية بالسيارات' || service.en === 'Car Care') ? (
          <img src="/car-care.png" alt="" aria-hidden="true"
            width={span===2?170:140} className="md:!w-[190px]" style={{ opacity:0.6, filter:'drop-shadow(6px 10px 8px rgba(0,0,0,0.45))' }}/>
        ) : (service.ar === 'إكسسوارات' || service.en === 'Accessories') ? (
          <img src="/car-accessories.png" alt="" aria-hidden="true"
            width={span===2?170:140} className="md:!w-[190px] rotate-[-6deg]" style={{ opacity:0.6, filter:'drop-shadow(6px 10px 8px rgba(0,0,0,0.45))' }}/>
        ) : (
          <Icon size={span===2?95:75} strokeWidth={1.1} className="md:!w-[110px] md:!h-[110px]" style={{ color:service.ic }}/>
        )}
      </div>
      {service.key==='periodic' && (
        <div className="absolute bottom-3 start-3 z-10">
          <span className="text-[9px] font-black px-2 py-0.5 rounded-full tracking-widest uppercase" style={{ background:C.gold, color:C.btnTxt }}>VIP</span>
        </div>
      )}
    </button>
  );
}

// ── STEP 2 · DETAILS ──────────────────────────────────────────────────
// Looks up this car's most recently CLOSED job card that had a rejected
// service the customer was never asked about — so a brand-new request for
// the same car can offer to add it back in. Only the single most recent
// unresolved rejection is ever surfaced (see RejectedServiceFollowupModal,
// which marks it asked regardless of the answer so it's never repeated).
async function findRejectedServiceFollowup(carId) {
  const { data } = await supabase.from('appointments')
    .select('id, orders(*, order_items(*)), job_cards(is_closed, closed_at, job_number)')
    .eq('car_id', carId)
    .order('appointment_date', { ascending: false });
  (data || []).forEach(a => (a.orders || []).forEach(o => {
    if (o.order_items) o.order_items = [...o.order_items].sort((x,y) => (x.sort_order ?? 1e9) - (y.sort_order ?? 1e9));
  }));
  const groupKeyOf = it => it.service_name?.group_id || it.service_name?.ar || it.service_name?.en || null;
  for (const appt of (data || [])) {
    const jcs = appt.job_cards || [];
    const apptOrders = appt.orders || [];
    // An appointment can carry more than one job_cards row (a parts-only
    // one plus a separately-opened car job) — job_cards[0]/orders[0] could
    // pair one job card's is_closed/job_number with a completely different
    // job card's order. Each order's own job_card_id (same match already
    // established for MyOrdersView's relOrdForRow) says which job card it
    // actually belongs to, so every job card on the appointment gets
    // checked against its real order, not just whichever came back first.
    for (const jc of jcs) {
      const order = jcs.length > 1 ? apptOrders.find(o => o.job_card_id === jc.id) : apptOrders[0];
      if (!jc?.is_closed || !order || order.rejection_followup_asked) continue;
      const decisions = order.service_decisions || {};
      const items = order.order_items || [];
      const rejected = items.find(it => {
        const k = groupKeyOf(it);
        return k && decisions[k] === 'rejected';
      });
      if (rejected) {
        const key = groupKeyOf(rejected);
        const groupItems = items.filter(it => groupKeyOf(it) === key);
        return { orderId: order.id, sourceJobNumber: jc.job_number, service: rejected.service_name, items: groupItems };
      }
    }
  }
  return null;
}

function RejectedServiceFollowupModal({ service, isRtl, tr, onClose, onAdd }) {
  const [step, setStep] = useState('fixed'); // 'fixed' | 'addit'
  const name = isRtl ? service.ar : service.en;

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={onClose}>
      {(() => {
        const mc = CARD_BG_CYCLE[0]; // always gold
        return (
      <div className="rounded-2xl w-full max-w-sm" onClick={e => e.stopPropagation()}
        style={{ background:mc.bg, border:'1px solid rgba(138,21,56,0.45)', boxShadow:'0 25px 60px rgba(0,0,0,0.6)' }}>
        <div className="px-5 py-4 border-b" style={{ borderColor:mc.div }}>
          <h3 className="font-black text-base" style={{ color:mc.txt }}>
            {step === 'fixed' ? tr.rfAlreadyFixedTitle : tr.rfAddQuoteTitle}
          </h3>
          <p className="text-sm mt-1" style={{ color:mc.sub }}>{name}</p>
        </div>
        <div className="p-5 grid grid-cols-2 gap-2.5">
          {step === 'fixed' ? (
            <>
              <button onClick={onClose}
                className="py-3 rounded-xl text-sm font-bold transition-all active:scale-95" style={{ background:'#16a34a', color:'#fff' }}>
                {tr.rfYes}
              </button>
              <button onClick={() => setStep('addit')}
                className="py-3 rounded-xl text-sm font-bold transition-all active:scale-95" style={{ background:'rgba(0,0,0,0.12)', color:mc.sub }}>
                {tr.rfNo}
              </button>
            </>
          ) : (
            <>
              <button onClick={onAdd}
                className="py-3 rounded-xl text-sm font-bold transition-all active:scale-95" style={{ background:'#16a34a', color:'#fff' }}>
                {tr.rfYes}
              </button>
              <button onClick={onClose}
                className="py-3 rounded-xl text-sm font-bold transition-all active:scale-95" style={{ background:'rgba(0,0,0,0.12)', color:mc.sub }}>
                {tr.rfNo}
              </button>
            </>
          )}
        </div>
      </div>
        );
      })()}
    </div>
  );
}

function DetailsStep({ lang, tr, formData, setFormData, setStep, prevStep, user, carBrands, carCategories, brandCategories, isRtl, addToCart, skipFollowup = false }) {
  const [userCars, setUserCars]       = useState([]);
  const [carsLoading, setCarsLoading] = useState(false);
  const [addingNew, setAddingNew]     = useState(false);
  const [rejectedFollowup, setRejectedFollowup] = useState(null); // { orderId, service } | null

  useEffect(() => {
    if (!user) return;
    setCarsLoading(true);
    supabase.from('cars').select('*').eq('profile_id', user.id).order('created_at', { ascending: false })
      .then(({ data }) => {
        const cars = data || [];
        setUserCars(cars);
        setCarsLoading(false);
        // Only fall back to "add a new car" once the fetch has actually come
        // back empty — checking this in a separate effect keyed on carsLoading
        // fired on the initial render too (loading=false, cars=[] before the
        // fetch even started), forcing this open even for customers who do
        // have cars on file.
        if (cars.length === 0) setAddingNew(true);
      });
  }, [user?.id]);

  const selectExistingCar = car => {
    const brand = carBrands.find(b => b.name_ar === car.car_type || b.name_en === car.car_type);
    setFormData(p => ({
      ...p, carId: car.id,
      carBrandKey: car.car_type || '', carBrandId: brand?.id || null,
      carCategoryKey: car.car_category || '',
      carModel: car.production_year?.toString() || '',
    }));
    // The registration-renewal flow reuses this step just to pick a car —
    // it has no cart to carry a rejected service into, so don't surface (and
    // silently mark as already-asked) that follow-up prompt there.
    if (!skipFollowup) findRejectedServiceFollowup(car.id).then(setRejectedFollowup);
  };

  // Marks the rejection as followed-up regardless of which of the three
  // answers the customer gave, so this same historical rejection is never
  // surfaced again on a future request.
  const markRejectionFollowupAsked = async (orderId) => {
    // orders has no profile_id of its own — re-verify ownership through the
    // linked appointment as a defense-in-depth check independent of RLS,
    // same pattern used in approveWithSignature.
    const { data: ord } = await supabase.from('orders').select('appointment_id').eq('id', orderId).single();
    const { data: apptCheck } = await supabase.from('appointments').select('id').eq('id', ord?.appointment_id).eq('profile_id', user.id).maybeSingle();
    if (!apptCheck) return;
    await supabase.from('orders').update({ rejection_followup_asked: true }).eq('id', orderId);
  };
  const closeRejectedFollowup = () => {
    if (rejectedFollowup) markRejectionFollowupAsked(rejectedFollowup.orderId);
    setRejectedFollowup(null);
  };
  const addRejectedFollowupToCart = () => {
    const svc = rejectedFollowup.service;
    addToCart('carried-forward', `carried-${Date.now()}`, isRtl ? svc.ar : svc.en, isRtl ? svc.category_ar : svc.category_en);
    // Carries the full parts/labor breakdown (not just the name above, which
    // is only for the customer's own cart chip) through to submission, so
    // staff's job card opens pre-filled instead of rebuilt from scratch —
    // see ReviewStep.submit() and, admin-side, JobCardModal's order-load effect.
    setFormData(p => ({ ...p, carriedForwardService: {
      sourceOrderId: rejectedFollowup.orderId,
      sourceJobNumber: rejectedFollowup.sourceJobNumber,
      service: rejectedFollowup.service,
      items: rejectedFollowup.items,
    }}));
    markRejectionFollowupAsked(rejectedFollowup.orderId);
    setRejectedFollowup(null);
  };

  const clearSelection = () => setFormData(p => ({ ...p, carId: null, carBrandKey: '', carBrandId: null, carCategoryKey: '', carModel: '', carPlateNumber: '', carChassisNumber: '', carRegistrationFile: null, carRegistrationFile2: null }));

  // Filter categories by selected brand (fallback: show all if no linkages defined)
  const linkedCatIds = new Set(
    brandCategories.filter(bc => bc.brand_id === formData.carBrandId).map(bc => bc.category_id)
  );
  const filteredCats = (formData.carBrandId && linkedCatIds.size > 0)
    ? carCategories.filter(c => linkedCatIds.has(c.id))
    : carCategories;

  // Shared car fields (used in both logged-in add-new and guest mode) — when
  // registering a new car during booking, the customer must enter the same
  // full data set as the profile's own add-car form (type, category, year,
  // plate, chassis, registration image), with type/category/year/registration
  // required so staff always receive a complete, verifiable car record.
  const carFields = (
    <>
      <Field label={<>{tr.carBrand} <span style={{ color:'#f87171' }}>*</span></>}>
        <BrandSearchSelect
          value={formData.carBrandKey}
          onSelect={brand => setFormData(p => ({ ...p, carBrandKey: brand.name_ar||brand.name_en, carBrandId: brand.id, carCategoryKey: '' }))}
          brands={carBrands.length > 0 ? carBrands : CAR_BRANDS.map(b => ({ id: b.key, name_ar: b.ar, name_en: b.en }))}
          lang={lang} placeholder={tr.selectBrand}
        />
      </Field>
      <Field label={<>{tr.carCategory} <span style={{ color:'#f87171' }}>*</span></>}>
        <select value={formData.carCategoryKey}
          onChange={e => setFormData(p => ({ ...p, carCategoryKey: e.target.value }))}
          disabled={!formData.carBrandKey}
          className={`${C.inputCls} appearance-none cursor-pointer`}
          style={{ background: C.input, border: `1px solid ${C.border}`, opacity: formData.carBrandKey ? 1 : 0.4 }}>
          <option value="">{tr.selectCategory}</option>
          {sortByEn(filteredCats).map(c => { const v=c.name_ar||c.name_en; return <option key={c.id} value={v}>{catLabel(c, lang)}</option>; })}
        </select>
      </Field>
      <Field label={<>{tr.carYear} <span style={{ color:'#f87171' }}>*</span></>}>
        <select value={formData.carModel} onChange={e => setFormData(p => ({ ...p, carModel: e.target.value }))}
          className={`${C.inputCls} appearance-none cursor-pointer`} style={{ background: C.input, border: `1px solid ${C.border}` }}>
          <option value="">{tr.selectYear}</option>
          {BOOKING_YEAR_OPTIONS.map(y => <option key={y} value={String(y)}>{y}</option>)}
        </select>
      </Field>
      <Field label={tr.prof_plate}>
        <input type="text" dir="ltr" placeholder={tr.prof_plate_ph} value={formData.carPlateNumber}
          onChange={e => setFormData(p => ({ ...p, carPlateNumber: e.target.value }))}
          className={C.inputCls} style={{ background: C.input, border: `1px solid ${C.border}`, textAlign: isRtl?'right':'left' }}
          onFocus={e => e.target.style.borderColor = C.borderFocus} onBlur={e => e.target.style.borderColor = C.border}/>
      </Field>
      <Field label={tr.prof_chassis}>
        <input type="text" dir="ltr" maxLength={17} placeholder={tr.prof_chassis_ph} value={formData.carChassisNumber}
          onChange={e => setFormData(p => ({ ...p, carChassisNumber: e.target.value.toUpperCase() }))}
          className={C.inputCls} style={{ background: C.input, border: `1px solid ${C.border}`, textAlign: isRtl?'right':'left' }}
          onFocus={e => e.target.style.borderColor = C.borderFocus} onBlur={e => e.target.style.borderColor = C.border}/>
      </Field>
      <Field label={<>{tr.carRegistration} <span style={{ color:'#f87171' }}>*</span></>}>
        <label className="flex items-center gap-2 px-4 py-3.5 rounded-xl cursor-pointer text-sm transition-all"
          style={{ background: C.input, border: `1px solid ${formData.carRegistrationFile ? C.gold : C.border}` }}>
          <Upload size={14} style={{ color: formData.carRegistrationFile ? C.gold : C.muted, flexShrink:0 }}/>
          <span className="truncate" style={{ color: formData.carRegistrationFile ? C.gold : C.muted }}>
            {formData.carRegistrationFile ? formData.carRegistrationFile.name : (isRtl?'يرجى رفع صورة الاستمارة للجهتين':'Please upload a photo of the registration (both sides)')}
          </span>
          <input type="file" accept="image/*,application/pdf" className="hidden"
            onChange={e => setFormData(p => ({ ...p, carRegistrationFile: e.target.files[0] || null }))}/>
        </label>
        <p className="text-[10px] mt-1.5" style={{ color: C.muted }}>{tr.carRegistrationRequired}</p>
      </Field>
      <Field label={<>{isRtl?'صورة إضافية للاستمارة':'Additional Registration Photo'} <span className="normal-case" style={{ color:C.muted }}>({isRtl?'اختياري':'optional'})</span></>}>
        <label className="flex items-center gap-2 px-4 py-3.5 rounded-xl cursor-pointer text-sm transition-all"
          style={{ background: C.input, border: `1px solid ${formData.carRegistrationFile2 ? C.gold : C.border}` }}>
          <Upload size={14} style={{ color: formData.carRegistrationFile2 ? C.gold : C.muted, flexShrink:0 }}/>
          <span className="truncate" style={{ color: formData.carRegistrationFile2 ? C.gold : C.muted }}>
            {formData.carRegistrationFile2 ? formData.carRegistrationFile2.name : (isRtl?'صورة إضافية (اختياري)':'Additional photo (optional)')}
          </span>
          <input type="file" accept="image/*,application/pdf" className="hidden"
            onChange={e => setFormData(p => ({ ...p, carRegistrationFile2: e.target.files[0] || null }))}/>
        </label>
      </Field>
    </>
  );

  // Booking always requires an account — startBooking/startQuoteRequest send
  // anyone unauthenticated to the auth modal first, so this step is only ever
  // reached once `user` is set. Guarded defensively in case that ever changes.
  if (!user) return null;
  // A car picked from the existing list can still be one staff added long
  // ago without a registration photo (or, historically, before this photo
  // was required at all) — trust-but-verify instead of letting it through
  // silently, the same gap that let job cards show up with "no car" info.
  const selectedCarObj = userCars.find(c => c.id === formData.carId);
  const existingCarNeedsReg = !!selectedCarObj && !selectedCarObj.registration_image_url;
  const canGo = (formData.carId !== null && (!existingCarNeedsReg || !!formData.carRegistrationFile))
    || (addingNew && !!formData.carBrandKey && !!formData.carCategoryKey && formData.carModel.length === 4 && !!formData.carRegistrationFile);
  return (
    <>
    <FormShell title={tr.yourCar}>
        {/* Selected car chip */}
        {formData.carId && !addingNew && (
          <div className="rounded-2xl p-4 space-y-3" style={{ background: C.card, border: `1px solid ${C.gold}40` }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-black" style={{ color: C.cardText }}>{[resolveLangName(formData.carBrandKey, carBrands, lang), resolveLangName(formData.carCategoryKey, carCategories, lang)].filter(Boolean).join(' · ')}</p>
                {formData.carModel && <p className="text-xs mt-0.5" style={{ color: C.cardMuted }}>{formData.carModel}</p>}
              </div>
              <button onClick={clearSelection} className="text-xs px-3 py-1.5 rounded-xl font-bold" style={{ color: C.cardText, border: `1px solid ${C.cardText}40` }}>
                {tr.changeCar}
              </button>
            </div>
            {existingCarNeedsReg && (
              <div>
                <label className="flex items-center gap-2 px-4 py-3.5 rounded-xl cursor-pointer text-sm transition-all"
                  style={{ background: C.input, border: `1px solid ${formData.carRegistrationFile ? C.gold : '#f87171'}` }}>
                  <Upload size={14} style={{ color: formData.carRegistrationFile ? C.gold : '#f87171', flexShrink:0 }}/>
                  <span className="truncate" style={{ color: formData.carRegistrationFile ? C.gold : C.cardMuted }}>
                    {formData.carRegistrationFile ? formData.carRegistrationFile.name : (isRtl?'بيانات هذه السيارة تنقصها صورة الاستمارة — يرجى رفعها':'This car is missing its registration photo — please upload it')}
                  </span>
                  <input type="file" accept="image/*,application/pdf" className="hidden"
                    onChange={e => setFormData(p => ({ ...p, carRegistrationFile: e.target.files[0] || null }))}/>
                </label>
              </div>
            )}
          </div>
        )}

        {/* Car list */}
        {!formData.carId && !addingNew && (
          <div className="space-y-3">
            {carsLoading
              ? <div className="flex items-center justify-center py-8 gap-2" style={{ color: C.muted }}><Loader2 size={16} className="animate-spin"/>{tr.loadingCars}</div>
              : userCars.map(car => (
                  <button key={car.id} onClick={() => selectExistingCar(car)}
                    className="w-full text-inherit p-4 rounded-2xl text-start transition-all active:scale-[0.98] flex items-center gap-3"
                    style={{ background: C.card, border: `1px solid ${C.border}` }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = C.gold + '60'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = C.border}>
                    <div className="relative w-14 h-14 flex items-center justify-center flex-shrink-0">
                      <div className="absolute inset-0 rounded-xl" style={{ background: `${C.cardText}18` }}/>
                      <Car size={16} className="relative" style={{ color: C.cardText }}/>
                      <img key={car.id} src={carLogoUrlFor(car, carBrands)} alt=""
                        onLoad={e => { e.target.previousElementSibling.style.display = 'none'; }}
                        onError={e => { e.target.style.display = 'none'; }}
                        className="absolute inset-0 w-full h-full object-contain"/>
                    </div>
                    <div>
                      <p className="font-black text-sm" style={{ color: C.cardText }}>{[carTypeLabel(car, carBrands, lang), carCategoryLabel(car, carCategories, lang)].filter(Boolean).join(' · ')}</p>
                      {(car.production_year || car.plate_number) && (
                        <p className="text-xs mt-0.5" style={{ color: C.cardMuted }}>
                          {[car.production_year, car.plate_number].filter(Boolean).join(' · ')}
                        </p>
                      )}
                    </div>
                    <ChevronLeft size={16} style={{ color: C.cardMuted, marginRight: 'auto' }}/>
                  </button>
                ))
            }
            <button onClick={() => setAddingNew(true)}
              className="w-full py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
              style={{ border: `1px dashed ${C.gold}50`, color: C.gold }}>
              <Plus size={14}/>{tr.addCarNew}
            </button>
          </div>
        )}

        {/* Add new car form */}
        {addingNew && !formData.carId && (
          <div className="space-y-4">
            {userCars.length > 0 && (
              <button onClick={() => setAddingNew(false)} className="text-sm flex items-center gap-1.5 mb-1" style={{ color: C.muted }}>
                <ChevronRight size={14}/>{tr.backToCars}
              </button>
            )}
            {carFields}
          </div>
        )}
        <NavBtns tr={tr} onBack={prevStep} onNext={() => setStep(formData.isQuoteOnly ? 4 : 3)} canNext={canGo}/>
      </FormShell>
    {rejectedFollowup && (
      <RejectedServiceFollowupModal service={rejectedFollowup.service} isRtl={isRtl} tr={tr}
        onClose={closeRejectedFollowup} onAdd={addRejectedFollowupToCart}/>
    )}
    </>
  );
}

// ── CAR REGISTRATION RENEWAL (تجديد الاستمارة) ────────────────────────────
// The customer authorizes SNDK to deal with the Traffic Department on their
// behalf for this one procedure. Everything they enter/sign lives on the
// appointment's `renewal_request` jsonb until staff open a job card:
//   { fee, failed_inspection_discount,
//     authorization: { full_name, id_number, phone, plate_number,
//                      chassis_number, car_label, signature_data|signed_by, signed_at },
//     price_approval: { amount, signature_data|signed_by, signed_at } }

// The letter itself — printed on SNDK's letterhead (main logo header, company
// stamp at the end), same look as the tax invoice. `preview` drops the
// print/close bar so it can sit inside an iframe on the page.
function buildAuthorizationLetterHtml(a, { stampFile = 'company-stamp.jpg', preview = false } = {}) {
  const origin = window.location.origin;
  const e = escapeHtml;
  const d = a.signed_at ? new Date(a.signed_at) : null;
  const dAr = d ? d.toLocaleDateString('ar-QA', { dateStyle: 'long' }) : '';
  const dEn = d ? d.toLocaleDateString('en-QA', { dateStyle: 'long' }) : '';
  const blank = '<span style="display:inline-block;min-width:170px;border-bottom:1px dotted #94a3b8">&nbsp;</span>';
  const v = x => (x ? `<b>${e(x)}</b>` : blank);
  const vLtr = x => (x ? `<b dir="ltr" style="unicode-bidi:embed">${e(x)}</b>` : blank);
  const sig = a.signature_data
    ? `<img src="${e(a.signature_data)}" alt="signature" style="max-width:190px;max-height:80px;background:#fff;display:block"/>`
    : a.signed_by
      ? `<div style="font-family:Georgia,serif;font-style:italic;font-size:20px;color:#1e293b">${e(a.signed_by)}</div>`
      : '<div style="height:56px;border-bottom:1px dotted #94a3b8;width:190px"></div>';
  return `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8">
  <title>خطاب تفويض – Authorization Letter</title>
  <style>
    @page{size:A4;margin:8mm}
    *{box-sizing:border-box;margin:0;padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    body{font-family:'Segoe UI',Tahoma,Arial,sans-serif;background:${preview ? '#fff' : '#f0f2f5'};padding:${preview ? '0' : '28px'};color:#1e293b;font-size:13px}
    .page{background:#fff;max-width:800px;margin:0 auto;border-radius:${preview ? '0' : '12px'};overflow:hidden;${preview ? '' : 'box-shadow:0 4px 24px rgba(0,0,0,.1)'}}
    .header{background:linear-gradient(135deg,#8A1538 0%,#3D0818 100%);padding:18px 30px;display:flex;justify-content:space-between;align-items:center}
    .tagline{font-size:11px;color:rgba(255,255,255,.65);margin-top:6px;line-height:1.5;text-align:center}
    .title-ar{font-size:20px;font-weight:900;color:#fff;text-align:left}
    .title-en{font-size:13px;font-weight:700;color:#D4AF37;margin-top:2px;text-align:left;direction:ltr}
    .body{padding:22px 34px 8px}
    .lead{font-weight:800;color:#8A1538;margin-bottom:10px;font-size:14px}
    .row{margin:7px 0;line-height:1.9}
    .row .k{color:#64748b;font-size:12px}
    p.para{line-height:2;margin:14px 0 10px;font-size:13.5px}
    .box{background:#fafbfc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 16px;margin:8px 0 12px}
    ul{margin:6px 22px 0 0;line-height:2}
    .limit{margin:14px 0;padding:10px 14px;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;font-size:12px;color:#92400e;line-height:1.8}
    .sigs{display:flex;justify-content:space-between;gap:20px;margin-top:22px;align-items:flex-end}
    .sig-box{flex:1}
    .sig-lbl{font-size:11px;color:#64748b;margin-bottom:6px;font-weight:700}
    .sig-date{font-size:11px;color:#94a3b8;margin-top:6px}
    .en{direction:ltr;text-align:left;font-size:11.5px;color:#475569;line-height:1.7;border-top:1px solid #e2e8f0;margin-top:16px;padding-top:12px}
    .stamp{text-align:left;margin:6px 0 0}
    .footer{padding:10px 30px;text-align:center;background:#fafbfc;border-top:1px solid #e2e8f0}
    .footer .co{font-size:10px;color:#94a3b8;line-height:1.8}
    .action-bar{position:fixed;top:14px;left:14px;right:14px;display:flex;justify-content:space-between;z-index:999}
    .action-btn{border:none;padding:10px 22px;border-radius:8px;cursor:pointer;font-size:13px;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,.2)}
    .print-btn{background:#8A1538;color:#fff}.close-btn{background:#fff;color:#8A1538;border:1.5px solid #8A1538}
    @media print{body{background:#fff;padding:0}.page{box-shadow:none;border-radius:0;max-width:100%}.action-bar{display:none}}
  </style></head><body>
  ${preview ? '' : `<div class="action-bar">
    <button class="action-btn close-btn" onclick="window.close()">✕ إغلاق / Close</button>
    <button class="action-btn print-btn" onclick="window.print()">🖨️ طباعة / Save as PDF</button>
  </div>`}
  <div class="page">
    <div class="header">
      <div>
        <div style="background:#fff;border-radius:8px;padding:6px 14px;display:inline-block"><img src="${origin}/logo-static.png" alt="SNDK" style="height:64px;display:block;margin:0 auto"/></div>
        <div class="tagline"><div>منصتك لخدمات السيارات</div><div style="direction:ltr">Your Platform for Car Services</div></div>
      </div>
      <div><div class="title-ar">خطاب تفويض</div><div class="title-en">Authorization Letter</div></div>
    </div>

    <div class="body">
      <div class="lead">أنا الموقّع أدناه:</div>
      <div class="row"><span class="k">الاسم / Name:</span> ${v(a.full_name)}</div>
      <div class="row"><span class="k">الرقم الشخصي / ID No.:</span> ${vLtr(a.id_number)}</div>
      <div class="row"><span class="k">رقم الجوال / Mobile:</span> ${vLtr(a.phone)}</div>

      <p class="para">
        أفوّض بموجب هذا الخطاب شركة <b>سندك الرقمي لوساطة الخدمات والتجارة الإلكترونية</b> (سجل تجاري رقم 244788)
        بالتعامل مع الإدارة العامة للمرور بدولة قطر نيابةً عني، وذلك حصرًا لغرض تخليص إجراءات
        <b>تجديد استمارة (تسجيل) المركبة</b> التالية بياناتها:
      </p>
      <div class="box">
        <div class="row"><span class="k">رقم اللوحة / Plate No.:</span> ${vLtr(a.plate_number)}</div>
        <div class="row"><span class="k">رقم الشاصية / VIN:</span> ${vLtr(a.chassis_number)}</div>
        <div class="row"><span class="k">نوع / موديل المركبة / Vehicle:</span> ${v(a.car_label)}</div>
      </div>

      <div style="font-weight:800;color:#8A1538;margin-top:4px">ويشمل هذا التفويض:</div>
      <ul>
        <li>تقديم المستندات اللازمة لتجديد استمارة المركبة المذكورة أعلاه.</li>
        <li>سداد الرسوم الحكومية المستحقة عن هذا الإجراء.</li>
        <li>استلام استمارة (بطاقة تسجيل) المركبة بعد تجديدها.</li>
        <li>التوقيع على أي أوراق أو نماذج رسمية تخص إجراء تجديد الاستمارة فقط دون غيره.</li>
      </ul>
      <div class="limit">هذا التفويض مقتصر على إجراء تجديد استمارة المركبة المذكورة أعلاه فقط، ولا يخوّل شركة سندك أي صلاحية أخرى كنقل الملكية أو البيع أو أي تصرف قانوني آخر بالمركبة.</div>

      <div class="sigs">
        <div class="sig-box">
          <div class="sig-lbl">توقيع المفوِّض (العميل) / Customer Signature</div>
          ${sig}
          <div class="sig-date">${d ? `${dAr} · ${dEn}` : 'التاريخ / Date: ____ / ____ / ________'}</div>
        </div>
      </div>

      <div class="en">
        <b>English Summary.</b> I, the undersigned customer, authorize SNDK Digital Platform for Service Brokerage and
        E-Commerce (C.R. 244788) to deal with Qatar's General Directorate of Traffic on my behalf, solely to complete the
        registration (Istimara) renewal of the vehicle above — submitting the required documents, paying the applicable
        government fees, receiving the renewed registration card and signing forms strictly related to this renewal.
        This authorization grants no other power, such as ownership transfer, sale or any other legal disposition of the vehicle.
      </div>
      <div class="stamp">
        <img src="${origin}/${stampFile}" alt="SNDK Stamp" style="width:170px;height:170px;object-fit:contain"/>
      </div>
    </div>

    <div class="footer">
      <div class="co">
        <div style="font-weight:700;color:#64748b">سندك الرقمي لوساطة الخدمات والتجارة الإلكترونية · SNDK Digital Platform for Service Brokerage and E-Commerce</div>
        <div>منطقة ٥٥، شارع ٣٤٠، مبنى ٣٩٤، وحدة ٣ · Zone 55, Street 340, Building 394, Unit 3</div>
        <div>طريق سلوى · Salwa Road</div>
        <div dir="ltr">📞 66284656 &nbsp;·&nbsp; ✉️ info@sndkqa.com</div>
        <div style="margin-top:2px">سجل تجاري C.R. : 244788 &nbsp;·&nbsp; رخصة تجارية Commercial License : 336567 &nbsp;·&nbsp; رقم قيد المنشأة Establishment Card : 17-3166-21</div>
      </div>
    </div>
  </div>
  </body></html>`;
}

function openAuthorizationLetter(authorization) {
  const w = window.open('', '_blank');
  if (w) { w.document.write(buildAuthorizationLetterHtml(authorization)); w.document.close(); }
}

// Inline version of RenewalFlowView's "auth" stage, embedded directly in an
// order card — for when staff add "Car Registration Renewal" by hand onto a
// job card (walk-in) instead of the customer booking it through the
// dedicated flow above, so there's a priced line item but no authorization
// on file yet. Same fields, same letter preview, same signature — just
// scoped to this one order instead of its own multi-step page.
function RenewalAuthCard({ a, car, relOrd, cc, isRtl, lang, carBrandsRef, carCatsRef, profile, onSaved }) {
  const carLabel = [carTypeLabel(car, carBrandsRef, lang), carCategoryLabel(car, carCatsRef, lang), car?.production_year].filter(Boolean).join(' · ');
  const [auth, setAuth] = useState({
    full_name: profile?.full_name || '', id_number: '', phone: profile?.phone_number || '',
    plate_number: car?.plate_number || '', chassis_number: car?.chassis_number || '',
  });
  const [sig, setSig] = useState(null);
  const [sigOpen, setSigOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [openImg, setOpenImg] = useState(null);

  // profile can land a moment after this mounts — fill in whatever's still
  // empty, same fallback RenewalFlowView's own auth stage uses.
  useEffect(() => {
    if (!profile) return;
    setAuth(p => ({ ...p, full_name: p.full_name || profile.full_name || '', phone: p.phone || profile.phone_number || '' }));
  }, [profile]);

  const complete = !!(auth.full_name.trim() && auth.id_number.trim() && auth.phone.trim() && auth.plate_number.trim() && auth.chassis_number.trim());
  const authorization = {
    full_name: auth.full_name.trim(), id_number: auth.id_number.trim(), phone: auth.phone.trim(),
    plate_number: auth.plate_number.trim(), chassis_number: auth.chassis_number.trim(), car_label: carLabel,
    signature_data: sig?.signature_data || null, signed_by: sig?.signed_by || null, signed_at: sig?.signed_at || null,
  };
  const letterHtml = useMemo(() => buildAuthorizationLetterHtml(authorization, { preview: true }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [auth, sig, carLabel]);
  const regImages = [car?.registration_image_url, car?.registration_image_url_2].filter(Boolean);
  // car-registration is a private bucket — the stored URLs are old
  // getPublicUrl() strings that 403 straight in an <img src>, same issue
  // resolveSignedUrl/viewingRegistrationSigned already solves elsewhere in
  // this file. Resolved once per car instead of rendering the raw URL.
  const [signedRegImages, setSignedRegImages] = useState([]);
  useEffect(() => {
    let cancelled = false;
    Promise.all(regImages.map(u => resolveSignedUrl(u, 'car-registration'))).then(urls => { if (!cancelled) setSignedRegImages(urls); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [car?.registration_image_url, car?.registration_image_url_2]);

  const save = async () => {
    if (!complete || !sig) return;
    setSaving(true);
    const renewalItems = (relOrd?.order_items || []).filter(it => isRenewalServiceName(it.service_name));
    const fee = renewalItems.length
      ? renewalItems.reduce((s, it) => s + Number(it.sell_price||0) * Number(it.quantity||1) * (1 - Math.min(Number(it.discount_pct||0),100)/100), 0)
      : RENEWAL_FEE;
    const renewal_request = { version: 1, fee, failed_inspection_discount: RENEWAL_FAIL_DISCOUNT, authorization };
    const { error } = await supabase.from('appointments').update({ renewal_request }).eq('id', a.id);
    setSaving(false);
    if (error) { alert((isRtl?'خطأ: ':'Error: ') + error.message); return; }
    onSaved(renewal_request);
  };

  return (
    <div className="rounded-xl p-3 space-y-3" style={{ background:'rgba(0,0,0,0.12)', border:'1px solid rgba(255,255,255,0.15)' }}>
      <p className="text-sm font-black flex items-center gap-1.5" style={{ color:cc.txt }}>
        🪪 {isRtl ? 'مطلوب: تفويض تجديد الاستمارة' : 'Required: Registration Renewal Authorization'}
      </p>
      <p className="text-xs leading-relaxed" style={{ color:cc.sub }}>
        {isRtl
          ? 'أضاف فريق سندك خدمة تجديد الاستمارة إلى طلبك — من فضلك أدخل بياناتك ووقّع على التفويض قبل المتابعة.'
          : "SNDK's team added the registration renewal service to your order — please fill in your details and sign the authorization before continuing."}
      </p>

      {signedRegImages.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {signedRegImages.map((u, i) => (
            <button key={i} type="button" onClick={() => setOpenImg(u)} className="rounded-lg overflow-hidden" style={{ border:'1px solid rgba(255,255,255,0.15)' }}>
              <img src={u} alt="" className="w-full h-20 object-cover"/>
            </button>
          ))}
        </div>
      )}

      {[
        { k:'full_name', ar:'الاسم الكامل', en:'Full name', ltr:false },
        { k:'id_number', ar:'الرقم الشخصي (البطاقة)', en:'ID number (QID)', ltr:true, num:true },
        { k:'phone', ar:'رقم الجوال', en:'Mobile number', ltr:true, num:true },
        { k:'plate_number', ar:'رقم لوحة السيارة', en:'Plate number', ltr:true },
        { k:'chassis_number', ar:'رقم الشاصية (VIN)', en:'Chassis number (VIN)', ltr:true },
      ].map(f => (
        <div key={f.k}>
          <label className="text-[11px] font-bold" style={{ color:cc.sub }}>{isRtl ? f.ar : f.en}</label>
          <input type="text" dir={f.ltr ? 'ltr' : undefined} inputMode={f.num ? 'numeric' : undefined} value={auth[f.k]}
            onChange={e => setAuth(p => ({ ...p, [f.k]: f.k === 'chassis_number' ? e.target.value.toUpperCase() : e.target.value }))}
            className="w-full mt-1 px-3 py-2 rounded-lg text-sm outline-none"
            style={{ background:'rgba(0,0,0,0.15)', border:'1px solid rgba(255,255,255,0.15)', color:cc.txt, textAlign: isRtl && !f.ltr ? 'right' : 'left' }}/>
        </div>
      ))}

      {complete && (
        <div className="space-y-2">
          <p className="text-[11px] font-bold" style={{ color:cc.sub }}>{isRtl ? 'خطاب التفويض' : 'Authorization letter'}</p>
          <iframe title="authorization" srcDoc={letterHtml} className="w-full rounded-lg" style={{ height:320, background:'#fff', border:'1px solid rgba(255,255,255,0.15)' }}/>
          <div className="flex gap-2">
            <button type="button" onClick={() => openAuthorizationLetter(authorization)}
              className="flex-1 py-2 rounded-lg text-xs font-bold" style={{ border:'1px solid rgba(255,255,255,0.25)', color:cc.sub }}>
              {isRtl ? 'عرض بحجم كامل' : 'Full view'}
            </button>
            <button type="button" onClick={() => setSigOpen(true)}
              className="flex-1 py-2 rounded-lg text-xs font-black" style={{ background:'#8A1538', color:'#fff' }}>
              ✍️ {sig ? (isRtl?'تعديل التوقيع':'Re-sign') : (isRtl?'وقّع على التفويض':'Sign the authorization')}
            </button>
          </div>
        </div>
      )}

      <button type="button" disabled={!complete || !sig || saving} onClick={save}
        className="w-full py-2.5 rounded-lg text-sm font-black disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
        style={{ background: (complete && sig) ? '#16a34a' : 'rgba(148,163,184,0.25)', color:'#fff' }}>
        {saving ? (isRtl?'جارٍ الحفظ...':'Saving...') : (isRtl ? 'حفظ التفويض' : 'Save Authorization')}
      </button>

      {sigOpen && (
        <SignatureModal isRtl={isRtl} theme="dark" hasParts={false} onClose={() => setSigOpen(false)}
          onConfirm={(sigData, sigName) => { setSig({ signature_data: sigData || null, signed_by: sigName || null, signed_at: new Date().toISOString() }); setSigOpen(false); }}
          title={isRtl ? 'توقيع التفويض' : 'Sign the authorization'}
          subtitle={isRtl ? 'وقّع لتفوّض سندك بتجديد استمارة سيارتك' : 'Sign to authorize SNDK to renew your registration'}
          confirmLabel={isRtl ? '✅ تأكيد التوقيع' : '✅ Confirm signature'}/>
      )}
      {openImg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background:'rgba(0,0,0,0.85)' }} onClick={() => setOpenImg(null)}>
          <img src={openImg} alt="" className="max-w-full max-h-full rounded-xl"/>
        </div>
      )}
    </div>
  );
}

function RenewalFlowView({ lang, tr, isRtl, user, profile, carBrands, carCategories, brandCategories, timeSlots, serviceCategories, allSubServices, goHome, goOrders }) {
  // 'car' → 'auth' (authorization letter + signature 1) → 'price' (fee +
  // signature 2) → 'schedule' → 'review' → 'done'
  const [stage, setStage] = useState('car');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: profile?.full_name || '', phone: profile?.phone_number || '',
    carBrandKey:'', carBrandId:null, carCategoryKey:'', carModel:'', carId:null, carPlateNumber:'', carChassisNumber:'',
    carRegistrationFile:null, carRegistrationFile2:null, serviceKey:'', serviceName:'', subServiceKey:'', subServiceName:'',
    date:'', timeKey:'', notes:'', isQuoteOnly:false,
  });
  const [selectedCar, setSelectedCar] = useState(null); // full cars row when an existing car was picked
  const [auth, setAuth] = useState({ full_name: profile?.full_name || '', id_number: '', phone: profile?.phone_number || '', plate_number: '', chassis_number: '' });
  const [authSig, setAuthSig] = useState(null);   // { signature_data, signed_by, signed_at }
  const [priceSig, setPriceSig] = useState(null); // same shape
  const [sigModal, setSigModal] = useState(null); // 'auth' | 'price' | null
  const [regImages, setRegImages] = useState([]); // [{ url, isPdf }]
  const [openImg, setOpenImg] = useState(null);
  const [carConflict, setCarConflict] = useState(false);

  // profile can land a moment after this mounts — fill in whatever's still empty
  useEffect(() => {
    if (!profile) return;
    setAuth(p => ({ ...p, full_name: p.full_name || profile.full_name || '', phone: p.phone || profile.phone_number || '' }));
  }, [profile]);

  const noop = () => {};
  const carLabel = [
    resolveLangName(formData.carBrandKey, carBrands, lang),
    resolveLangName(formData.carCategoryKey, carCategories, lang),
    formData.carModel,
  ].filter(Boolean).join(' · ');

  // The renewal service row from the catalog (exists once the SQL ran) —
  // used just for its id/name on the appointment; the fee is fixed here.
  const renewalCat = serviceCategories.find(c => RENEWAL_CAT_NAMES.has(c.name?.ar) || RENEWAL_CAT_NAMES.has(c.name?.en));
  const renewalSvc = renewalCat ? allSubServices.find(s => s.category_id === renewalCat.id) : null;
  const renewalName = renewalSvc?.name?.[lang] || renewalSvc?.name?.ar || (isRtl ? 'تجديد استمارة السيارة' : 'Car Registration Renewal');
  const renewalCatName = renewalCat?.name?.[lang] || renewalCat?.name?.ar || (isRtl ? 'تجديد استمارة السيارة' : 'Car Registration Renewal');

  // Prefill the authorization form once a car is chosen (plate/chassis from
  // the car's own record, or whatever was typed while adding a new one).
  const goToAuth = async () => {
    let car = null;
    if (formData.carId) {
      const { data } = await supabase.from('cars').select('*').eq('id', formData.carId).maybeSingle();
      car = data || null;
    }
    setSelectedCar(car);
    setAuth(p => ({
      ...p,
      plate_number: car?.plate_number || formData.carPlateNumber || p.plate_number || '',
      chassis_number: car?.chassis_number || formData.carChassisNumber || p.chassis_number || '',
    }));
    // Registration card photos: the saved ones from the car's record, or a
    // local preview of the ones just picked (not uploaded until submit).
    const imgs = [];
    const push = (url, type) => { if (url) imgs.push({ url, isPdf: /\.pdf($|\?)/i.test(url) || type === 'application/pdf' }); };
    if (car?.registration_image_url) push(car.registration_image_url);
    if (car?.registration_image_url_2) push(car.registration_image_url_2);
    if (formData.carRegistrationFile) push(URL.createObjectURL(formData.carRegistrationFile), formData.carRegistrationFile.type);
    if (formData.carRegistrationFile2) push(URL.createObjectURL(formData.carRegistrationFile2), formData.carRegistrationFile2.type);
    setRegImages(imgs);
    setStage('auth');
  };

  const authComplete = !!(auth.full_name.trim() && auth.id_number.trim() && auth.phone.trim() && auth.plate_number.trim() && auth.chassis_number.trim());
  const authorization = {
    full_name: auth.full_name.trim(), id_number: auth.id_number.trim(), phone: auth.phone.trim(),
    plate_number: auth.plate_number.trim(), chassis_number: auth.chassis_number.trim(), car_label: carLabel,
    signature_data: authSig?.signature_data || null, signed_by: authSig?.signed_by || null, signed_at: authSig?.signed_at || null,
  };
  const letterHtml = useMemo(() => buildAuthorizationLetterHtml(authorization, { preview: true }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [auth, authSig, carLabel]);

  const onSignature = (which) => async (sigData, sigName) => {
    const rec = { signature_data: sigData || null, signed_by: sigName || null, signed_at: new Date().toISOString() };
    if (which === 'auth') setAuthSig(rec); else setPriceSig(rec);
    setSigModal(null);
  };

  const submit = async () => {
    if (!user || loading) return;
    const today = qatarTodayStr();
    if (!formData.date || formData.date < today) { alert(isRtl ? 'من فضلك اختر تاريخ صحيح' : 'Please pick a valid date'); return; }
    if (isSlotTooSoon(formData.date, formData.timeKey)) { alert(SLOT_TOO_SOON_MSG(isRtl)); return; }
    setLoading(true);
    try {
      const plateKey = sanitizeForPath(auth.plate_number) || `${Date.now()}`;
      const uploadSide = async (file, suffix) => {
        if (!file) return null;
        const ext = file.name.split('.').pop();
        const path = `${user.id}/${plateKey}${suffix}.${ext}`;
        const { error: upErr } = await supabase.storage.from('car-registration').upload(path, file, { upsert: true });
        if (upErr) throw new Error((isRtl ? 'فشل رفع صورة الاستمارة: ' : 'Failed to upload registration image: ') + upErr.message);
        const { data: { publicUrl } } = supabase.storage.from('car-registration').getPublicUrl(path);
        return publicUrl;
      };
      let carId = formData.carId;
      if (!carId) {
        const registration_image_url = await uploadSide(formData.carRegistrationFile, '');
        const registration_image_url_2 = await uploadSide(formData.carRegistrationFile2, '-back');
        const { data: carData, error: carErr } = await supabase.from('cars').insert([{
          profile_id: user.id, car_type: formData.carBrandKey, car_category: formData.carCategoryKey || null,
          production_year: parseInt(formData.carModel) || null,
          plate_number: auth.plate_number.trim() || null, chassis_number: auth.chassis_number.trim() || null,
          registration_image_url, registration_image_url_2,
        }]).select('id').single();
        if (carErr) throw carErr;
        carId = carData.id;
      } else if (formData.carRegistrationFile) {
        const registration_image_url = await uploadSide(formData.carRegistrationFile, '');
        const registration_image_url_2 = await uploadSide(formData.carRegistrationFile2, '-back');
        await supabase.from('cars').update({ registration_image_url, ...(registration_image_url_2 ? { registration_image_url_2 } : {}) }).eq('id', carId);
      }
      const renewal_request = {
        version: 1, fee: RENEWAL_FEE, failed_inspection_discount: RENEWAL_FAIL_DISCOUNT,
        authorization,
        price_approval: { amount: RENEWAL_FEE, ...priceSig },
      };
      const serviceType = JSON.stringify([{ id: renewalSvc?.id || 'car-registration-renewal', name: renewalName, catName: renewalCatName }]);
      // Goes through the same atomic book_appointment RPC as the main
      // booking flow — a plain insert here raced the slot's capacity check
      // (which this renewal flow never even did client-side) with every
      // other booking path.
      const slot = timeSlots.find(s => s.slot_key === formData.timeKey);
      const { data: newRenewalAppt, error: apptErr } = await supabase.rpc('book_appointment', {
        p_car_id: carId,
        p_date: formData.date,
        p_time: formData.timeKey,
        p_capacity: slot?.capacity ?? 0,
        p_is_quote_request: false,
        p_service_type: serviceType,
        p_customer_notes: formData.notes,
        p_renewal_request: renewal_request,
      }).single();
      if (apptErr?.message?.includes('slot_too_soon')) {
        alert(SLOT_TOO_SOON_MSG(isRtl));
        setLoading(false);
        return;
      }
      if (apptErr?.message?.includes('slot_full')) {
        alert(isRtl ? 'هذا الموعد امتلأ للتو — من فضلك اختر موعداً آخر' : 'This time slot just filled up — please pick another time');
        return;
      }
      if (apptErr) throw apptErr;
      supabase.functions.invoke('clever-endpoint', {
        body: {
          event: 'new_booking', customerName: profile?.full_name || auth.full_name,
          serviceLabel: renewalName, carLabel, appointmentDate: formData.date, appointmentTime: formData.timeKey,
          customerNotes: formData.notes || null,
        },
      }).then(({ error }) => { if (error) console.error('notify-staff failed:', error); }).catch(e => console.error('notify-staff failed:', e));
      setStage('done');
    } catch (err) {
      if (err.code === '23505') { setCarConflict(true); }
      else { alert(tr.errorMsg + ': ' + err.message); }
    }
    finally { setLoading(false); }
  };

  const slot = timeSlots.find(s => s.slot_key === formData.timeKey);
  const inputStyle = { background: C.input, border: `1px solid ${C.border}`, textAlign: isRtl ? 'right' : 'left' };
  const stepLabels = isRtl
    ? { car:'السيارة', auth:'التفويض', price:'المبلغ', schedule:'الموعد', review:'المراجعة' }
    : { car:'Car', auth:'Authorization', price:'Amount', schedule:'Time', review:'Review' };
  const order = ['car', 'auth', 'price', 'schedule', 'review'];
  const idx = order.indexOf(stage);

  if (stage === 'done') {
    return <SuccessStep tr={tr} isRtl={isRtl} name={profile?.full_name || auth.full_name} isQuoteOnly={false} resetAll={goHome} goOrders={goOrders}/>;
  }

  const SigStatus = ({ rec }) => rec ? (
    <div className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold" style={{ background:'rgba(34,197,94,0.12)', color:'#16a34a', border:'1px solid rgba(34,197,94,0.3)' }}>
      <CheckCircle2 size={14}/>{isRtl ? 'تم التوقيع' : 'Signed'}
    </div>
  ) : null;

  return (
    <div>
      {carConflict && <CarOwnedByOtherModal isRtl={isRtl} onClose={()=>setCarConflict(false)}/>}
      {/* Step indicator */}
      <div className="px-4 md:px-8 pt-4 max-w-lg md:mx-auto flex items-center gap-1.5 overflow-x-auto">
        {order.map((k, i) => (
          <React.Fragment key={k}>
            <span className="text-[10px] font-black px-2.5 py-1 rounded-full whitespace-nowrap"
              style={i === idx ? { background:C.gold, color:C.btnTxt } : i < idx ? { background:`${C.gold}25`, color:C.gold } : { background:'rgba(255,255,255,0.06)', color:C.dim }}>
              {i < idx ? '✓ ' : ''}{stepLabels[k]}
            </span>
            {i < order.length - 1 && <span className="w-3 h-px flex-shrink-0" style={{ background:C.border }}/>}
          </React.Fragment>
        ))}
      </div>

      {stage === 'car' && (
        <DetailsStep lang={lang} tr={tr} formData={formData} setFormData={setFormData} setStep={() => goToAuth()} prevStep={goHome}
          user={user} carBrands={carBrands} carCategories={carCategories} brandCategories={brandCategories} isRtl={isRtl}
          addToCart={noop} skipFollowup/>
      )}

      {stage === 'auth' && (
        <FormShell title={isRtl ? 'التفويض بتجديد الاستمارة' : 'Registration Renewal Authorization'}>
          <div className="rounded-2xl p-4" style={{ background:C.card, border:`1px solid ${C.gold}40` }}>
            <p className="font-black text-sm" style={{ color:C.cardText }}>{carLabel || '—'}</p>
          </div>

          {/* The registration card photos already on this car's record */}
          <div>
            <p className="text-xs font-bold mb-2" style={{ color:C.muted }}>{isRtl ? 'صور استمارة السيارة' : 'Vehicle registration card'}</p>
            {regImages.length === 0 ? (
              <p className="text-xs" style={{ color:'#f87171' }}>{isRtl ? 'لا توجد صورة استمارة لهذه السيارة' : 'No registration photo on this car'}</p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {regImages.map((im, i) => im.isPdf ? (
                  <a key={i} href={im.url} target="_blank" rel="noreferrer" className="rounded-xl p-6 text-center text-xs font-bold" style={{ background:C.card, border:`1px solid ${C.border}`, color:C.cardText }}>
                    📄 {isRtl ? 'عرض الملف' : 'View file'}
                  </a>
                ) : (
                  <button key={i} type="button" onClick={() => setOpenImg(im.url)} className="rounded-xl overflow-hidden" style={{ border:`1px solid ${C.border}`, background:C.card }}>
                    <img src={im.url} alt="" className="w-full h-32 object-cover"/>
                  </button>
                ))}
              </div>
            )}
          </div>

          <p className="text-xs leading-relaxed" style={{ color:C.muted }}>
            {isRtl ? 'أدخل البيانات التالية وسيظهر لك خطاب التفويض كاملًا لتوقّع عليه.' : 'Enter the details below and the full authorization letter will appear for you to sign.'}
          </p>
          {[
            { k:'full_name', ar:'الاسم الكامل', en:'Full name', ltr:false },
            { k:'id_number', ar:'الرقم الشخصي (البطاقة)', en:'ID number (QID)', ltr:true, num:true },
            { k:'phone', ar:'رقم الجوال', en:'Mobile number', ltr:true, num:true },
            { k:'plate_number', ar:'رقم لوحة السيارة', en:'Plate number', ltr:true },
            { k:'chassis_number', ar:'رقم الشاصية (VIN)', en:'Chassis number (VIN)', ltr:true },
          ].map(f => (
            <Field key={f.k} label={<>{isRtl ? f.ar : f.en} <span style={{ color:'#f87171' }}>*</span></>}>
              <input type="text" dir={f.ltr ? 'ltr' : undefined} inputMode={f.num ? 'numeric' : undefined} value={auth[f.k]}
                onChange={e => setAuth(p => ({ ...p, [f.k]: f.k === 'chassis_number' ? e.target.value.toUpperCase() : e.target.value }))}
                className={C.inputCls} style={inputStyle}
                onFocus={e => e.target.style.borderColor = C.borderFocus} onBlur={e => e.target.style.borderColor = C.border}/>
            </Field>
          ))}

          {authComplete && (
            <div className="space-y-3">
              <p className="text-xs font-bold" style={{ color:C.muted }}>{isRtl ? 'خطاب التفويض' : 'Authorization letter'}</p>
              <iframe title="authorization" srcDoc={letterHtml} className="w-full rounded-xl" style={{ height:'62vh', minHeight:420, background:'#fff', border:`1px solid ${C.border}` }}/>
              <div className="flex gap-2">
                <button type="button" onClick={() => openAuthorizationLetter(authorization)}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold" style={{ border:`1px solid ${C.border}`, color:C.muted }}>
                  {isRtl ? 'عرض بحجم كامل / طباعة' : 'Full view / Print'}
                </button>
                <button type="button" onClick={() => setSigModal('auth')}
                  className="flex-1 py-2.5 rounded-xl text-xs font-black" style={{ background:'#8A1538', color:'#fff' }}>
                  ✍️ {authSig ? (isRtl ? 'تعديل التوقيع' : 'Re-sign') : (isRtl ? 'وقّع على التفويض' : 'Sign the authorization')}
                </button>
              </div>
              <SigStatus rec={authSig}/>
            </div>
          )}
          <NavBtns tr={tr} onBack={() => setStage('car')} onNext={() => setStage('price')} canNext={authComplete && !!authSig}/>
        </FormShell>
      )}

      {stage === 'price' && (
        <FormShell title={isRtl ? 'المبلغ والموافقة' : 'Amount & approval'}>
          <div className="rounded-2xl overflow-hidden" style={{ background:C.card, border:`1px solid ${C.border}` }}>
            <div className="px-5 py-4 flex items-center justify-between gap-3" style={{ borderBottom:`1px solid ${C.cardText}14` }}>
              <div>
                <p className="font-black text-sm" style={{ color:C.cardText }}>{renewalName}</p>
                <p className="text-xs mt-0.5" style={{ color:C.cardMuted }}>{carLabel}</p>
              </div>
              <p className="font-black text-lg" dir="ltr" style={{ color:C.cardText }}>{RENEWAL_FEE.toFixed(3)} {isRtl ? 'ر.ق' : 'QAR'}</p>
            </div>
            <div className="px-5 py-3 text-xs leading-relaxed" style={{ color:C.cardMuted }}>
              {isRtl
                ? `في حالة رسوب السيارة في الفحص الفني وطلبك من سندك إصلاح أسباب الرسوب، يُخصم ${RENEWAL_FAIL_DISCOUNT} ر.ق من تكلفة الإصلاح.`
                : `If the car fails the technical inspection and you ask SNDK to fix the failure reasons, QAR ${RENEWAL_FAIL_DISCOUNT} is deducted from the repair cost.`}
            </div>
            {/* Insurance cost note — always shown in both languages together
                (not just the current UI language), same as every other
                bilingual "item — Insurance" label in the app. */}
            <div className="px-5 py-3 text-xs leading-relaxed space-y-1" style={{ color:C.cardMuted, borderTop:`1px solid ${C.cardText}14` }}>
              <p>🛡️ في حالة نجاح السيارة في الفحص الفني سوف يكون سعر تآمين المركبة: {RENEWAL_INSURANCE_PRICES[4]} ر.ق للمركبات ٤ سلندر، {RENEWAL_INSURANCE_PRICES[6]} ر.ق للمركبات ٦ سلندر، {RENEWAL_INSURANCE_PRICES[8]} ر.ق للمركبات ٨ سلندر.</p>
              <p>🛡️ Note: If the car passes the technical inspection, insurance cost is QAR {RENEWAL_INSURANCE_PRICES[4]} for 4-cylinder vehicles, QAR {RENEWAL_INSURANCE_PRICES[6]} for 6-cylinder, QAR {RENEWAL_INSURANCE_PRICES[8]} for 8-cylinder.</p>
            </div>
          </div>
          <button type="button" onClick={() => setSigModal('price')}
            className="w-full py-3.5 rounded-xl text-sm font-black" style={{ background:'#8A1538', color:'#fff' }}>
            ✍️ {priceSig ? (isRtl ? 'تعديل التوقيع' : 'Re-sign') : (isRtl ? 'أوافق على المبلغ — وقّع' : 'I approve the amount — sign')}
          </button>
          <SigStatus rec={priceSig}/>
          <NavBtns tr={tr} onBack={() => setStage('auth')} onNext={() => setStage('schedule')} canNext={!!priceSig}/>
        </FormShell>
      )}

      {stage === 'schedule' && (
        <ScheduleStep lang={lang} tr={tr} formData={formData} setFormData={setFormData} setStep={() => setStage('review')} prevStep={() => setStage('price')} timeSlots={timeSlots}/>
      )}

      {stage === 'review' && (
        <FormShell title={tr.reviewTitle}>
          <div className="rounded-2xl overflow-hidden" style={{ background:C.card, border:`1px solid ${C.border}` }}>
            {[
              { label: tr.service, value: `${renewalName} — ${RENEWAL_FEE.toFixed(3)} ${isRtl ? 'ر.ق' : 'QAR'}` },
              { label: tr.customer, value: `${auth.full_name}  ·  +974 ${auth.phone}` },
              { label: tr.car, value: carLabel || '—' },
              { label: isRtl ? 'رقم اللوحة' : 'Plate', value: auth.plate_number },
              { label: tr.apptLabel, value: `${formData.date}  ·  ${slot ? (isRtl ? slot.label_ar : (slot.label_en || slot.label_ar)) : ''}` },
              { label: isRtl ? 'التوقيعات' : 'Signatures', value: isRtl ? 'تفويض + موافقة على المبلغ ✓' : 'Authorization + amount approval ✓' },
              ...(formData.notes ? [{ label: tr.notes, value: formData.notes }] : []),
            ].map((row, i, arr) => (
              <div key={i} className="flex items-start justify-between gap-4 px-5 py-4" style={{ borderBottom: i < arr.length - 1 ? `1px solid ${C.cardText}14` : 'none' }}>
                <span className="text-sm flex-shrink-0" style={{ color:C.cardMuted }}>{row.label}</span>
                <span className="text-sm font-semibold text-end" style={{ color:C.cardText }}>{row.value}</span>
              </div>
            ))}
          </div>
          <button onClick={submit} disabled={loading}
            className="w-full py-4 rounded-xl font-black text-[15px] tracking-wide transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
            style={{ background:C.gold, color:C.btnTxt, boxShadow:`0 0 28px ${C.gold}50` }}>
            {loading ? <><Loader2 size={17} className="animate-spin"/>{tr.confirming}</> : tr.confirm}
          </button>
          <button onClick={() => setStage('schedule')} className="w-full py-3.5 rounded-xl font-medium text-sm" style={{ border:`1px solid ${C.border}`, color:C.muted }}>{tr.edit}</button>
        </FormShell>
      )}

      {openImg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background:'rgba(0,0,0,0.85)' }} onClick={() => setOpenImg(null)}>
          <img src={openImg} alt="" className="max-w-full max-h-full rounded-xl"/>
        </div>
      )}
      {sigModal && (
        <SignatureModal isRtl={isRtl} theme="dark" hasParts={false} onClose={() => setSigModal(null)} onConfirm={onSignature(sigModal)}
          title={sigModal === 'auth' ? (isRtl ? 'توقيع التفويض' : 'Sign the authorization') : (isRtl ? 'توقيع الموافقة على المبلغ' : 'Sign the amount approval')}
          subtitle={sigModal === 'auth'
            ? (isRtl ? 'وقّع لتفوّض سندك بتجديد استمارة سيارتك' : 'Sign to authorize SNDK to renew your registration')
            : (isRtl ? `وقّع للموافقة على مبلغ ${RENEWAL_FEE} ر.ق` : `Sign to approve the QAR ${RENEWAL_FEE} amount`)}
          confirmLabel={isRtl ? '✅ تأكيد التوقيع' : '✅ Confirm signature'}/>
      )}
    </div>
  );
}

// ── STEP 3 · SCHEDULE ─────────────────────────────────────────────────
// Workshop is closed Fridays — parsed from the YYYY-MM-DD parts directly
// (not `new Date(dateStr)`, which parses as UTC and can shift the
// weekday by one day depending on the browser's local timezone offset).
// Bookings use Qatar time (UTC+3, no DST) regardless of the device's own
// timezone, and close 6 hours before the slot starts.
const BOOKING_LEAD_HOURS = 6;
const qatarTodayStr = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
const isSlotTooSoon = (dateStr, slotKey) => {
  if (!dateStr || !/^\d{1,2}:\d{2}$/.test(slotKey || '')) return false;
  const start = Date.parse(`${dateStr}T${slotKey.padStart(5, '0')}:00+03:00`);
  return start < Date.now() + BOOKING_LEAD_HOURS * 3600e3;
};
const SLOT_TOO_SOON_MSG = (isRtl) => isRtl
  ? 'يُغلق الحجز قبل الموعد بـ 6 ساعات على الأقل — يُرجى اختيار موعد آخر'
  : 'Bookings close at least 6 hours before the slot — please pick another time';

const isFriday = (dateStr) => {
  if (!dateStr) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).getDay() === 5;
};

function ScheduleStep({ lang, tr, formData, setFormData, setStep, prevStep, timeSlots }) {
  const isRtl = lang === 'ar';
  const today = qatarTodayStr();
  const [fridayWarning, setFridayWarning] = useState(false);
  const [blockedWarning, setBlockedWarning] = useState('');
  const [slotCounts, setSlotCounts] = useState({}); // { [slot_key]: booked_count }
  const [loadingSlots, setLoadingSlots] = useState(false);
  // Belt-and-suspenders past-date guard: the native `min` attribute stops the
  // picker UI from offering past dates, but some browsers (iOS Safari in
  // particular) can re-populate the field with a stale value it remembered
  // from a previous visit via autofill, bypassing the picker entirely — so
  // re-check explicitly instead of just trusting the picker's own validation.
  const canGo = formData.date && formData.date >= today && !isFriday(formData.date) && formData.timeKey && !isSlotTooSoon(formData.date, formData.timeKey);
  // Scrub a stale past date (or a Friday left over from before this rule
  // existed) out of React state itself the moment this step mounts, in
  // case Safari's native widget restored one independently of any onChange
  // event — this doesn't touch a still-valid prior selection (e.g. the
  // customer went back a step and returned).
  useEffect(() => {
    if (formData.date && (formData.date < today || isFriday(formData.date))) setFormData(p => ({ ...p, date: '' }));
  }, []);
  // Whenever the date changes: check it isn't a fully-blocked day, and load
  // how many cars are already booked in each slot (get_slot_availability is
  // a SECURITY DEFINER RPC — it only ever returns aggregate counts, never
  // other customers' actual appointment rows, so this is safe under RLS).
  useEffect(() => {
    if (!formData.date) { setSlotCounts({}); setBlockedWarning(''); return; }
    let cancelled = false;
    setLoadingSlots(true);
    (async () => {
      const { data: blocked } = await supabase.from('blocked_dates').select('reason').eq('blocked_date', formData.date).maybeSingle();
      if (cancelled) return;
      if (blocked) {
        setBlockedWarning(blocked.reason || (isRtl?'هذا اليوم غير متاح للحجز':'This day is not available for booking'));
        setFormData(p => ({ ...p, date: '', timeKey: '' }));
        setLoadingSlots(false);
        return;
      }
      setBlockedWarning('');
      const { data: counts } = await supabase.rpc('get_slot_availability', { p_date: formData.date });
      if (cancelled) return;
      const map = {};
      (counts||[]).forEach(c => { map[c.appointment_time] = Number(c.booked_count)||0; });
      setSlotCounts(map);
      // The previously-picked time might have just filled up under a new date
      const slot = timeSlots.find(s => s.slot_key === formData.timeKey);
      if (slot && (map[slot.slot_key]||0) >= slot.capacity) setFormData(p => ({ ...p, timeKey: '' }));
      setLoadingSlots(false);
    })();
    return () => { cancelled = true; };
  }, [formData.date]);
  return (
    <FormShell title={tr.pickTime}>
      <Field label={tr.date}>
        {/* A real, always-visible native date input — the previous version hid
            this completely (opacity:0) and opened it via showPicker()/focus(),
            which silently does nothing on browsers without showPicker()
            support (older Safari especially), making the picker unusable.
            Every browser renders its own calendar icon on a native date
            input, so there's no need to fake one — the WebKit-only filter in
            index.css recolors it gold on Chrome/Safari; Firefox just shows
            its own default icon, which is still visible and functional. */}
        {/* dir="ltr" is deliberate even in RTL/Arabic mode — WebKit's native
            date-input widget (calendar icon, min/max validation, the value
            it renders) gets corrupted inside an RTL-directed ancestor on
            iOS Safari specifically, which is why this only misbehaved when
            the device language was Arabic. A date's day/month/year
            structure is LTR regardless of UI language, so forcing it here
            doesn't affect anything the customer would expect to read RTL. */}
        {/* Native date inputs can't grey out individual weekdays in the
            picker UI itself — Friday is rejected after the fact instead,
            with an explicit message so it doesn't look like a silent bug. */}
        <input type="date" dir="ltr" min={today} autoComplete="off" value={formData.date}
          onChange={e=>{
            const v = e.target.value && e.target.value < today ? today : e.target.value;
            if (v && isFriday(v)) { setFridayWarning(true); setFormData(p=>({...p,date:''})); return; }
            setFridayWarning(false);
            setFormData(p=>({...p,date:v,timeKey:''}));
          }}
          className={`${C.inputCls} ${C.colorScheme} cursor-pointer`}
          style={{ background:C.input, border:`1px solid ${(fridayWarning||blockedWarning)?'#f87171':C.border}`, color: formData.date ? C.text : C.muted, textAlign: isRtl?'right':'left' }}
          onFocus={e=>e.target.style.borderColor=C.borderFocus} onBlur={e=>e.target.style.borderColor=(fridayWarning||blockedWarning)?'#f87171':C.border}/>
        {fridayWarning && (
          <p className="text-xs mt-1.5" style={{ color:'#f87171' }}>
            {isRtl ? 'يوم الجمعة إجازة — من فضلك اختر يوماً آخر' : 'We\'re closed on Fridays — please pick another day'}
          </p>
        )}
        {blockedWarning && (
          <p className="text-xs mt-1.5" style={{ color:'#f87171' }}>{blockedWarning}</p>
        )}
      </Field>
      <Field label={tr.selectTime}>
        {!formData.date ? (
          <p className="text-xs" style={{ color:C.muted }}>{isRtl?'اختر التاريخ أولاً':'Pick a date first'}</p>
        ) : loadingSlots ? (
          <div className="flex items-center gap-2 py-2" style={{ color:C.muted }}><Loader2 size={14} className="animate-spin"/><span className="text-xs">{isRtl?'جاري التحقق من الأوقات المتاحة...':'Checking available times...'}</span></div>
        ) : timeSlots.length === 0 ? (
          <p className="text-xs" style={{ color:C.muted }}>{isRtl?'لا توجد أوقات متاحة حالياً':'No time slots available right now'}</p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {timeSlots.map(slot=>{
              const tooSoon = isSlotTooSoon(formData.date, slot.slot_key);
              const isFull = tooSoon || (slotCounts[slot.slot_key]||0) >= slot.capacity;
              const isSelected = !tooSoon && formData.timeKey===slot.slot_key;
              return (
                <button key={slot.slot_key} disabled={isFull} onClick={()=>setFormData(p=>({...p,timeKey:slot.slot_key}))}
                  className="py-3.5 rounded-xl text-sm font-bold transition-all active:scale-95 disabled:active:scale-100 disabled:cursor-not-allowed"
                  style={isSelected
                    ? { background:C.gold, color:C.btnTxt, boxShadow:`0 0 20px ${C.gold}50` }
                    : isFull ? { background:'transparent', border:`1px solid ${C.border}`, color:C.dim, opacity:0.5, textDecoration:'line-through' }
                    : { background:C.input, border:`1px solid ${C.border}`, color:C.muted }}>
                  {isRtl?slot.label_ar:(slot.label_en||slot.label_ar)}
                  {isFull && <span className="block text-[10px] mt-0.5">{tooSoon ? (isRtl?'مغلق':'Closed') : (isRtl?'مكتمل':'Full')}</span>}
                </button>
              );
            })}
          </div>
        )}
      </Field>
      <Field label={tr.notes}>
        <textarea rows={3} placeholder={tr.notesPh} value={formData.notes} onChange={e=>setFormData(p=>({...p,notes:e.target.value}))}
          className={`${C.inputCls} resize-none`} style={{ background:C.input, border:`1px solid ${C.border}` }}
          onFocus={e=>e.target.style.borderColor=C.borderFocus} onBlur={e=>e.target.style.borderColor=C.border}/>
      </Field>
      <NavBtns tr={tr} onBack={prevStep} onNext={()=>setStep(4)} canNext={canGo}/>
    </FormShell>
  );
}

// ── STEP 4 · REVIEW ───────────────────────────────────────────────────
function ReviewStep({ lang, tr, formData, setStep, prevStep, loading, setLoading, user, profile, cart, carBrands, carCategories, timeSlots }) {
  const slot = timeSlots.find(s => s.slot_key === formData.timeKey);
  const isRtl = lang === 'ar';

  const submit = async () => {
    // Booking always requires an account (see DetailsStep) — guarded
    // defensively in case this is ever somehow reached without one.
    if (!user) return;
    // Phone is optional at signup (Apple Guideline 5.1.1(v)) but genuinely
    // needed once a real appointment is being booked — a driver/technician
    // has to be able to reach the customer — so it's enforced right here,
    // at the point it actually becomes relevant, instead of at signup.
    if (!profile?.phone_number?.trim()) {
      alert(isRtl ? 'نحتاج رقم جوالك أولًا حتى نتمكن من تأكيد حجزك والتواصل معك — أضفه من صفحة "حسابي" ثم عُد لإتمام الحجز' : 'We need your phone number first so we can confirm your booking and reach you — add it from "My Account" then come back to finish booking');
      return;
    }
    // Final guard against booking a past date — ScheduleStep already blocks
    // this in the UI, but re-check here too in case formData carried a stale
    // date in from somewhere the picker's own validation never touched.
    // Doesn't apply to a quote-only request, which never goes through
    // ScheduleStep and has no date to validate.
    const today = qatarTodayStr();
    if (!formData.isQuoteOnly && formData.date && isSlotTooSoon(formData.date, formData.timeKey)) {
      alert(SLOT_TOO_SOON_MSG(isRtl));
      return;
    }
    if (!formData.isQuoteOnly && formData.date && formData.date < today) {
      alert(isRtl ? 'التاريخ المختار في الماضي — من فضلك اختر تاريخ صحيح' : 'The selected date is in the past — please pick a valid date');
      return;
    }
    if (!formData.isQuoteOnly && formData.date && isFriday(formData.date)) {
      alert(isRtl ? 'يوم الجمعة إجازة — من فضلك اختر يوماً آخر' : "We're closed on Fridays — please pick another day");
      return;
    }
    // Re-check the slot capacity and blocked-date status right before booking —
    // ScheduleStep only checked this once, when the date/slot was first picked,
    // which could've been minutes ago (someone else may have taken the last
    // spot, or staff may have blocked the day since).
    if (!formData.isQuoteOnly && formData.date && formData.timeKey) {
      const { data: blocked } = await supabase.from('blocked_dates').select('id').eq('blocked_date', formData.date).maybeSingle();
      if (blocked) {
        alert(isRtl ? 'هذا اليوم لم يعد متاحًا للحجز — من فضلك اختر يوماً آخر' : 'This day is no longer available for booking — please pick another day');
        return;
      }
      const { data: counts } = await supabase.rpc('get_slot_availability', { p_date: formData.date });
      const bookedCount = Number((counts||[]).find(c => c.appointment_time === formData.timeKey)?.booked_count) || 0;
      if (slot && bookedCount >= slot.capacity) {
        alert(isRtl ? 'هذا الموعد امتلأ للتو — من فضلك اختر موعداً آخر' : 'This time slot just filled up — please pick another time');
        return;
      }
    }
    setLoading(true);
    try {
      // Store cart as JSON array in service_type
      // `details` = what the customer picked (finish/colour/size) — kept on the
      // appointment itself too, so it survives even if the auto-quote lines fail.
      const serviceType = cart.length > 0
        ? JSON.stringify(cart.map(s => ({ id: s.id, name: s.name, catName: s.catName, ...(s.extraLabel ? { details: s.extraLabel } : {}) })))
        : (formData.serviceName || '');
      let carId = formData.carId;
      // Namespaced under the owner's user id, same as the profile's own
      // add-car upload — the bucket is public, so the path is the gate.
      const plateKey = sanitizeForPath(formData.carPlateNumber) || `${Date.now()}`;
      const uploadSide = async (file, suffix) => {
        if (!file) return null;
        const ext = file.name.split('.').pop();
        const path = `${user.id}/${plateKey}${suffix}.${ext}`;
        const { error: upErr } = await supabase.storage.from('car-registration').upload(path, file, { upsert: true });
        if (upErr) throw new Error((isRtl ? 'فشل رفع صورة الاستمارة: ' : 'Failed to upload registration image: ') + upErr.message);
        const { data: { publicUrl } } = supabase.storage.from('car-registration').getPublicUrl(path);
        return publicUrl;
      };
      if (!carId) {
        const registration_image_url = await uploadSide(formData.carRegistrationFile, '');
        const registration_image_url_2 = await uploadSide(formData.carRegistrationFile2, '-back');
        const { data: carData, error: carErr } = await supabase.from('cars')
          .insert([{
            profile_id: user.id,
            car_type: formData.carBrandKey,
            car_category: formData.carCategoryKey || null,
            production_year: parseInt(formData.carModel) || null,
            plate_number: formData.carPlateNumber?.trim() || null,
            chassis_number: formData.carChassisNumber?.trim() || null,
            registration_image_url,
            registration_image_url_2,
          }]).select('id').single();
        if (carErr) throw carErr;
        carId = carData.id;
      } else if (formData.carRegistrationFile) {
        // Backfilling a registration photo onto a pre-existing car that
        // didn't have one yet (see DetailsStep's "complete this car" prompt)
        // — an older car of theirs, or one staff added without one.
        const registration_image_url = await uploadSide(formData.carRegistrationFile, '');
        const registration_image_url_2 = await uploadSide(formData.carRegistrationFile2, '-back');
        await supabase.from('cars').update({
          registration_image_url,
          ...(registration_image_url_2 ? { registration_image_url_2 } : {}),
        }).eq('id', carId);
      }
      // Goes through book_appointment, not a plain insert — the pre-check
      // above is just an early, friendly heads-up; this RPC is what actually
      // re-checks capacity and inserts atomically (under an advisory lock on
      // the exact date+slot), so two customers racing for the last spot
      // can't both slip past the check and both get booked into it.
      const { data: newAppt, error: apptErr } = await supabase.rpc('book_appointment', {
        p_car_id: carId,
        p_date: formData.isQuoteOnly ? null : formData.date,
        p_time: formData.isQuoteOnly ? null : formData.timeKey,
        p_capacity: slot?.capacity ?? 0,
        p_is_quote_request: formData.isQuoteOnly,
        p_service_type: serviceType,
        p_customer_notes: formData.notes,
        p_carried_forward_service: formData.carriedForwardService || null,
      }).single();
      if (apptErr?.message?.includes('slot_too_soon')) {
        alert(SLOT_TOO_SOON_MSG(isRtl));
        setLoading(false);
        return;
      }
      if (apptErr?.message?.includes('slot_full')) {
        alert(isRtl ? 'هذا الموعد امتلأ للتو — من فضلك اختر موعداً آخر' : 'This time slot just filled up — please pick another time');
        setLoading(false);
        return;
      }
      if (apptErr) throw apptErr;
      // A priced Car Care option (see CarCareView/addToCart) already has a
      // known, customer-facing price — pre-fill it as a real quotation line
      // so staff see it ready instead of retyping the exact same thing when
      // they open the job card. Best-effort: if this fails, staff just
      // builds the quotation from scratch like they always used to — must
      // never block or fail the booking itself, same as the notify call below.
      const pricedItems = cart.filter(x => x.price > 0);
      if (pricedItems.length > 0) {
        try {
          const { data: newOrder, error: orderErr } = await supabase.from('orders')
            .insert({ appointment_id: newAppt.id }).select('id').single();
          if (orderErr) throw orderErr;
          const { error: itemsErr } = await supabase.from('order_items').insert(
            pricedItems.map(it => {
              // Whatever the customize step picked (chosen colors, or a PPF
              // finish/color/origin combo) gets folded straight into the
              // line's own name, same spirit as every other display name
              // here being plain assembled text — staff then see everything
              // on the one line they already look at.
              const suffixAr = it.extraLabel?.ar ? ` — ${it.extraLabel.ar}` : '';
              const suffixEn = it.extraLabel?.en ? ` — ${it.extraLabel.en}` : '';
              return {
                order_id: newOrder.id,
                item_type: 'labor', // a bundled service price, not a physical part
                item_name: { ar: `${it.name}${suffixAr}`, en: `${it.name}${suffixEn}` },
                service_name: { ar: it.catName, en: it.catName },
                sell_price: it.price, quantity: 1,
                design_photo_urls: it.photoUrls || [],
              };
            })
          );
          if (itemsErr) throw itemsErr;
          const totalLabor = pricedItems.reduce((s,x)=>s+Number(x.price||0),0);
          await supabase.from('orders').update({ total_labor_price: totalLabor }).eq('id', newOrder.id);
        } catch (e) { console.error('auto-quote item creation failed:', e); }
      }
      const serviceLabel = cart.length > 0 ? cart.map(s => s.name).join(' · ') : (formData.serviceName || '');
      // Fire-and-forget — the booking itself must never hang or fail because a staff
      // notification is slow/broken. Still logged (not silently swallowed) so a
      // failure is visible in devtools instead of vanishing without a trace.
      const carLabel = [formData.carBrandKey, formData.carCategoryKey, formData.carModel].filter(Boolean).join(' · ');
      // No dedicated "quote request" staff event exists (it would need an edge
      // function redeploy) — flagging it in the customer name is enough for
      // staff to immediately tell it apart from a real scheduled booking.
      const rawName = profile?.full_name || formData.name;
      const customerName = formData.isQuoteOnly ? `🏷️ [طلب سعر بدون حجز] ${rawName}` : rawName;
      supabase.functions.invoke('clever-endpoint', {
        body: {
          event: 'new_booking',
          customerName, serviceLabel, carLabel,
          appointmentDate: formData.isQuoteOnly ? null : formData.date,
          appointmentTime: formData.isQuoteOnly ? null : formData.timeKey,
          customerNotes: formData.notes || null,
        },
      }).then(({ error: notifyErr }) => { if (notifyErr) console.error('notify-staff failed:', notifyErr); })
        .catch((notifyErr) => console.error('notify-staff failed:', notifyErr));
      setStep(5);
    } catch(err) { alert(tr.errorMsg + ': ' + err.message); }
    finally { setLoading(false); }
  };

  const carDisplay = [resolveLangName(formData.carBrandKey, carBrands, lang), resolveLangName(formData.carCategoryKey, carCategories, lang), formData.carModel].filter(Boolean).join('  ·  ');
  const cartItems  = cart.length > 0 ? cart : [];

  const metaRows = [
    { label: tr.customer, value: `${profile?.full_name || formData.name}  ·  +974 ${profile?.phone_number || formData.phone}` },
    { label: tr.car,       value: carDisplay || '—' },
    ...(formData.isQuoteOnly
      ? [{ label: isRtl?'النوع':'Type', value: isRtl?'طلب عرض سعر — بدون حجز موعد':'Quote request — no appointment' }]
      : [{ label: tr.apptLabel, value: `${formData.date}  ·  ${slot ? (isRtl?slot.label_ar:(slot.label_en||slot.label_ar)) : ''}` }]),
    ...(formData.notes ? [{ label: tr.notes, value: formData.notes }] : []),
  ];

  return (
    <FormShell title={tr.reviewTitle}>
      {/* Selected services */}
      {cartItems.length > 0 && (
        <div className="rounded-2xl overflow-hidden" style={{ background:C.card, border:`1px solid ${C.border}` }}>
          <div className="px-4 py-2.5 flex items-center gap-2" style={{ borderBottom:`1px solid ${C.cardText}22` }}>
            <span className="text-xs font-bold uppercase tracking-widest" style={{ color:C.cardMuted }}>{tr.service}</span>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background:`${C.cardText}22`, color:C.cardText }}>{cartItems.length}</span>
          </div>
          {cartItems.map((s, i) => (
            <div key={s.id} className="flex items-center gap-3 px-4 py-2.5"
              style={{ borderBottom: i < cartItems.length-1 ? `1px solid ${C.cardText}14` : 'none' }}>
              <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background:C.cardText }}/>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold" style={{ color:C.cardText }}>{s.name}</p>
                <p className="text-[10px]" style={{ color:C.cardMuted }}>{s.catName}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Meta rows */}
      <div className="rounded-2xl overflow-hidden" style={{ background:C.card, border:`1px solid ${C.border}` }}>
        {metaRows.map((row,i)=>(
          <div key={i} className="flex items-start justify-between gap-4 px-5 py-4"
            style={{ borderBottom:i<metaRows.length-1?`1px solid ${C.cardText}14`:'none' }}>
            <span className="text-sm flex-shrink-0" style={{ color:C.cardMuted }}>{row.label}</span>
            <span className="text-sm font-semibold text-end" style={{ color:C.cardText }}>{row.value}</span>
          </div>
        ))}
      </div>
      <button onClick={submit} disabled={loading}
        className="w-full py-4 rounded-xl font-black text-[15px] tracking-wide transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
        style={{ background:C.gold, color:C.btnTxt, boxShadow:`0 0 28px ${C.gold}50` }}>
        {loading
          ? <><Loader2 size={17} className="animate-spin"/>{formData.isQuoteOnly ? (isRtl?'جاري الإرسال...':'Sending...') : tr.confirming}</>
          : (formData.isQuoteOnly ? (isRtl?'إرسال طلب عرض السعر':'Send Quote Request') : tr.confirm)}
      </button>
      <button onClick={prevStep} className="w-full py-3.5 rounded-xl font-medium text-sm transition-all" style={{ border:`1px solid ${C.border}`, color:C.muted }}>{tr.edit}</button>
    </FormShell>
  );
}

// ── STEP 5 · SUCCESS ──────────────────────────────────────────────────
function SuccessStep({ tr, isRtl, name, isQuoteOnly, date, timeKey, resetAll, goOrders }) {
  // No fixed appointment slot for a quote-only request — nothing to add to
  // a calendar for that case.
  const calendarUrl = (!isQuoteOnly && date && timeKey)
    ? `https://www.sndkqa.com/api/calendar-event.ics?${new URLSearchParams({
        title: isRtl ? 'موعد سندك لصيانة السيارة' : 'SNDK Car Service Appointment',
        date, time: timeKey, durationMinutes: '60',
        location: isRtl ? 'سندك - قطر' : 'SNDK - Qatar',
      }).toString()}`
    : null;
  return (
    <div className="flex flex-col items-center justify-center min-h-[65vh] text-center p-8 space-y-6">
      <div className="w-24 h-24 rounded-full flex items-center justify-center" style={{ background:`${C.gold}15`, border:`1px solid ${C.gold}35`, boxShadow:`0 0 50px ${C.gold}20` }}>
        <CheckCircle2 size={48} color={C.gold}/>
      </div>
      <div className="space-y-2">
        <h2 className={`text-3xl font-black ${C.selectCls}`}>
          {isQuoteOnly ? (isRtl?'تم إرسال طلب عرض السعر!':'Quote request sent!') : tr.successTitle}
        </h2>
        {name&&<p className="font-bold text-lg" style={{ color:C.gold }}>{name}</p>}
        <p className="text-sm leading-relaxed max-w-xs mx-auto" style={{ color:C.muted }}>
          {isQuoteOnly ? (isRtl?'سنراجع طلبك ونرسل إليك عرض السعر قريباً.':"We'll review your request and send you a quotation soon.") : tr.successMsg}
        </p>
      </div>
      {calendarUrl && (
        <a href={calendarUrl} className="w-full max-w-xs py-3.5 rounded-xl font-black transition-all active:scale-[0.98] flex items-center justify-center gap-2"
          style={{ border:`1.5px solid ${C.gold}`, color:C.gold }}>
          <CalendarPlus size={18}/>{isRtl ? 'إضافة الموعد للتقويم' : 'Add to Calendar'}
        </a>
      )}
      <button onClick={goOrders} className="w-full max-w-xs py-4 rounded-xl font-black transition-all active:scale-[0.98]" style={{ background:C.gold, color:C.btnTxt, boxShadow:`0 0 28px ${C.gold}50` }}>
        {tr.navOrders}
      </button>
      <button onClick={resetAll} className="text-sm font-semibold" style={{ color:C.muted }}>
        {tr.backHome}
      </button>
    </div>
  );
}

// ── SHARED COMPONENTS ──────────────────────────────────────────────────
function FormShell({ title, children }) {
  return (
    <div className="p-4 md:p-8 space-y-4 max-w-lg md:mx-auto">
      <div className="mb-2">
        <h1 className={`text-2xl font-black ${C.selectCls}`}>{title}</h1>
        <div className="w-10 h-0.5 rounded-full mt-2" style={{ background:`${C.gold}70` }}/>
      </div>
      {children}
    </div>
  );
}
function Field({ label, children }) {
  return <div><label className={labelCls} style={{ color:`${C.gold}80` }}>{label}</label>{children}</div>;
}
function NavBtns({ tr, onBack, onNext, canNext }) {
  return (
    <div className="flex gap-3 pt-2">
      <button onClick={onBack} className="w-1/3 py-3.5 rounded-xl font-medium text-sm transition-all" style={{ border:`1px solid ${C.border}`, color:C.muted }}>{tr.back}</button>
      <button onClick={onNext} disabled={!canNext} className="flex-1 py-3.5 rounded-xl font-black text-sm transition-all active:scale-[0.98]"
        style={{ background:canNext?C.gold:`${C.gold}30`, color:canNext?C.bg:`${C.gold}60`, boxShadow:canNext?`0 0 18px ${C.gold}45`:'none', cursor:canNext?'pointer':'not-allowed' }}>
        {tr.next}
      </button>
    </div>
  );
}
function MobNavItem({ icon:Icon, label, active, onClick, badge }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-2xl"
      style={{ background: active ? 'rgba(255,203,116,0.20)' : 'transparent' }}>
      <div className="relative">
        <Icon size={18} color={active?C.gold:'rgba(255,255,255,0.55)'}/>
        {badge > 0 && (
          <span className="absolute -top-1.5 -end-1.5 min-w-[14px] h-[14px] px-0.5 rounded-full text-[8px] font-black flex items-center justify-center"
            style={{ background:'#ef4444', color:'#fff' }}>
            {badge > 9 ? '9+' : badge}
          </span>
        )}
      </div>
      <span className="text-[9px] font-semibold" style={{ color:active?C.gold:'rgba(255,255,255,0.55)' }}>{label}</span>
    </button>
  );
}

// ── AUTH MODAL ─────────────────────────────────────────────────────────
// Supabase Auth's English messages, shown in the customer's language (MSA in
// Arabic) — same table as sndk-customer-mobile's src/lib/authErrors.ts.
const AUTH_ERROR_RULES = [
  [/phone.*already.*(registered|exists|taken)|already been registered.*phone/i, 'رقم الجوال هذا مرتبط بحساب آخر', 'This phone number is linked to another account'],
  [/token has expired|otp.*(expired|invalid)|invalid.*(otp|token)/i, 'رمز التحقق غير صحيح أو انتهت صلاحيته', 'The verification code is incorrect or has expired'],
  [/signups not allowed for otp/i, 'لا يوجد حساب مرتبط بهذا الرقم', 'No account is linked to this number'],
  [/invalid phone|phone number.*(invalid|format)/i, 'رقم الجوال غير صحيح', 'The phone number is not valid'],
  [/sms|otp.*(provider|send)|sending.*otp/i, 'تعذّر إرسال رمز التحقق إلى جوالك حاليًا، يُرجى المحاولة مرة أخرى بعد دقيقة', "We couldn't send the verification code right now — please try again in a minute"],
  [/invalid login credentials/i, 'البريد الإلكتروني أو كلمة المرور غير صحيحة', 'Incorrect email or password'],
  [/email not confirmed/i, 'يرجى تأكيد بريدك الإلكتروني أولاً من الرسالة التي أرسلناها إليك', 'Please confirm your email first using the message we sent you'],
  [/already registered|already been registered|user already exists/i, 'هذا البريد الإلكتروني مسجّل بالفعل', 'This email is already registered'],
  [/password should be at least|password is too short/i, 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل', 'Password must be at least 6 characters'],
  [/unable to validate email|invalid email|email address .* is invalid/i, 'صيغة البريد الإلكتروني غير صحيحة', 'The email address is not valid'],
  [/for security purposes|rate limit|too many requests/i, 'يرجى الانتظار قليلاً ثم المحاولة مرة أخرى', 'Please wait a moment and try again'],
  [/error sending|sending (confirmation|recovery|magic link)? ?e?mail|smtp/i, 'تعذّر إرسال رسالة التأكيد إلى بريدك الإلكتروني حاليًا، يُرجى المحاولة مرة أخرى بعد دقيقة', "We couldn't send the confirmation email right now — please try again in a minute"],
  [/database error saving new user|database error/i, 'تعذّر إنشاء الحساب حاليًا، يُرجى المحاولة مرة أخرى بعد قليل', "We couldn't create the account right now — please try again shortly"],
  [/network request failed|failed to fetch|network/i, 'تعذّر الاتصال بالإنترنت، يرجى التحقق من الاتصال', 'No internet connection, please check and try again'],
];
function authErrorText(message, isRtl, fallback) {
  const msg = (message || '').trim();
  if (!msg || msg === '{}') return fallback;
  for (const [re, ar, en] of AUTH_ERROR_RULES) if (re.test(msg)) return isRtl ? ar : en;
  return isRtl && /[A-Za-z]/.test(msg) && !/[\u0600-\u06FF]/.test(msg) ? fallback : msg;
}

// Catches common email-domain typos at signup (gamil.com, gmail.con,
// hotmaio.con, outlook.comj …) — those accounts can never receive the
// confirmation email. Returns the corrected address, or null.
const EMAIL_KNOWN_DOMAINS = ['gmail.com','hotmail.com','outlook.com','yahoo.com','icloud.com','live.com','me.com','msn.com'];
const EMAIL_LEGIT_DOMAINS = new Set([...EMAIL_KNOWN_DOMAINS, 'mail.com','email.com','ymail.com','gmx.com','aol.com','qq.com','mac.com','outlook.sa','hotmail.co.uk','yahoo.co.uk','live.co.uk','hotmail.fr','yahoo.fr','proton.me','protonmail.com']);
function editDistance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
  return d[a.length][b.length];
}
function emailTypoSuggestion(email) {
  const m = String(email || '').trim().toLowerCase().match(/^([^@\s]+)@([^@\s]+)$/);
  if (!m) return null;
  const [, local, domain] = m;
  if (EMAIL_LEGIT_DOMAINS.has(domain)) return null;
  let best = null, bestD = 3;
  for (const k of EMAIL_KNOWN_DOMAINS) { const dd = editDistance(domain, k); if (dd < bestD) { best = k; bestD = dd; } }
  return best ? `${local}@${best}` : null;
}

// ── Phone (SMS code) sign-in / sign-up, next to email. Supabase sends the
// code through Twilio Verify. phone_login_status() decides the path:
//   linked     → this number is already confirmed on an account: send a code
//   new        → nobody has it: ask for the name, then send a code (creates the account)
//   email_only → an email account lists this number but never confirmed it:
//                sign in by email once and confirm it from the account page,
//                so the same account is used (never a duplicate).
// Phone sign-in is switched off until Twilio's compliance profile is approved
// (unapproved accounts can only text verified caller IDs). Flip to true to bring it back.
const PHONE_LOGIN_ENABLED = false;

function PhoneOtpAuth({ isRtl, tr, onSuccess, onUseEmail, initialReferralCode }) {
  const [step, setStep] = useState('phone'); // 'phone' | 'name' | 'code'
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [referral, setReferral] = useState(initialReferralCode || '');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailOnly, setEmailOnly] = useState(false);
  const [wait, setWait] = useState(0);
  const [isNew, setIsNew] = useState(false);
  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(w => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);
  const inp = { background:C.input, border:`1px solid ${C.border}`, color:C.text };
  const e164 = `+974${phone}`;

  const sendCode = async (asNew) => {
    const { error: err } = await supabase.auth.signInWithOtp({
      phone: e164,
      options: asNew
        ? { shouldCreateUser: true, data: { full_name: fullName.trim(), phone_number: phone, language_preference: isRtl ? 'ar' : 'en', referral_code_used: referral.trim().toUpperCase() || null } }
        : { shouldCreateUser: false },
    });
    if (err) throw err;
    setCode(''); setStep('code'); setWait(60);
  };

  const submitPhone = async e => {
    e.preventDefault(); setError(''); setEmailOnly(false);
    if (phone.length !== 8) { setError(tr.phoneError); return; }
    setLoading(true);
    try {
      const { data: status, error: sErr } = await supabase.rpc('phone_login_status', { p_phone: phone });
      if (sErr) throw sErr;
      if (status === 'invalid') { setError(tr.phoneError); return; }
      if (status === 'email_only') { setEmailOnly(true); return; }
      if (status === 'new') { setIsNew(true); setStep('name'); return; }
      setIsNew(false);
      await sendCode(false);
    } catch (err) { setError(authErrorText(err?.message, isRtl, tr.authError)); }
    finally { setLoading(false); }
  };

  const submitName = async e => {
    e.preventDefault(); setError('');
    if (!fullName.trim()) return;
    setLoading(true);
    try { await sendCode(true); }
    catch (err) { setError(authErrorText(err?.message, isRtl, tr.authError)); }
    finally { setLoading(false); }
  };

  const submitCode = async e => {
    e.preventDefault(); setError('');
    if (code.length < 4) return;
    setLoading(true);
    try {
      const { error: vErr } = await supabase.auth.verifyOtp({ phone: e164, token: code, type: 'sms' });
      if (vErr) throw vErr;
      onSuccess();
    } catch (err) { setError(authErrorText(err?.message, isRtl, tr.authError)); }
    finally { setLoading(false); }
  };

  const resend = async () => {
    if (wait > 0 || loading) return;
    setError(''); setLoading(true);
    try { await sendCode(isNew); }
    catch (err) { setError(authErrorText(err?.message, isRtl, tr.authError)); }
    finally { setLoading(false); }
  };

  const focus = e => e.target.style.borderColor = '#722F37';
  const blur = e => e.target.style.borderColor = C.border;
  const submitBtn = (label) => (
    <button type="submit" disabled={loading}
      className="w-full py-3.5 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all"
      style={{ background:'#722F37', color:'#ffffff', opacity:loading?0.7:1 }}>
      {loading ? <Loader2 size={16} className="animate-spin"/> : null}{label}
    </button>
  );
  const errorBox = error && (
    <div className="text-center py-1 rounded-lg" style={{ background:'rgba(248,113,113,0.1)' }}>
      <p className="text-sm px-2" style={{ color:'#f87171' }}>{error}</p>
    </div>
  );

  if (step === 'code') return (
    <form onSubmit={submitCode} className="space-y-3">
      <p className="text-sm text-center" style={{ color:C.muted }}>
        {isRtl ? 'أرسلنا رمز التحقق برسالة نصية إلى' : 'We sent a verification code by SMS to'}{' '}
        <span className="font-bold" dir="ltr" style={{ color:C.text }}>+974 {phone}</span>
      </p>
      <div>
        <label className={labelCls} style={{ color:'rgba(114,47,55,0.75)' }}>{isRtl ? 'رمز التحقق' : 'Verification code'}</label>
        <input type="text" inputMode="numeric" autoComplete="one-time-code" autoFocus required value={code}
          onChange={e=>setCode(e.target.value.replace(/\D/g,'').slice(0,8))} placeholder="••••••"
          className={`${C.inputCls} text-center tracking-[0.4em] font-mono`} style={inp} dir="ltr" onFocus={focus} onBlur={blur}/>
      </div>
      {errorBox}
      {submitBtn(isRtl ? 'تأكيد' : 'Confirm')}
      <div className="flex items-center justify-between text-sm">
        <button type="button" onClick={()=>{ setStep('phone'); setError(''); setCode(''); }} className="font-bold underline" style={{ color:C.muted }}>
          {isRtl ? 'تغيير الرقم' : 'Change number'}
        </button>
        <button type="button" onClick={resend} disabled={wait > 0 || loading} className="font-bold underline disabled:opacity-50 disabled:no-underline" style={{ color:'#722F37' }}>
          {wait > 0 ? (isRtl ? `إعادة الإرسال بعد ${wait} ثانية` : `Resend in ${wait}s`) : (isRtl ? 'إعادة إرسال الرمز' : 'Resend code')}
        </button>
      </div>
    </form>
  );

  if (step === 'name') return (
    <form onSubmit={submitName} className="space-y-3">
      <p className="text-sm text-center" style={{ color:C.muted }}>
        {isRtl ? 'لا يوجد حساب بهذا الرقم بعد. أدخل اسمك لإنشاء حساب جديد.' : 'No account uses this number yet. Enter your name to create one.'}
      </p>
      <div>
        <label className={labelCls} style={{ color:'rgba(114,47,55,0.75)' }}>{tr.fullName}</label>
        <input type="text" required autoFocus value={fullName} onChange={e=>setFullName(e.target.value)} placeholder={tr.fullNamePh}
          className={C.inputCls} style={inp} onFocus={focus} onBlur={blur}/>
      </div>
      <div>
        <label className={labelCls} style={{ color:'rgba(114,47,55,0.75)' }}>{isRtl?'كود الدعوة':'Referral Code'} ({isRtl?'اختياري':'optional'})</label>
        <input type="text" value={referral} onChange={e=>setReferral(e.target.value.toUpperCase())} className={C.inputCls} style={inp} dir="ltr" onFocus={focus} onBlur={blur}/>
      </div>
      {errorBox}
      {submitBtn(isRtl ? 'إرسال رمز التحقق' : 'Send verification code')}
      <div className="text-center">
        <button type="button" onClick={()=>{ setStep('phone'); setError(''); }} className="text-sm font-bold underline" style={{ color:C.muted }}>
          {isRtl ? 'تغيير الرقم' : 'Change number'}
        </button>
      </div>
    </form>
  );

  return (
    <form onSubmit={submitPhone} className="space-y-3">
      <div>
        <label className={labelCls} style={{ color:'rgba(114,47,55,0.75)' }}>{tr.phone}</label>
        <div className="flex gap-2">
          <div className="flex items-center px-3 rounded-xl text-sm font-mono whitespace-nowrap" style={{ background:C.input, border:`1px solid ${C.border}`, color:C.muted }}>+974</div>
          <input type="tel" required value={phone} onChange={e=>{ setPhone(e.target.value.replace(/\D/g,'').slice(0,8)); setEmailOnly(false); }}
            placeholder="XXXXXXXX" className={`${C.inputCls} flex-1`} style={inp} dir="ltr" onFocus={focus} onBlur={blur}/>
        </div>
        <p className="text-xs mt-1.5" style={{ color:C.muted }}>
          {isRtl ? 'سنرسل إليك رمز تحقق برسالة نصية، دون الحاجة إلى كلمة مرور.' : "We'll text you a verification code — no password needed."}
        </p>
      </div>
      {emailOnly && (
        <div className="rounded-xl px-3 py-3 space-y-2 text-center" style={{ background:'rgba(114,47,55,0.08)', border:'1px solid rgba(114,47,55,0.25)' }}>
          <p className="text-sm font-semibold" style={{ color:'#722F37' }}>
            {isRtl
              ? 'هذا الرقم مسجَّل في حساب يستخدم البريد الإلكتروني. يُرجى تسجيل الدخول بالبريد الإلكتروني مرة واحدة، ثم تأكيد رقم جوالك من صفحة «حسابي»، وبعدها يمكنك الدخول برقم الجوال إلى الحساب نفسه.'
              : 'This number belongs to an account that uses email. Please sign in with your email once, then confirm your phone number from "My Account" — after that you can sign in with your phone to the same account.'}
          </p>
          <button type="button" onClick={onUseEmail} className="text-sm font-black underline" style={{ color:'#722F37' }}>
            {isRtl ? 'تسجيل الدخول بالبريد الإلكتروني' : 'Sign in with email'}
          </button>
        </div>
      )}
      {errorBox}
      {submitBtn(isRtl ? 'متابعة' : 'Continue')}
    </form>
  );
}

// ── "Confirm your phone to sign in with it" on the account page. Adds the
// number to the signed-in account (Supabase phone_change + SMS code), so a
// later phone sign-in opens this same account.
function PhoneConfirmBox({ profile, user, isRtl }) {
  const [step, setStep] = useState('idle'); // idle | code | done
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [wait, setWait] = useState(0);
  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(w => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);
  const p = profile?.phone_number;
  if (!p || !/^\d{8}$/.test(p)) return null;
  if (step !== 'done' && user?.phone === `974${p}`) return null;
  const e164 = `+974${p}`;
  const fallback = isRtl ? 'حدث خطأ، يُرجى المحاولة مرة أخرى' : 'Something went wrong — please try again';

  const send = async () => {
    if (loading || wait > 0) return;
    setError(''); setLoading(true);
    try {
      const { data: taken } = await supabase.rpc('phone_login_status', { p_phone: p });
      if (taken === 'linked') throw new Error(isRtl ? 'رقم الجوال هذا مرتبط بحساب آخر، يُرجى التواصل مع خدمة العملاء' : 'This number is linked to another account — please contact customer service');
      const { error: uErr } = await supabase.auth.updateUser({ phone: e164 });
      if (uErr) throw uErr;
      setCode(''); setStep('code'); setWait(60);
    } catch (err) { setError(authErrorText(err?.message, isRtl, fallback)); }
    finally { setLoading(false); }
  };
  const verify = async e => {
    e.preventDefault(); setError('');
    if (code.length < 4) return;
    setLoading(true);
    try {
      const { error: vErr } = await supabase.auth.verifyOtp({ phone: e164, token: code, type: 'phone_change' });
      if (vErr) throw vErr;
      setStep('done');
    } catch (err) { setError(authErrorText(err?.message, isRtl, fallback)); }
    finally { setLoading(false); }
  };

  const box = { background:`${C.gold}10`, border:`1px solid ${C.gold}40` };
  if (step === 'done') return (
    <div className="rounded-xl px-3 py-2.5 mt-2 text-sm font-semibold flex items-center gap-2" style={{ ...box, color:C.gold }}>
      <CheckCircle2 size={16}/>{isRtl ? 'تم تأكيد رقم جوالك، ويمكنك الآن تسجيل الدخول به.' : 'Your phone number is confirmed — you can now sign in with it.'}
    </div>
  );
  return (
    <div className="rounded-xl px-3 py-3 mt-2 space-y-2" style={box}>
      <p className="text-sm font-semibold" style={{ color:C.text }}>
        {isRtl ? 'أكِّد رقم جوالك لتتمكّن من تسجيل الدخول به دون كلمة مرور.' : 'Confirm your phone number to sign in with it — no password needed.'}
      </p>
      {step === 'code' ? (
        <form onSubmit={verify} className="space-y-2">
          <p className="text-xs" style={{ color:C.muted }}>
            {isRtl ? 'أرسلنا رمز التحقق إلى' : 'We sent a code to'} <span dir="ltr" className="font-bold">+974 {p}</span>
          </p>
          <div className="flex gap-2">
            <input type="text" inputMode="numeric" autoComplete="one-time-code" autoFocus value={code}
              onChange={e=>setCode(e.target.value.replace(/\D/g,'').slice(0,8))} placeholder="••••••" dir="ltr"
              className={`flex-1 px-3 py-2.5 rounded-xl text-sm text-center tracking-[0.3em] font-mono ${C.selectCls} outline-none`}
              style={{ background:C.input, border:`1px solid ${C.border}` }}/>
            <button type="submit" disabled={loading || code.length < 4}
              className="px-4 rounded-xl text-sm font-black flex items-center gap-1.5 disabled:opacity-40" style={{ background:C.gold, color:C.btnTxt }}>
              {loading && <Loader2 size={14} className="animate-spin"/>}{isRtl ? 'تأكيد' : 'Confirm'}
            </button>
          </div>
          <button type="button" onClick={send} disabled={wait > 0 || loading} className="text-xs font-bold underline disabled:opacity-50 disabled:no-underline" style={{ color:C.gold }}>
            {wait > 0 ? (isRtl ? `إعادة الإرسال بعد ${wait} ثانية` : `Resend in ${wait}s`) : (isRtl ? 'إعادة إرسال الرمز' : 'Resend code')}
          </button>
        </form>
      ) : (
        <button type="button" onClick={send} disabled={loading}
          className="px-4 py-2 rounded-xl text-sm font-black flex items-center gap-1.5 disabled:opacity-50" style={{ background:C.gold, color:C.btnTxt }}>
          {loading && <Loader2 size={14} className="animate-spin"/>}{isRtl ? 'إرسال رمز التحقق' : 'Send verification code'}
        </button>
      )}
      {error && <p className="text-xs font-semibold" style={{ color:'#f87171' }}>{error}</p>}
    </div>
  );
}

function AuthModal({ mode, setMode, tr, isRtl, reason, onSuccess, initialReferralCode }) {
  const [email, setEmail]         = useState(() => localStorage.getItem('sndk_saved_email') || '');
  // "Remember me" only remembers the email (a low-risk convenience) — the
  // password never gets persisted in plaintext client-side; Supabase's own
  // session/refresh-token storage is what actually keeps the customer
  // signed in across visits, this is purely for pre-filling the form again
  // after a sign-out.
  const [password, setPassword]   = useState('');
  const [rememberMe, setRememberMe] = useState(() => !!localStorage.getItem('sndk_saved_email'));
  const [fullName, setFullName]   = useState('');
  const [phone, setPhone]         = useState('');
  const [referralCodeInput, setReferralCodeInput] = useState(initialReferralCode || '');
  const [referralBonusPct, setReferralBonusPct] = useState(10);
  useEffect(() => {
    supabase.from('referral_settings').select('bonus_percentage').eq('id', true).maybeSingle()
      .then(({ data }) => { if (data) setReferralBonusPct(Number(data.bonus_percentage)); });
  }, []);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');
  const [done, setDone]           = useState(false);
  const [isForgot, setIsForgot]   = useState(false);
  const [forgotBy, setForgotBy]   = useState('email'); // 'email' | 'phone'
  const [forgotPhone, setForgotPhone] = useState('');
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [foundEmail, setFoundEmail] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [emailExists, setEmailExists] = useState(false);
  const [method, setMethod] = useState('email'); // 'email' | 'phone'
  const isSignUp = mode === 'signup';
  const emailSuggestion = isSignUp ? emailTypoSuggestion(email) : null;
  // Resend the confirmation email (signup done screen, or a sign-in that
  // failed with "email not confirmed"). 60 s cooldown — Supabase rate-limits.
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [resendState, setResendState] = useState(''); // '' | 'sending' | 'sent' | 'error'
  const [resendWait, setResendWait] = useState(0);
  useEffect(() => {
    if (resendWait <= 0) return;
    const t = setTimeout(() => setResendWait(w => w - 1), 1000);
    return () => clearTimeout(t);
  }, [resendWait]);
  const resendConfirmation = async () => {
    if (!email.trim() || resendWait > 0 || resendState === 'sending') return;
    setResendState('sending');
    const { error: rErr } = await supabase.auth.resend({ type: 'signup', email: email.trim() });
    setResendState(rErr && rErr.status !== 429 ? 'error' : 'sent');
    setResendWait(60);
  };
  const resendBlock = (
    <div className="space-y-1.5 text-center">
      <button type="button" onClick={resendConfirmation} disabled={resendWait > 0 || resendState === 'sending'}
        className="text-sm font-bold underline disabled:opacity-50 disabled:no-underline" style={{ color:'#722F37' }}>
        {resendState === 'sending' ? (isRtl ? 'جارٍ الإرسال…' : 'Sending…')
          : resendWait > 0 ? (isRtl ? `إعادة الإرسال بعد ${resendWait} ثانية` : `Resend in ${resendWait}s`)
          : (isRtl ? 'لم تصلك الرسالة؟ إعادة إرسال رسالة التفعيل' : "Didn't get it? Resend the confirmation email")}
      </button>
      {resendState === 'sent' && <p className="text-xs" style={{ color:C.muted }}>{isRtl ? 'تمت إعادة الإرسال. يُرجى تفقّد صندوق الوارد ومجلد البريد غير المرغوب فيه (Junk).' : 'Sent again. Please check your inbox and Junk folder.'}</p>}
      {resendState === 'error' && <p className="text-xs" style={{ color:'#f87171' }}>{isRtl ? 'تعذّرت إعادة الإرسال، يُرجى المحاولة لاحقًا أو التواصل مع خدمة العملاء.' : "Couldn't resend — please try later or contact customer service."}</p>}
    </div>
  );

  const inp = { background:C.input, border:`1px solid ${C.border}`, color:C.text };

  const goBack = () => { setIsForgot(false); setDone(false); setError(''); setEmailExists(false); setPhoneVerified(false); setFoundEmail(''); setForgotPhone(''); setEmail(''); };

  // ── forgot password submit ──
  const handleForgot = async e => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      let target = email;
      if (forgotBy === 'phone') {
        if (!phoneVerified) {
          // step 1: look up phone in profiles
          const { data, error:lookupErr } = await supabase
            .from('profiles').select('id').eq('phone_number', forgotPhone).maybeSingle();
          if (lookupErr) throw lookupErr;
          if (!data) throw new Error(tr.forgotPhoneNotFound);
          // get email from auth via magic — we ask user to confirm their email next
          setPhoneVerified(true); setLoading(false); return;
        }
        target = email; // email entered after phone verified
      }
      const { error:resetErr } = await supabase.auth.resetPasswordForEmail(target, {
        redirectTo: window.location.origin + window.location.pathname,
      });
      if (resetErr) throw resetErr;
      setDone(true);
    } catch(err) { setError(authErrorText(err?.message, isRtl, tr.authError)); }
    finally { setLoading(false); }
  };

  // ── sign in / sign up submit ──
  const handleSubmit = async e => {
    e.preventDefault(); setError(''); setEmailExists(false); setNeedsConfirm(false);
    if (isSignUp && emailSuggestion && !window.confirm(isRtl
      ? `يبدو أن البريد الإلكتروني مكتوب بشكل غير صحيح.\nهل تقصد ${emailSuggestion}؟\n\nاضغط "إلغاء" لتصحيحه، أو "موافق" للمتابعة بـ ${email.trim()}`
      : `This email looks mistyped.\nDid you mean ${emailSuggestion}?\n\nPress Cancel to fix it, or OK to continue with ${email.trim()}`)) return;
    setLoading(true);
    try {
      if (isSignUp) {
        // Phone is optional at signup (Apple Guideline 5.1.1(v) — data must
        // be optional unless directly relevant); only check for a
        // duplicate when one was actually entered.
        if (phone.trim()) {
          const { data: phoneTaken, error:phoneCheckErr } = await supabase.rpc('phone_number_exists', { check_phone: phone, check_email: email });
          if (!phoneCheckErr && phoneTaken) throw new Error(tr.phoneAlreadyUsed);
        }

        const { data: signUpData, error:signUpErr } = await supabase.auth.signUp({
          email, password,
          // null, not '' — phone_number is unique across profiles, and an
          // empty string would collide with the next phone-less signup.
          options: { data: { full_name:fullName, phone_number: phone.trim() || null, language_preference:isRtl?'ar':'en', referral_code_used: referralCodeInput.trim().toUpperCase() || null } },
        });
        if (signUpErr) {
          // Resending too soon for an existing, unconfirmed signup — the earlier
          // email is still on its way, so treat this like a normal success.
          if (signUpErr.status === 429) { setDone(true); return; }
          throw signUpErr;
        }
        // Supabase deliberately doesn't error when the email is already
        // registered (that would let an attacker enumerate accounts) — the
        // documented signal instead is an empty `identities` array, meaning
        // no new account was actually created.
        if (signUpData?.user && signUpData.user.identities?.length === 0) {
          setEmailExists(true);
          throw new Error(tr.emailAlreadyUsed);
        }
        // The profile row itself is created server-side by a DB trigger from
        // the signup metadata above (it runs with elevated privileges, unlike
        // this client, which has no session yet to write to `profiles` under
        // RLS pre-confirmation) — so there's nothing left to do here.
        setDone(true);
      } else {
        const { error:signInErr } = await supabase.auth.signInWithPassword({ email, password });
        if (signInErr) {
          if (/email not confirmed/i.test(signInErr.message || '')) setNeedsConfirm(true);
          throw signInErr;
        }
        if (rememberMe) {
          localStorage.setItem('sndk_saved_email', email);
        } else {
          localStorage.removeItem('sndk_saved_email');
        }
        // Clean up a password that may have been saved before this was fixed.
        localStorage.removeItem('sndk_saved_pw');
        onSuccess();
      }
    } catch(err) {
      setError(authErrorText(err?.message, isRtl, tr.authError));
    }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" dir={isRtl?'rtl':'ltr'} style={{ background:'rgba(0,0,0,0.75)', backdropFilter:'blur(8px)' }}>
      <div className="w-full max-w-md rounded-2xl p-6 space-y-5 shadow-2xl" style={{ background:C.panel, border:`1px solid ${C.border}` }}>

        {/* Header */}
        <div className="mx-auto -mb-2">
          <AnimatedLogo className="mx-auto w-full" style={{ height:'auto' }}/>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <h2 className={`text-xl font-black ${C.selectCls}`}>
              {isForgot ? tr.forgotTitle : isSignUp ? tr.signUp : tr.signIn}
            </h2>
            {!isForgot && reason==='book' && <p className="text-xs mt-1" style={{ color:'rgba(114,47,55,0.75)' }}>{tr.bookRequiresLoginSub}</p>}
            <div className="w-8 h-0.5 rounded-full mt-1.5" style={{ background:'#722F37' }}/>
          </div>
          <button onClick={()=>setMode(null)} style={{ color:C.muted }}><X size={20}/></button>
        </div>

        {/* ── Forgot Password Screen ── */}
        {isForgot ? (
          done ? (
            <div className="py-6 text-center space-y-3">
              <CheckCircle2 size={48} color="#722F37" className="mx-auto"/>
              <p className={`font-bold ${C.selectCls}`}>{tr.forgotSent}</p>
              <p className="text-sm" style={{ color:C.muted }}>{tr.forgotSentSub}</p>
              <button onClick={goBack} className="w-full py-3 rounded-xl font-black text-sm mt-2" style={{ background:'#722F37', color:'#ffffff' }}>{tr.forgotBack}</button>
            </div>
          ) : (
            <form onSubmit={handleForgot} className="space-y-4">
              {/* Email / Phone tabs */}
              <div className="grid grid-cols-2 rounded-xl overflow-hidden" style={{ border:'1px solid rgba(114,47,55,0.30)' }}>
                {[['email', tr.forgotByEmail], ['phone', tr.forgotByPhone]].map(([k, label]) => (
                  <button key={k} type="button" onClick={() => { setForgotBy(k); setError(''); setPhoneVerified(false); setFoundEmail(''); setEmail(''); }}
                    className="py-2.5 text-sm font-bold transition-all"
                    style={forgotBy===k ? { background:'#722F37', color:'#ffffff' } : { background:'#FFCB74', color:'#111111' }}>
                    {label}
                  </button>
                ))}
              </div>

              {forgotBy === 'email' ? (
                <div>
                  <label className={labelCls} style={{ color:'rgba(114,47,55,0.75)' }}>{tr.email}</label>
                  <input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder={tr.emailPh}
                    className={C.inputCls} style={inp}
                    onFocus={e=>e.target.style.borderColor='#722F37'} onBlur={e=>e.target.style.borderColor=C.border}/>
                </div>
              ) : (
                <>
                  {!phoneVerified ? (
                    <div>
                      <label className={labelCls} style={{ color:'rgba(114,47,55,0.75)' }}>{tr.phone}</label>
                      <div className="flex gap-2">
                        <div className="flex items-center px-3 rounded-xl text-sm font-mono whitespace-nowrap" style={{ background:C.input, border:`1px solid ${C.border}`, color:C.muted }}>+974</div>
                        <input type="tel" required value={forgotPhone}
                          onChange={e=>{const v=e.target.value.replace(/\D/g,'');if(v.length<=8)setForgotPhone(v);}}
                          placeholder="XXXXXXXX" className={`${C.inputCls} flex-1`} style={inp}
                          onFocus={e=>e.target.style.borderColor='#722F37'} onBlur={e=>e.target.style.borderColor=C.border}/>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs font-semibold mb-2 rounded-xl px-3 py-2" style={{ color:'#722F37', background:'rgba(114,47,55,0.08)' }}>✓ {tr.forgotPhoneCheck}</p>
                      <label className={labelCls} style={{ color:'rgba(114,47,55,0.75)' }}>{tr.email}</label>
                      <input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder={tr.emailPh}
                        className={C.inputCls} style={inp}
                        onFocus={e=>e.target.style.borderColor='#722F37'} onBlur={e=>e.target.style.borderColor=C.border}/>
                    </div>
                  )}
                </>
              )}

              {error && (
                <div className="text-center py-1 rounded-lg space-y-1.5" style={{ background:'rgba(248,113,113,0.1)' }}>
                  <p className="text-sm px-2" style={{ color:'#f87171' }}>{error}</p>
                  {emailExists && (
                    <button type="button" onClick={()=>{ setIsForgot(true); setError(''); setEmailExists(false); }}
                      className="text-xs font-black underline" style={{ color:'#722F37' }}>
                      {tr.resetPasswordCta}
                    </button>
                  )}
                </div>
              )}

              <button type="submit" disabled={loading}
                className="w-full py-3.5 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all"
                style={{ background:'#722F37', color:'#ffffff', opacity:loading?0.7:1 }}>
                {loading ? <Loader2 size={16} className="animate-spin"/> : null}
                {forgotBy==='phone' && !phoneVerified ? (isRtl?'تحقق من الرقم':'Verify Number') : tr.forgotSend}
              </button>

              <div className="text-center">
                <button type="button" onClick={goBack} className="text-sm font-bold underline" style={{ color:C.muted }}>{tr.forgotBack}</button>
              </div>
            </form>
          )

        ) : done ? (
          /* ── Sign Up Done ── */
          <div className="py-6 text-center space-y-3">
            <CheckCircle2 size={48} color="#722F37" className="mx-auto"/>
            <p className={`${C.selectCls} font-semibold`}>{tr.confirmEmailMsg}</p>
            {resendBlock}
            <button onClick={()=>setMode(null)} className="w-full py-3 rounded-xl font-black text-sm mt-2" style={{ background:'#722F37', color:'#ffffff' }}>OK</button>
          </div>

        ) : (
          /* ── Sign In / Sign Up Form ── */
          <div className="space-y-4">
          {PHONE_LOGIN_ENABLED && <div className="grid grid-cols-2 rounded-xl overflow-hidden" style={{ border:'1px solid rgba(114,47,55,0.30)' }}>
            {[['email', isRtl ? 'البريد الإلكتروني' : 'Email'], ['phone', isRtl ? 'رقم الجوال' : 'Phone number']].map(([k, label]) => (
              <button key={k} type="button" onClick={() => { setMethod(k); setError(''); }}
                className="py-2.5 text-sm font-bold transition-all"
                style={method===k ? { background:'#722F37', color:'#ffffff' } : { background:'#FFCB74', color:'#111111' }}>
                {label}
              </button>
            ))}
          </div>}
          {PHONE_LOGIN_ENABLED && method === 'phone' ? (
            <PhoneOtpAuth isRtl={isRtl} tr={tr} onSuccess={onSuccess} initialReferralCode={initialReferralCode}
              onUseEmail={() => { setMethod('email'); setMode('signin'); setError(''); }}/>
          ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            {isSignUp && (
              <>
                <div>
                  <label className={labelCls} style={{ color:'rgba(114,47,55,0.75)' }}>{tr.fullName}</label>
                  <input type="text" required value={fullName} onChange={e=>setFullName(e.target.value)} placeholder={tr.fullNamePh} className={C.inputCls} style={inp}
                    onFocus={e=>e.target.style.borderColor='#722F37'} onBlur={e=>e.target.style.borderColor=C.border}/>
                </div>
                <div>
                  <label className={labelCls} style={{ color:'rgba(114,47,55,0.75)' }}>{tr.phone} ({isRtl?'اختياري':'optional'})</label>
                  <div className="flex gap-2">
                    <div className="flex items-center px-3 rounded-xl text-sm font-mono whitespace-nowrap" style={{ background:C.input, border:`1px solid ${C.border}`, color:C.muted }}>+974</div>
                    <input type="tel" value={phone} onChange={e=>{const v=e.target.value.replace(/\D/g,'');if(v.length<=8)setPhone(v);}} placeholder={tr.phoneHint}
                      className={`${C.inputCls} flex-1`} style={inp}
                      onFocus={e=>e.target.style.borderColor='#722F37'} onBlur={e=>e.target.style.borderColor=C.border}/>
                  </div>
                </div>
                <div>
                  <label className={labelCls} style={{ color:'rgba(114,47,55,0.75)' }}>{isRtl?'كود الدعوة':'Referral Code'} ({isRtl?'اختياري':'optional'})</label>
                  <input type="text" value={referralCodeInput} onChange={e=>setReferralCodeInput(e.target.value.toUpperCase())} placeholder={isRtl?'لو حد دعاك لسندك':'If a friend invited you to SNDK'}
                    className={C.inputCls} style={inp} dir="ltr"
                    onFocus={e=>e.target.style.borderColor='#722F37'} onBlur={e=>e.target.style.borderColor=C.border}/>
                  {!!referralCodeInput.trim() && (
                    <p className="text-xs font-bold mt-1.5" style={{ color:'#D4AF37' }}>
                      {isRtl
                        ? `🎁 هذا الكود هدية من صديقك — استخدمه واحصل على رصيد ${referralBonusPct}% في محفظتك بعد أول خدمة`
                        : `🎁 This code is a gift from your friend — use it to get ${referralBonusPct}% wallet credit after your first service`}
                    </p>
                  )}
                </div>
              </>
            )}
            <div>
              <label className={labelCls} style={{ color:'rgba(114,47,55,0.75)' }}>{tr.email}</label>
              <input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder={tr.emailPh} className={C.inputCls} style={inp}
                onFocus={e=>e.target.style.borderColor='#722F37'} onBlur={e=>e.target.style.borderColor=C.border}/>
              {emailSuggestion && (
                <p className="text-xs font-bold mt-1.5" style={{ color:'#d97706' }}>
                  {isRtl ? 'هل تقصد ' : 'Did you mean '}
                  <button type="button" onClick={() => setEmail(emailSuggestion)} className="underline" dir="ltr">{emailSuggestion}</button>
                  {isRtl ? '؟' : '?'}
                </p>
              )}
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className={labelCls} style={{ color:'rgba(114,47,55,0.75)' }}>{tr.password}</label>
                {!isSignUp && (
                  <button type="button" onClick={() => { setIsForgot(true); setError(''); setEmailExists(false); }}
                    className="text-[11px] font-bold" style={{ color:'#722F37' }}>
                    {tr.forgotPw}
                  </button>
                )}
              </div>
              <div className="relative">
                <input type={showPw?'text':'password'} required value={password} onChange={e=>setPassword(e.target.value)} placeholder={tr.passwordPh} className={C.inputCls} style={inp}
                  onFocus={e=>e.target.style.borderColor='#722F37'} onBlur={e=>e.target.style.borderColor=C.border}/>
                <button type="button" onClick={()=>setShowPw(p=>!p)} className={`absolute top-1/2 -translate-y-1/2 ${isRtl?'left-3':'right-3'}`} style={{ color:C.muted }}>
                  {showPw?<EyeOff size={16}/>:<Eye size={16}/>}
                </button>
              </div>
            </div>
            {!isSignUp && (
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <div onClick={() => setRememberMe(v => !v)}
                  className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 transition-all"
                  style={{ background: rememberMe ? '#722F37' : 'transparent', border: `2px solid ${rememberMe ? '#722F37' : C.border}` }}>
                  {rememberMe && <svg width="11" height="8" viewBox="0 0 11 8" fill="none"><path d="M1 4L4 7L10 1" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                </div>
                <span className="text-sm" style={{ color: C.muted }}>{isRtl ? 'تذكرني' : 'Remember me'}</span>
              </label>
            )}
            {error&&<p className="text-sm text-center py-1 rounded-lg" style={{ color:'#f87171', background:'rgba(248,113,113,0.1)' }}>{error}</p>}
            {needsConfirm && !isSignUp && resendBlock}
            <button type="submit" disabled={loading}
              className="w-full py-3.5 rounded-xl font-black text-sm transition-all flex items-center justify-center gap-2"
              style={{ background:'#722F37', color:'#ffffff', opacity:loading?0.7:1 }}>
              {loading?<Loader2 size={16} className="animate-spin"/>:null}
              {isSignUp?tr.signUp:tr.signIn}
            </button>
            <div className="text-center pt-1">
              <span className="text-sm" style={{ color:C.muted }}>{isSignUp?tr.hasAccount:tr.noAccount}{' '}</span>
              <button type="button" onClick={()=>{setMode(isSignUp?'signin':'signup');setError('');}} className="text-sm font-bold underline" style={{ color:'#722F37' }}>
                {isSignUp?tr.signIn:tr.signUp}
              </button>
            </div>
          </form>
          )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── NEW PASSWORD MODAL (opened via reset link) ─────────────────────────
function NewPasswordModal({ tr, isRtl, onClose }) {
  const [pw, setPw]   = useState('');
  const [pw2, setPw2] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr]  = useState('');
  const [showPw, setShowPw] = useState(false);
  const inp = { background:C.input, border:`1px solid ${C.border}`, color:C.text };

  const handleSave = async e => {
    e.preventDefault();
    if (pw !== pw2) { setErr(tr.pwNoMatch); return; }
    setErr(''); setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setLoading(false);
    if (error) { setErr(error.message); return; }
    setDone(true);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" dir={isRtl?'rtl':'ltr'} style={{ background:'rgba(0,0,0,0.80)', backdropFilter:'blur(8px)' }}>
      <div className="w-full max-w-sm rounded-2xl p-6 space-y-5 shadow-2xl" style={{ background:C.panel, border:`1px solid ${C.border}` }}>
        <div>
          <h2 className={`text-xl font-black ${C.selectCls}`}>{tr.newPwTitle}</h2>
          <div className="w-8 h-0.5 rounded-full mt-1.5" style={{ background:'#722F37' }}/>
        </div>
        {done ? (
          <div className="py-4 text-center space-y-3">
            <CheckCircle2 size={48} color="#722F37" className="mx-auto"/>
            <p className={`font-bold ${C.selectCls}`}>{tr.newPwDone}</p>
            <button onClick={onClose} className="w-full py-3 rounded-xl font-black text-sm" style={{ background:'#722F37', color:'#ffffff' }}>OK</button>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-3">
            <div>
              <label className={labelCls} style={{ color:'rgba(114,47,55,0.75)' }}>{tr.newPwLabel}</label>
              <div className="relative">
                <input type={showPw?'text':'password'} required minLength={6} value={pw} onChange={e=>setPw(e.target.value)}
                  placeholder="••••••••" className={C.inputCls} style={inp}
                  onFocus={e=>e.target.style.borderColor='#722F37'} onBlur={e=>e.target.style.borderColor=C.border}/>
                <button type="button" onClick={()=>setShowPw(p=>!p)} className={`absolute top-1/2 -translate-y-1/2 ${isRtl?'left-3':'right-3'}`} style={{ color:C.muted }}>
                  {showPw?<EyeOff size={16}/>:<Eye size={16}/>}
                </button>
              </div>
            </div>
            <div>
              <label className={labelCls} style={{ color:'rgba(114,47,55,0.75)' }}>{tr.newPwConfirm}</label>
              <div className="relative">
                <input type={showPw?'text':'password'} required minLength={6} value={pw2} onChange={e=>setPw2(e.target.value)}
                  placeholder="••••••••" className={C.inputCls} style={inp}
                  onFocus={e=>e.target.style.borderColor='#722F37'} onBlur={e=>e.target.style.borderColor=C.border}/>
                <button type="button" onClick={()=>setShowPw(p=>!p)} className={`absolute top-1/2 -translate-y-1/2 ${isRtl?'left-3':'right-3'}`} style={{ color:C.muted }}>
                  {showPw?<EyeOff size={16}/>:<Eye size={16}/>}
                </button>
              </div>
            </div>
            {err && <p className="text-sm text-center py-1 rounded-lg" style={{ color:'#f87171', background:'rgba(248,113,113,0.1)' }}>{err}</p>}
            <button type="submit" disabled={loading}
              className="w-full py-3.5 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all"
              style={{ background:'#722F37', color:'#ffffff', opacity:loading?0.7:1 }}>
              {loading ? <Loader2 size={16} className="animate-spin"/> : null}
              {tr.newPwSave}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
