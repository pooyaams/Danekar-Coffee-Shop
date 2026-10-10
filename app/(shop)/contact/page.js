"use client";

import { useEffect, useState } from "react";
import { Sun, Moon, ShoppingCart, Phone, Mail, MapPin, Clock, Send, CircleCheck } from "lucide-react";
import ShopHeader from "@/components/modules/ShopHeader";

// ================= داده‌ها =================
const CONTACT_INFO = [
    { icon: Phone, title: "تماس تلفنی", value: "۰۲۱-۹۱۰۰۰۰۰۰", note: "شنبه تا چهارشنبه، ۹ تا ۱۸" },
    { icon: Mail, title: "ایمیل", value: "hello@danehkar.ir", note: "پاسخ‌گویی حداکثر تا ۲۴ ساعت" },
    { icon: MapPin, title: "آدرس", value: "تهران، خیابان ولیعصر، پلاک ۱۲۳", note: "کارگاه و فروشگاه حضوری" },
    { icon: Clock, title: "ساعات کاری", value: "شنبه تا چهارشنبه", note: "۹ صبح تا ۶ عصر" },
];

const FAQ = [
    { q: "هزینه و زمان ارسال چقدر است؟", a: "ارسال به سراسر کشور بین ۱ تا ۳ روز کاری انجام می‌شود و هزینه‌ی ثابت آن ۴۵,۰۰۰ تومان است." },
    { q: "امکان مرجوعی کالا هست؟", a: "تا ۷ روز پس از تحویل، امکان مرجوعی بدون قید و شرط برای بسته‌های باز‌نشده وجود دارد." },
    { q: "چطور می‌توانم سفارش عمده ثبت کنم؟", a: "برای سفارش‌های عمده (کافه، رستوران و شرکت‌ها) از طریق ایمیل یا شماره تماس با ما در ارتباط باشید." },
];

