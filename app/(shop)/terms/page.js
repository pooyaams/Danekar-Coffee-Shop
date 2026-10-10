"use client";

import { useEffect, useState } from "react";
import { Sun, Moon, ShoppingCart } from "lucide-react";
import ShopHeader from "@/components/modules/ShopHeader";

// ================= داده‌ها =================
const SECTIONS = [
    {
        id: "general",
        title: "۱. کلیات",
        body: [
            "استفاده از وب‌سایت دانه‌کار به منزله‌ی پذیرش کامل این قوانین و مقررات است. لطفاً پیش از ثبت سفارش، این صفحه را با دقت مطالعه کنید.",
            "دانه‌کار این حق را برای خود محفوظ می‌دارد که در هر زمان، بدون اطلاع قبلی، این قوانین را به‌روزرسانی کند. نسخه‌ی جاری همیشه در همین صفحه در دسترس است.",
        ],
    },
    {
        id: "orders",
        title: "۲. ثبت سفارش",
        body: [
            "برای ثبت سفارش، ایجاد حساب کاربری با شماره موبایل یا ایمیل الزامی است.",
            "قیمت‌های درج‌شده در سایت به تومان و شامل مالیات بر ارزش‌افزوده است. دانه‌کار حق تغییر قیمت‌ها بدون اطلاع قبلی را برای خود محفوظ می‌دارد؛ سفارش‌های ثبت‌شده تحت‌تأثیر تغییر قیمت بعدی قرار نمی‌گیرند.",
            "در صورت اتمام موجودی یک محصول پس از ثبت سفارش، مبلغ آن به‌طور کامل به کیف پول یا حساب کاربری بازگردانده می‌شود.",
        ],
    },
    {
        id: "shipping",
        title: "۳. ارسال کالا",
        body: [
            "زمان تحویل سفارش‌ها بین ۱ تا ۳ روز کاری برای اکثر شهرهای کشور است. تأخیرهای احتمالی ناشی از شرکت پستی، خارج از کنترل دانه‌کار است.",
            "هزینه‌ی ارسال به‌صورت ثابت در مرحله‌ی تسویه‌حساب نمایش داده می‌شود و پیش از پرداخت قابل مشاهده است.",
        ],
    },
    {
        id: "returns",
        title: "۴. بازگشت و مرجوعی کالا",
        body: [
            "امکان مرجوعی کالا تا ۷ روز پس از تاریخ تحویل، مشروط به باز‌نشدن بسته‌بندی و سالم بودن کالا وجود دارد.",
            "به دلیل ماهیت فسادپذیر محصولات غذایی، بسته‌های باز‌شده یا مصرف‌شده قابل مرجوعی نیستند، مگر در صورت وجود ایراد کیفی که مسئولیت آن بر عهده‌ی دانه‌کار باشد.",
            "برای ثبت درخواست مرجوعی، کافی است از طریق پنل کاربری یا تیکت پشتیبانی با ما در ارتباط باشید.",
        ],
    },
    {
        id: "account",
        title: "۵. حساب کاربری و مسئولیت‌ها",
        body: [
            "کاربر مسئول حفظ محرمانگی اطلاعات ورود (رمز عبور یا کد تایید) حساب خود است.",
            "دانه‌کار مجاز است در صورت مشاهده‌ی فعالیت مشکوک یا نقض این قوانین، دسترسی کاربر به حساب کاربری را به‌صورت موقت یا دائم محدود کند.",
        ],
    },
    {
        id: "privacy",
        title: "۶. حریم خصوصی",
        body: [
            "اطلاعات شخصی کاربران شامل نام، شماره تماس، ایمیل و آدرس، صرفاً برای پردازش سفارش و ارتباط با کاربر استفاده می‌شود و در اختیار اشخاص ثالث قرار نمی‌گیرد، مگر در مواردی که قانون الزام کند.",
            "اطلاعات پرداخت (نظیر شماره کارت بانکی) توسط درگاه پرداخت معتبر پردازش می‌شود و در سرورهای دانه‌کار ذخیره نمی‌شود.",
        ],
    },
    {
        id: "content",
        title: "۷. نظرات و محتوای کاربران",
        body: [
            "کاربران مسئول محتوایی هستند که به‌صورت نظر یا امتیاز برای محصولات و مقالات ثبت می‌کنند.",
            "دانه‌کار حق دارد نظراتی را که حاوی محتوای توهین‌آمیز، تبلیغاتی یا نامرتبط باشند، بدون اطلاع قبلی حذف کند.",
        ],
    },
];

// ================= صفحه قوانین و مقررات =================
export default function TermsPage() {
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

    return (
        <div className="bg-bg text-text min-h-screen transition-colors duration-300">

            {/* ================= عنوان ================= */}
            <div className="max-w-5xl mx-auto px-5 md:px-8 pt-10">
                <div className="text-xs text-text-soft flex items-center gap-1.5 mb-2">
                    <a href="#" className="hover:text-text">خانه</a><span>/</span><span className="text-text">قوانین و مقررات</span>
                </div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-text">قوانین و مقررات</h1>
                <p className="text-sm text-text-soft mt-1">آخرین به‌روزرسانی: ۱۴۰۴/۰۵/۱۰</p>
            </div>

            {/* ================= بدنه ================= */}
            <section className="max-w-5xl mx-auto px-5 md:px-8 py-10 grid md:grid-cols-[220px_1fr] gap-10 items-start">

                {/* فهرست مطالب */}
                <aside className="hidden md:block sticky top-24">
                    <h2 className="text-xs font-bold text-text-soft mb-3">فهرست مطالب</h2>
                    <nav className="space-y-2 text-sm">
                        {SECTIONS.map((section) => (
                            <a key={section.id} href={`#${section.id}`} className="block text-text-soft hover:text-text">
                                {section.title}
                            </a>
                        ))}
                    </nav>
                </aside>

                {/* متن قوانین */}
                <div className="space-y-10 pb-16">
                    {SECTIONS.map((section) => (
                        <div key={section.id} id={section.id} className="scroll-mt-24">
                            <h2 className="text-lg md:text-xl font-extrabold mb-4 text-text">{section.title}</h2>
                            <div className="space-y-3">
                                {section.body.map((paragraph, i) => (
                                    <p key={i} className="text-sm md:text-base leading-8 text-text-soft">
                                        {paragraph}
                                    </p>
                                ))}
                            </div>
                        </div>
                    ))}

                    <div className="rounded-2xl p-6 bg-surface border border-border">
                        <p className="text-sm text-text-soft leading-7">
                            در صورت داشتن هرگونه سوال درباره‌ی این قوانین، می‌توانید از طریق صفحه‌ی{" "}
                            <a href="#" className="font-bold underline text-text">تماس با ما</a> با تیم دانه‌کار در ارتباط باشید.
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
}