"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Sun, Moon, ShoppingCart, Heart, Star } from "lucide-react";
import ShopHeader from "@/components/modules/ShopHeader";

// ================= داده‌ها =================
const PRODUCT = {
    name: "یرگاچف اتیوپی",
    price: 285000,
    rating: 4.8,
    reviewCount: 62,
    description:
        "دان‌های یرگاچف از مزارع کوچک منطقه‌ی یرگاچف اتیوپی، با فرآوری واشد و رست روشن. نُت‌های غالب زردآلو، یاسمن و چای سیاه، با اسیدیته‌ای درخشان و بدنه‌ای سبک. مناسب برای دم‌آوری با درسیو، ایروپرس یا فرنچ‌پرس.",
    highlights: [
        "مناسب برای دم‌آوری: درسیو، ایروپرس، فرنچ‌پرس",
        "تاریخ رست: روی بسته درج شده است",
        "نگهداری: در ظرف دربسته و دور از نور مستقیم",
    ],
    specs: [
        { label: "مبدأ", value: "اتیوپی، یرگاچف" },
        { label: "نوع فرآوری", value: "واشد" },
        { label: "سطح رست", value: "روشن" },
        { label: "ارتفاع کشت", value: "۱۹۰۰ تا ۲۱۰۰ متر" },
        { label: "نُت طعمی", value: "زردآلو، یاسمن، چای سیاه" },
        { label: "وزن خالص", value: "۲۵۰ / ۵۰۰ / ۱۰۰۰ گرم" },
    ],
    images: [
        "https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1524350876685-274059332603?q=80&w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1442512595331-e89e73853f31?q=80&w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1442550528053-c431ecb55509?q=80&w=800&auto=format&fit=crop",
    ],
};

const WEIGHTS = ["۲۵۰ گرم", "۵۰۰ گرم", "۱ کیلوگرم"];
const GRIND_OPTIONS = ["دان کامل (بدون آسیاب)", "آسیاب اسپرسو", "آسیاب درسیو / فیلتر", "آسیاب فرنچ‌پرس"];

const RATING_BREAKDOWN = [
    { stars: 5, widthClass: "w-4/5" },
    { stars: 4, widthClass: "w-[14%]" },
    { stars: 3, widthClass: "w-[4%]" },
    { stars: 2, widthClass: "w-[1%]" },
    { stars: 1, widthClass: "w-[1%]" },
];

const REVIEWS = [
    { id: 1, name: "سارا محمدی", time: "۳ روز پیش", rating: 5, text: "فوق‌العاده بود! نت‌های میوه‌ای خیلی واضح احساس می‌شد و بسته‌بندی هم عالی بود." },
    { id: 2, name: "امیر رضایی", time: "۱ هفته پیش", rating: 4, text: "طعم خوبی داشت ولی نسبت به قیمت انتظار تیزی بیشتری داشتم. در کل راضی‌ام." },
    { id: 3, name: "نیلوفر احمدی", time: "۲ هفته پیش", rating: 5, text: "بهترین یرگاچفی بود که تا حالا خریدم. حتماً دوباره سفارش می‌دم." },
];

const RELATED = [
    { id: 1, name: "هوایرا کلمبیا", price: 245000, rating: 4.6, img: "https://images.unsplash.com/photo-1524350876685-274059332603?q=80&w=400&auto=format&fit=crop" },
    { id: 2, name: "بلند اسپرسو خانه", price: 210000, rating: 4.9, img: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?q=80&w=400&auto=format&fit=crop" },
    { id: 3, name: "سیدامو اردکار", price: 310000, rating: 4.7, img: "https://images.unsplash.com/photo-1442550528053-c431ecb55509?q=80&w=400&auto=format&fit=crop" },
    { id: 4, name: "میناس ژرایس برزیل", price: 225000, rating: 4.5, img: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?q=80&w=400&auto=format&fit=crop" },
];

const TABS = [
    { id: "desc", label: "توضیحات" },
    { id: "specs", label: "مشخصات فنی" },
    { id: "reviews", label: `نظرات (${(62).toLocaleString("fa-IR")})` },
];

function toToman(n) {
    return n.toLocaleString("fa-IR") + " تومان";
}

function Stars({ rating, size = 13 }) {
    return (
        <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} size={size} className={rating >= i - 0.4 ? "fill-yellow text-yellow" : "text-yellow"} />
            ))}
        </div>
    );
}