// ================= صفحه تماس با ما =================
export default function ContactPage() {
    // ---------- تم ----------
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        const stored = localStorage.getItem("theme");
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        const initialDark = stored ? stored === "dark" : prefersDark;
        setIsDark(initialDark);
        document.documentElement.classList.toggle("dark", initialDark);
    }, []);
    function toggleTheme() {
        const next = !isDark;
        setIsDark(next);
        document.documentElement.classList.toggle("dark", next);
        localStorage.setItem("theme", next ? "dark" : "light");
    }

    // ---------- فرم تماس ----------
    const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
    const [submitted, setSubmitted] = useState(false);

    function updateField(field, value) {
        setForm((prev) => ({ ...prev, [field]: value }));
    }

    function handleSubmit(e) {
        e.preventDefault();
        setSubmitted(true);
    }

    return (
        <div className="bg-bg text-text min-h-screen transition-colors duration-300">

            {/* ================= عنوان ================= */}
            <div className="max-w-5xl mx-auto px-5 md:px-8 pt-12 md:pt-16 text-center">
                <h1 className="text-2xl md:text-4xl font-extrabold text-text">در تماس باشید</h1>
                <p className="text-sm md:text-base text-text-soft mt-3 max-w-lg mx-auto">
                    سوالی درباره‌ی سفارش، محصولات یا همکاری دارید؟ خوشحال می‌شویم کمک کنیم.
                </p>
            </div>

            {/* ================= کارت‌های اطلاعات تماس ================= */}
            <section className="max-w-5xl mx-auto px-5 md:px-8 py-10 grid sm:grid-cols-2 md:grid-cols-4 gap-4">
                {CONTACT_INFO.map(({ icon: Icon, title, value, note }) => (
                    <div key={title} className="rounded-2xl p-5 bg-surface border border-border">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 bg-gold-soft-light">
                            <Icon size={17} className="text-on-gold-soft" />
                        </div>
                        <div className="text-xs font-bold text-text-soft">{title}</div>
                        <div className="text-sm font-bold mt-1 text-text">{value}</div>
                        <div className="text-[11px] text-text-soft mt-1">{note}</div>
                    </div>
                ))}
            </section>

            {/* ================= فرم + نقشه ================= */}
            <section className="max-w-5xl mx-auto px-5 md:px-8 py-10 grid md:grid-cols-2 gap-8">
                {/* فرم تماس */}
                <div className="rounded-3xl p-6 md:p-8 bg-surface border border-border">
                    <h2 className="font-extrabold text-lg mb-5 text-text">فرم تماس</h2>

                    {submitted ? (
                        <div className="flex flex-col items-center text-center py-10">
                            <div className="w-14 h-14 rounded-full flex items-center justify-center mb-4 bg-gold-soft-light">
                                <CircleCheck size={26} className="text-on-gold-soft" />
                            </div>
                            <h3 className="font-bold text-text">پیام شما ارسال شد</h3>
                            <p className="text-sm text-text-soft mt-2">تیم دانه‌کار در کمتر از ۲۴ ساعت پاسخ می‌دهد.</p>
                            <button
                                onClick={() => { setSubmitted(false); setForm({ name: "", email: "", subject: "", message: "" }); }}
                                className="mt-5 text-xs font-bold underline text-text"
                            >
                                ارسال پیام دیگر
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-text-soft block mb-2">نام و نام خانوادگی</label>
                                    <input
                                        required
                                        type="text"
                                        value={form.name}
                                        onChange={(e) => updateField("name", e.target.value)}
                                        placeholder="مثلاً پویا یوسفی"
                                        className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-text-soft block mb-2">ایمیل</label>
                                    <input
                                        required
                                        type="email"
                                        value={form.email}
                                        onChange={(e) => updateField("email", e.target.value)}
                                        placeholder="you@example.com"
                                        className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft text-left"
                                        dir="ltr"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-text-soft block mb-2">موضوع</label>
                                <select
                                    value={form.subject}
                                    onChange={(e) => updateField("subject", e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text"
                                >
                                    <option value="">انتخاب کنید</option>
                                    <option value="order">پیگیری سفارش</option>
                                    <option value="product">سوال درباره‌ی محصول</option>
                                    <option value="wholesale">همکاری و سفارش عمده</option>
                                    <option value="other">سایر موارد</option>
                                </select>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-text-soft block mb-2">پیام</label>
                                <textarea
                                    required
                                    rows={5}
                                    value={form.message}
                                    onChange={(e) => updateField("message", e.target.value)}
                                    placeholder="پیام‌تون رو اینجا بنویسید..."
                                    className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft"
                                />
                            </div>

                            <button type="submit" className="w-full py-3.5 rounded-full font-bold text-sm flex items-center justify-center gap-2 bg-gold text-on-gold">
                                <Send size={15} />
                                ارسال پیام
                            </button>
                        </form>
                    )}
                </div>

                {/* نقشه (جایگزین بصری) */}
                <div className="rounded-3xl overflow-hidden bg-surface border border-border flex flex-col">
                    <div className="flex-1 min-h-[240px] flex items-center justify-center bg-bg-soft">
                        <div className="text-center px-6">
                            <MapPin size={28} className="mx-auto text-text-soft" />
                            <p className="text-xs text-text-soft mt-3">نقشه‌ی مسیر (جایگزین با نقشه‌ی واقعی نظیر Neshan یا Google Maps)</p>
                        </div>
                    </div>
                    <div className="p-6 border-t border-border">
                        <div className="font-bold text-sm text-text">کارگاه و فروشگاه حضوری دانه‌کار</div>
                        <p className="text-xs text-text-soft mt-1.5">تهران، خیابان ولیعصر، بالاتر از میدان ونک، پلاک ۱۲۳</p>
                        <div className="flex items-center gap-3 mt-4">
                            <a href="#" aria-label="اینستاگرام" className="w-9 h-9 rounded-full flex items-center justify-center bg-bg-soft text-text">
                                {/*<Instagram size={16} />*/}
                            </a>
                            <a href="#" aria-label="تلگرام" className="w-9 h-9 rounded-full flex items-center justify-center bg-bg-soft text-text">
                                <Send size={16} />
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* ================= سوالات متداول ================= */}
            <section className="max-w-3xl mx-auto px-5 md:px-8 py-10 pb-20">
                <h2 className="text-xl md:text-2xl font-extrabold mb-6 text-text">سوالات پرتکرار</h2>
                <div className="space-y-3">
                    {FAQ.map((item) => (
                        <details key={item.q} className="rounded-2xl p-5 bg-surface border border-border group">
                            <summary className="font-bold text-sm text-text cursor-pointer list-none flex items-center justify-between">
                                {item.q}
                                <span className="text-text-soft group-open:rotate-45 transition">+</span>
                            </summary>
                            <p className="text-sm text-text-soft mt-3 leading-7">{item.a}</p>
                        </details>
                    ))}
                </div>
            </section>
        </div>
    );
}