import {Heart, LifeBuoy, MessageSquare, ShoppingBag} from "lucide-react";

export const SHIPPING_FEE = 200_000;

export const PROVINCES = [
    "آذربایجان شرقی",
    "آذربایجان غربی",
    "اردبیل",
    "اصفهان",
    "البرز",
    "ایلام",
    "بوشهر",
    "تهران",
    "چهارمحال و بختیاری",
    "خراسان جنوبی",
    "خراسان رضوی",
    "خراسان شمالی",
    "خوزستان",
    "زنجان",
    "سمنان",
    "سیستان و بلوچستان",
    "فارس",
    "قزوین",
    "قم",
    "کردستان",
    "کرمان",
    "کرمانشاه",
    "کهگیلویه و بویراحمد",
    "گلستان",
    "گیلان",
    "لرستان",
    "مازندران",
    "مرکزی",
    "هرمزگان",
    "همدان",
    "یزد",
];

export const GRIND_OPTIONS = [
    "دان کامل (بدون آسیاب)",
    "آسیاب اسپرسو",
    "آسیاب درسیو / فیلتر",
    "آسیاب فرنچ‌پرس",
];

export const NO_GRIND_CATEGORIES = [
    "کپسول",
    "لوازم دم‌آوری",
];

export const PAYMENT_WINDOW_MS = 15 * 60 * 1000;

export const CATEGORIES = ["اسپرسو", "دان کامل", "آسیاب‌شده", "کپسول", "لوازم دم‌آوری"];
export const ROASTS = ["روشن", "متوسط", "تیره"];
export const PROCESSES = ["واشد", "طبیعی (خشک)", "هانی"];
export const MIN_PRICE = 150000;
export const MAX_PRICE = 350000;
export const PAGE_SIZE = 9;
export const SORT_OPTIONS = [
    {value: "popular", label: "پرفروش‌ترین"},
    {value: "newest", label: "جدیدترین"},
    {value: "cheap", label: "ارزان به گران"},
    {value: "expensive", label: "گران به ارزان"},
    {value: "rating", label: "بیشترین امتیاز"},
];
export const RATING_OPTIONS = [4, 3, 0];

export const RECENT_KEY = "recent-searches";
export const MAX_RECENT = 5;
export const MIN_SEARCH_LENGTH = 3;
export const MAX_SEARCH_LENGTH = 100;
export const PRODUCT_LIMIT = 5;
export const ARTICLE_LIMIT = 3;
export const POPULAR = [
    "اسپرسو",
    "یرگاچف اتیوپی",
    "کلد برو",
    "موکاپات",
    "کنیا",
];

export const ARTICLE_CATEGORIES = ["همه", "دم‌آوری", "تجهیزات", "مبدأ‌شناسی", "اخبار"];
export const ARTICLE_PAGE_SIZE = 6;

export const CONTACT_MESSAGES_SUBJECTS = ["order", "product", "wholesale", "other"];

export const ORDER_STATUS = {
    pending: {
        label: "در انتظار پرداخت",
        className: "bg-bg-soft text-text-soft",
    },
    processing: {
        label: "در حال پردازش",
        className: "bg-gold-soft-light text-on-gold-soft",
    },
    review_required: {
        label: "نیازمند بررسی",
        className: "bg-rust-soft text-rust",
    },
    shipped: {
        label: "ارسال‌شده",
        className: "bg-gold text-on-gold",
    },
    delivered: {
        label: "تحویل‌شده",
        className: "bg-green text-white",
    },
    cancelled: {
        label: "لغوشده",
        className: "bg-red-100 text-red-800",
    },
};

export const ORDER_PAGE_SIZE = 5;

export const ORDERS_FILTERS = [
    {key: "all", label: "همه"},
    {key: "processing", label: "در حال پردازش"},
    {key: "shipped", label: "ارسال‌شده"},
    {key: "delivered", label: "تحویل‌شده"},
    {key: "cancelled", label: "لغوشده"},
    {key: "pending", label: "در انتظار پرداخت"}
];

export const WISHLIST_PAGE_SIZE = 12;

export const REVIEWS_STATUS = {
    approved: {label: "تایید‌شده", className: "bg-green text-white"},
    pending: {label: "در انتظار تایید", className: "bg-gold-soft-light text-on-gold-soft"},
    rejected: {label: "رد‌شده", className: "bg-rust text-white"},
};

export const REVIEWS_PAGE_SIZE = 10;

export const TICKETS_DEPARTMENTS = [
    "پیگیری سفارش",
    "مشکل پرداخت",
    "سوال درباره‌ی محصول",
    "مرجوعی کالا",
    "سایر",
];

export const TICKETS_STATUS = {
    open: {
        label: "باز",
        className: "bg-gold-soft-light text-on-gold-soft",
    },
    answered: {
        label: "پاسخ داده شد",
        className: "bg-green text-white",
    },
    closed: {
        label: "بسته‌شده",
        className: "bg-bg-soft text-text-soft border border-border",
    },
};

export const TICKETS_EMPTY_FORM = {
    subject: "",
    department: TICKETS_DEPARTMENTS[0],
    message: "",
};

// admin panel

export const orderStatus = {
    pending: { label: "در انتظار پرداخت", tone: "warning" },
    processing: { label: "در حال پردازش", tone: "info" },
    review_required: { label: "نیازمند بررسی", tone: "danger" },
    shipped: { label: "ارسال‌شده", tone: "purple" },
    delivered: { label: "تحویل‌شده", tone: "success" },
    cancelled: { label: "لغوشده", tone: "danger" },
};

export const paymentStatus = {
    unpaid: { label: "پرداخت‌نشده", tone: "warning" },
    paid: { label: "پرداخت‌شده", tone: "success" },
    failed: { label: "ناموفق", tone: "danger" },
    refunded: { label: "مستردشده", tone: "purple" },
};

export const paymentAttemptStatus = {
    pending: { label: "در انتظار", tone: "warning" },
    successful: { label: "موفق", tone: "success" },
    failed: { label: "ناموفق", tone: "danger" },
    unknown: { label: "نامشخص", tone: "gray" },
};

export const paymentProviders = {
    mock: "آزمایشی",
    zarinpal: "زرین‌پال",
};

export const couponStatus = {
    active: { label: "فعال", tone: "success" },
    inactive: { label: "غیرفعال", tone: "gray" },
    expired: { label: "منقضی‌شده", tone: "danger" },
    exhausted: { label: "ظرفیت تکمیل", tone: "warning" },
};

export const reviewStatus = {
    pending: { label: "در انتظار بررسی", tone: "warning" },
    approved: { label: "تأییدشده", tone: "success" },
    rejected: { label: "ردشده", tone: "danger" },
};

export const ticketStatus = {
    open: { label: "باز", tone: "warning" },
    answered: { label: "پاسخ داده‌شده", tone: "success" },
    closed: { label: "بسته‌شده", tone: "gray" },
};

export const contactMessageSubject = {
    order: "پیگیری سفارش",
    product: "سؤال درباره محصول",
    wholesale: "همکاری و خرید عمده",
    other: "سایر",
};

export const contactMessageStatus = {
    unread: { label: "خوانده‌نشده", tone: "warning" },
    read: { label: "خوانده‌شده", tone: "success" },
};

export const userRole = {
    user: { label: "مشتری", tone: "gray" },
    admin: { label: "مدیر", tone: "success" },
};