// ================= صفحه جزئیات محصول =================
export default function ProductDetailPage() {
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

    // ---------- گالری ----------
    const [activeImage, setActiveImage] = useState(0);

    // ---------- انتخاب‌ها ----------
    const [weight, setWeight] = useState(WEIGHTS[0]);
    const [grind, setGrind] = useState(GRIND_OPTIONS[0]);
    const [qty, setQty] = useState(1);
    const [wished, setWished] = useState(false);
    const [inCart, setInCart] = useState(false);

    // ---------- تب‌ها ----------
    const [activeTab, setActiveTab] = useState("desc");

    // ---------- فرم نظر ----------
    const [myRating, setMyRating] = useState(0);
    const [reviewText, setReviewText] = useState("");

    return (
        <div className="bg-bg text-text min-h-screen transition-colors duration-300">

            {/* ================= بردکرامب ================= */}
            <div className="max-w-7xl mx-auto px-5 md:px-8 pt-6 text-xs text-text-soft flex items-center gap-1.5">
                <a href="#" className="hover:text-text">خانه</a>
                <span>/</span>
                <a href="#" className="hover:text-text">فروشگاه</a>
                <span>/</span>
                <a href="#" className="hover:text-text">دان کامل</a>
                <span>/</span>
                <span className="text-text">{PRODUCT.name}</span>
            </div>

            {/* ================= بخش اصلی محصول ================= */}
            <section className="max-w-7xl mx-auto px-5 md:px-8 pt-6 pb-16 grid md:grid-cols-2 gap-10 md:gap-14">

                {/* گالری تصاویر */}
                <div>
                    <div className="rounded-3xl overflow-hidden bg-surface border border-border mb-3">
                        <img
                            src={PRODUCT.images[activeImage]}
                            alt={PRODUCT.name}
                            width={800}
                            height={640}
                            className="w-full h-80 md:h-[26rem] object-cover"
                        />
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                        {PRODUCT.images.map((img, i) => (
                            <button
                                key={img}
                                onClick={() => setActiveImage(i)}
                                className={`rounded-xl overflow-hidden border-2 ${i === activeImage ? "border-gold" : "border-transparent"}`}
                            >
                                <img src={img} alt="" width={200} height={160} className="w-full h-20 object-cover" />
                            </button>
                        ))}
                    </div>
                </div>

                {/* اطلاعات محصول */}
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-green text-white">موجود در انبار</span>
                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-gold-soft-light text-on-gold-soft">رست روشن</span>
                    </div>

                    <h1 className="text-2xl md:text-3xl font-extrabold leading-snug text-text">{PRODUCT.name}</h1>

                    <div className="flex items-center gap-2 mt-3">
                        <Stars rating={PRODUCT.rating} />
                        <span className="text-sm font-bold text-text">{PRODUCT.rating.toLocaleString("fa-IR")}</span>
                        <a href="#reviews" className="text-xs text-text-soft hover:text-text">
                            ({PRODUCT.reviewCount.toLocaleString("fa-IR")} نظر)
                        </a>
                    </div>

                    <p className="text-sm text-text-soft leading-7 mt-4">{PRODUCT.description}</p>

                    <div className="grid grid-cols-3 gap-2 mt-5">
                        <div className="rounded-xl py-3 text-center bg-bg-soft">
                            <div className="text-[10px] text-text-soft">مبدأ</div>
                            <div className="text-xs font-bold mt-1 text-text">اتیوپی</div>
                        </div>
                        <div className="rounded-xl py-3 text-center bg-bg-soft">
                            <div className="text-[10px] text-text-soft">فرآوری</div>
                            <div className="text-xs font-bold mt-1 text-text">واشد</div>
                        </div>
                        <div className="rounded-xl py-3 text-center bg-bg-soft">
                            <div className="text-[10px] text-text-soft">ارتفاع</div>
                            <div className="text-xs font-bold mt-1 text-text">۲۰۰۰m</div>
                        </div>
                    </div>

                    <div className="flex items-baseline gap-3 mt-6">
                        <span className="text-2xl font-extrabold text-text">{toToman(PRODUCT.price)}</span>
                        <span className="text-sm text-text-soft">/ {weight}</span>
                    </div>

                    {/* وزن بسته‌بندی */}
                    <div className="mt-5">
                        <div className="text-xs font-bold mb-2 text-text-soft">وزن بسته‌بندی</div>
                        <div className="flex gap-2">
                            {WEIGHTS.map((w) => (
                                <button
                                    key={w}
                                    onClick={() => setWeight(w)}
                                    className={`px-4 py-2 rounded-full text-xs font-bold border-2 ${
                                        weight === w ? "border-gold text-text" : "border-border text-text-soft"
                                    }`}
                                >
                                    {w}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* نوع آسیاب */}
                    <div className="mt-5">
                        <label className="text-xs font-bold mb-2 block text-text-soft">نوع آسیاب</label>
                        <select
                            value={grind}
                            onChange={(e) => setGrind(e.target.value)}
                            className="w-full sm:w-64 px-4 py-2.5 rounded-xl text-sm bg-surface border border-border outline-none text-text"
                        >
                            {GRIND_OPTIONS.map((option) => (
                                <option key={option} value={option}>{option}</option>
                            ))}
                        </select>
                    </div>

                    {/* تعداد + دکمه‌ها */}
                    <div className="flex flex-wrap items-center gap-3 mt-7">
                        <div className="flex items-center rounded-full border border-border overflow-hidden">
                            <button onClick={() => setQty((q) => q + 1)} className="w-10 h-10 flex items-center justify-center font-bold hover:bg-bg-soft text-text">
                                +
                            </button>
                            <span className="w-10 text-center font-bold text-sm text-text">{qty.toLocaleString("fa-IR")}</span>
                            <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-10 h-10 flex items-center justify-center font-bold hover:bg-bg-soft text-text">
                                −
                            </button>
                        </div>

                        {inCart ? (
                            <button
                                disabled
                                className="flex-1 min-w-[10rem] py-3 rounded-full font-bold text-sm flex items-center justify-center gap-2 bg-gold-soft-light text-on-gold-soft cursor-default"
                            >
                                موجود در سبد خرید
                            </button>
                        ) : (
                            <button
                                onClick={() => setInCart(true)}
                                className="flex-1 min-w-[10rem] py-3 rounded-full font-bold text-sm flex items-center justify-center gap-2 bg-gold text-on-gold"
                            >
                                <ShoppingCart size={16} />
                                افزودن به سبد خرید
                            </button>
                        )}

                        <button
                            onClick={() => setWished((w) => !w)}
                            aria-label="افزودن به علاقه‌مندی‌ها"
                            className="w-12 h-12 rounded-full border border-border flex items-center justify-center"
                        >
                            <Heart size={19} className={wished ? "fill-rust text-rust" : "text-text"} />
                        </button>
                    </div>

                    <div className="flex items-center gap-6 mt-7 pt-6 border-t border-border text-xs text-text-soft">
                        <span>ارسال ۱ تا ۳ روز کاری</span>
                        <span>۷ روز ضمانت بازگشت</span>
                    </div>
                </div>
            </section>

            {/* ================= تب‌ها ================= */}
            <section className="max-w-7xl mx-auto px-5 md:px-8 pb-16">
                <div className="flex items-center gap-6 border-b border-border overflow-x-auto">
                    {TABS.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`whitespace-nowrap pb-3 text-sm font-bold border-b-2 ${
                                activeTab === tab.id ? "border-gold text-text" : "border-transparent text-text-soft"
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* توضیحات */}
                {activeTab === "desc" && (
                    <div className="py-8 max-w-3xl">
                        <p className="text-sm leading-8 text-text-soft">{PRODUCT.description}</p>
                        <ul className="mt-5 space-y-2 text-sm text-text-soft">
                            {PRODUCT.highlights.map((line) => (
                                <li key={line}>• {line}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* مشخصات */}
                {activeTab === "specs" && (
                    <div className="py-8 max-w-2xl">
                        <table className="w-full text-sm">
                            <tbody>
                            {PRODUCT.specs.map((spec, i) => (
                                <tr key={spec.label} className={i < PRODUCT.specs.length - 1 ? "border-b border-border" : ""}>
                                    <td className="py-3 text-text-soft">{spec.label}</td>
                                    <td className="py-3 font-bold text-text">{spec.value}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* نظرات */}
                {activeTab === "reviews" && (
                    <div id="reviews" className="py-8 grid md:grid-cols-3 gap-8">
                        {/* خلاصه امتیاز */}
                        <div>
                            <div className="text-4xl font-extrabold text-text">{PRODUCT.rating.toLocaleString("fa-IR")}</div>
                            <div className="mt-2">
                                <Stars rating={PRODUCT.rating} />
                            </div>
                            <div className="text-xs text-text-soft mt-1">از {PRODUCT.reviewCount.toLocaleString("fa-IR")} نظر</div>

                            <div className="mt-4 space-y-1.5">
                                {RATING_BREAKDOWN.map((row) => (
                                    <div key={row.stars} className="flex items-center gap-2 text-xs text-text">
                                        <span className="w-4">{row.stars.toLocaleString("fa-IR")}</span>
                                        <div className="flex-1 h-1.5 rounded-full bg-bg-soft overflow-hidden">
                                            <div className={`h-full bg-gold ${row.widthClass}`} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* فرم + لیست نظرات */}
                        <div className="md:col-span-2">
                            <div className="rounded-2xl p-5 bg-surface border border-border mb-6">
                                <div className="text-sm font-bold mb-2 text-text">ثبت نظر شما</div>
                                <div className="flex gap-1 mb-3">
                                    {[1, 2, 3, 4, 5].map((i) => (
                                        <button key={i} onClick={() => setMyRating(i)} aria-label={`امتیاز ${i}`}>
                                            <Star size={22} className={myRating >= i ? "fill-yellow text-yellow" : "text-yellow"} />
                                        </button>
                                    ))}
                                </div>
                                <textarea
                                    value={reviewText}
                                    onChange={(e) => setReviewText(e.target.value)}
                                    rows={3}
                                    placeholder="تجربه‌تون از این قهوه رو بنویسید..."
                                    className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft"
                                />
                                <button className="mt-3 px-5 py-2 rounded-full text-xs font-bold bg-gold text-on-gold">ثبت نظر</button>
                            </div>

                            <div className="space-y-5">
                                {REVIEWS.map((review, i) => (
                                    <div key={review.id} className={i < REVIEWS.length - 1 ? "pb-5 border-b border-border" : ""}>
                                        <div className="flex items-center justify-between">
                                            <span className="font-bold text-sm text-text">{review.name}</span>
                                            <span className="text-xs text-text-soft">{review.time}</span>
                                        </div>
                                        <div className="my-1.5">
                                            <Stars rating={review.rating} />
                                        </div>
                                        <p className="text-sm text-text-soft leading-6">{review.text}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </section>

            {/* ================= محصولات مرتبط ================= */}
            <section className="max-w-7xl mx-auto px-5 md:px-8 pb-20">
                <h2 className="text-xl md:text-2xl font-extrabold mb-6 text-text">محصولات مرتبط</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                    {RELATED.map((product) => (
                        <div key={product.id} className="rounded-2xl overflow-hidden bg-surface border border-border">
                            <img src={product.img} alt={product.name} width={400} height={300} className="w-full h-32 md:h-40 object-cover" />
                            <div className="p-3">
                                <div className="mb-1">
                                    <Stars rating={product.rating} size={11} />
                                </div>
                                <div className="text-sm font-bold leading-snug text-text">{product.name}</div>
                                <div className="text-sm font-extrabold mt-1.5 text-text">{toToman(product.price)}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}