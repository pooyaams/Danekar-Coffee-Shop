"use client";

import {useEffect, useState} from "react";
import Image from "next/image";
import {
    Sun, Moon, Search, Heart, ShoppingCart, User, ChevronDown, Menu, X, Mail,
    ArrowLeft, Leaf, Truck, RotateCcw, Award, Send, Star
} from "lucide-react";
import Header from "@/components/modules/Header";

// ================= داده‌ها =================

const PRODUCTS = [
    {
        id: 1,
        name: "یرگاچف اتیوپی",
        roast: "روشن",
        notes: "زردآلو، یاسمن، چای سیاه",
        price: 285000,
        oldPrice: null,
        rating: 4.8,
        img: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=600&auto=format&fit=crop",
        tag: null,
    },
    {
        id: 2,
        name: "هوایرا کلمبیا",
        roast: "متوسط",
        notes: "کاراملی، پرتقال، شکلات شیری",
        price: 245000,
        oldPrice: 275000,
        rating: 4.6,
        img: "https://images.unsplash.com/photo-1524350876685-274059332603?q=80&w=600&auto=format&fit=crop",
        tag: "٪۱۱ تخفیف",
    },
    {
        id: 3,
        name: "بلند اسپرسو خانه",
        roast: "تیره",
        notes: "کاکائو، کارامل سوخته، آجیل",
        price: 210000,
        oldPrice: null,
        rating: 4.9,
        img: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?q=80&w=600&auto=format&fit=crop",
        tag: "پرفروش",
    },
    {
        id: 4,
        name: "سیدامو اردکار",
        roast: "روشن",
        notes: "توت‌فرنگی، لیموترش، عسل",
        price: 310000,
        oldPrice: null,
        rating: 4.7,
        img: "https://images.unsplash.com/photo-1442550528053-c431ecb55509?q=80&w=600&auto=format&fit=crop",
        tag: "محدود",
    },
    {
        id: 5,
        name: "میناس ژرایس برزیل",
        roast: "متوسط",
        notes: "بادام، شکلات تلخ، کارامل",
        price: 225000,
        oldPrice: null,
        rating: 4.5,
        img: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?q=80&w=600&auto=format&fit=crop",
        tag: null,
    },
    {
        id: 6,
        name: "دم‌آوری کلد برو",
        roast: "متوسط",
        notes: "آلبالو، وانیل، شکر قهوه‌ای",
        price: 195000,
        oldPrice: 220000,
        rating: 4.4,
        img: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?q=80&w=600&auto=format&fit=crop",
        tag: "٪۱۱ تخفیف",
    },
];

const CATEGORIES = ["همه", "اسپرسو", "دان کامل", "آسیاب‌شده", "کپسول", "لوازم دم‌آوری"];

const ARTICLES = [
    {
        id: 1,
        title: "تفاوت روست روشن و تیره در یک فنجان",
        excerpt: "چرا یک قهوه ترش و میوه‌ای است و دیگری تلخ و کاکائویی؟ نگاهی به فرآیند رست.",
        img: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=500&auto=format&fit=crop",
        date: "۱۴۰۴/۰۵/۱۲",
    },
    {
        id: 2,
        title: "راهنمای خرید دستگاه اسپرسوساز خانگی",
        excerpt: "قبل از خرید اولین اسپرسوسازتان، این نکات را بخوانید تا سرمایه‌گذاری درستی داشته باشید.",
        img: "https://images.unsplash.com/photo-1516815231560-8f41ec531527?q=80&w=500&auto=format&fit=crop",
        date: "۱۴۰۴/۰۴/۳۰",
    },
    {
        id: 3,
        title: "آسیاب درست، فنجان بهتر",
        excerpt: "اندازه آسیاب دقیقاً چه تاثیری روی طعم دارد؟ از فرنچ‌پرس تا اسپرسو را بررسی می‌کنیم.",
        img: "https://images.unsplash.com/photo-1509785307050-d4066910ec1e?q=80&w=500&auto=format&fit=crop",
        date: "۱۴۰۴/۰۴/۱۸",
    },
];

const VALUE_PROPS = [
    {icon: Leaf, title: "برشته‌کاری تازه", desc: "کمتر از ۴۸ ساعت پس از رست، درب منزل شماست"},
    {icon: Truck, title: "ارسال سریع", desc: "تحویل به سراسر کشور در ۱ تا ۳ روز کاری"},
    {icon: RotateCcw, title: "ضمانت بازگشت", desc: "تا ۷ روز امکان مرجوعی بدون قید و شرط"},
    {icon: Award, title: "کیفیت مبدأ", desc: "دان‌های انتخابی از بهترین مزارع جهان"},
];

const HERO_STATS = [
    {num: "+۱۲۰۰", label: "مشتری راضی"},
    {num: "۴.۸", label: "میانگین امتیاز"},
    {num: "۲۴", label: "مبدأ دان قهوه"},
];

const FOOTER_COLUMNS = [
    {title: "دسترسی سریع", links: ["فروشگاه", "درباره ما", "مقالات", "تماس با ما"]},
    {title: "حساب کاربری", links: ["سفارش‌های من", "علاقه‌مندی‌ها", "تیکت پشتیبانی", "ورود / ثبت‌نام"]},
    {title: "راهنما", links: ["قوانین و مقررات", "حریم خصوصی", "شیوه ارسال", "پرسش‌های متداول"]},
];

const NAV_LINKS = [
    {label: "خانه", href: "#"},
    {label: "فروشگاه", href: "#shop"},
    {label: "مقالات", href: "#articles"},
    {label: "درباره ما", href: "#about"},
    {label: "تماس با ما", href: "#contact"},
];

const PROFILE_LINKS = [
    {label: "سفارش‌های من", icon: User},
    {label: "علاقه‌مندی‌ها", icon: Heart},
    {label: "تیکت‌های پشتیبانی", icon: Mail},
    {label: "اطلاعات حساب", icon: User},
];

function toToman(n) {
    return n.toLocaleString("fa-IR") + " تومان";
}

// ================= صفحه هوم =================
export default function HomePage() {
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

    // ---------- هدر ----------
    const [loggedIn, setLoggedIn] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    // ---------- محصولات ----------
    const [activeCategory, setActiveCategory] = useState("همه");
    const [wishlist, setWishlist] = useState(new Set());

    function toggleWish(id) {
        setWishlist((prev) => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    }

    return (
        <>

            {/* ================= هیرو ================= */}
            <section
                className="max-w-7xl mx-auto px-5 md:px-8 pt-12 md:pt-20 pb-16 grid md:grid-cols-2 gap-10 items-center">
                <div>
                    <div
                        className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full mb-6 bg-gold-soft-light text-on-gold-soft">
                        <Leaf size={13}/>
                        برشته‌کاری روزانه، ارسال تازه
                    </div>

                    <h1 className="font-black leading-[1.15] mb-6 text-4xl md:text-6xl text-text">
                        قهوه‌ای که
                        <br/>
                        <span className="text-gold">داستان مزرعه</span> را
                        <br/>
                        به فنجان می‌آورد
                    </h1>

                    <p className="text-base md:text-lg mb-8 max-w-md text-text-soft">
                        دانه‌های تک‌مبدأ، رست‌شده در دسته‌های کوچک و ارسال‌شده کمتر از ۴۸ ساعت پس از برشته‌کاری. طعمی که
                        هر بار تازه است.
                    </p>

                    <div className="flex flex-wrap items-center gap-4">
                        <a href="#shop"
                           className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-bold text-sm bg-gold text-on-gold">
                            مشاهده فروشگاه
                            <ArrowLeft size={16}/>
                        </a>
                        <a href="#about" className="text-sm font-semibold underline underline-offset-4 text-text">
                            داستان ما را بخوانید
                        </a>
                    </div>

                    <div className="flex items-center gap-6 mt-10 pt-8 border-t border-border">
                        {HERO_STATS.map((stat) => (
                            <div key={stat.label}>
                                <div className="text-xl font-extrabold text-text">{stat.num}</div>
                                <div className="text-xs text-text-soft">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* کارت چشایی */}
                <div className="relative flex justify-center">
                    <div
                        className="w-full max-w-sm rounded-3xl overflow-hidden relative bg-surface border border-border shadow-2xl">
                        <img
                            src="https://www.images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=700&auto=format&fit=crop"
                            alt="یرگاچف اتیوپی"
                            width={700}
                            height={400}
                            className="w-full h-56 object-cover"
                        />

                        <div className="relative">
                            <div className="absolute right-0 left-0 -top-2.5 flex justify-between px-3">
                                {Array.from({length: 12}).map((_, i) => (
                                    <span key={i} className="w-2.5 h-2.5 rounded-full block bg-bg"/>
                                ))}
                            </div>
                        </div>

                        <div className="p-6 pt-8">
                            <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-gold-soft-light text-on-gold-soft">
                  کارت چشایی
                </span>
                                <div className="flex items-center gap-0.5">
                                    {[1, 2, 3, 4, 5].map((i) => (
                                        <Star key={i} size={13}
                                              className={4.8 >= i - 0.4 ? "fill-yellow text-yellow" : "text-yellow"}/>
                                    ))}
                                </div>
                            </div>

                            <h3 className="text-xl font-extrabold mt-3 text-text">یرگاچف اتیوپی</h3>
                            <p className="text-sm mt-1 text-text-soft">مبدأ: منطقه یرگاچف، اتیوپی</p>

                            <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                                {[
                                    ["روست", "روشن"],
                                    ["فرآوری", "واشد"],
                                    ["ارتفاع", "۲۰۰۰m"],
                                ].map(([k, v]) => (
                                    <div key={k} className="rounded-xl py-2 bg-bg-soft">
                                        <div className="text-[10px] text-text-soft">{k}</div>
                                        <div className="text-xs font-bold mt-0.5 text-text">{v}</div>
                                    </div>
                                ))}
                            </div>

                            <div className="flex items-center justify-between mt-5">
                                <span className="text-lg font-extrabold text-text">۲۸۵,۰۰۰ تومان</span>
                                <button className="text-xs font-bold px-4 py-2 rounded-full bg-gold text-on-gold">افزودن
                                    به سبد
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ================= دسته‌بندی + محصولات ================= */}
            <section id="shop" className="max-w-7xl mx-auto px-5 md:px-8 py-10">
                <div className="flex items-end justify-between mb-6 flex-wrap gap-3">
                    <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-gold">فروشگاه</span>
                        <h2 className="text-2xl md:text-3xl font-extrabold mt-1 text-text">محصولات پیشنهادی</h2>
                    </div>
                    <a href="#" className="text-sm font-semibold flex items-center gap-1 text-text-soft">
                        مشاهده همه
                        <ArrowLeft size={14}/>
                    </a>
                </div>

                <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-1">
                    {CATEGORIES.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={
                                cat === activeCategory
                                    ? "whitespace-nowrap text-sm font-semibold px-4 py-2 rounded-full transition bg-text text-bg"
                                    : "whitespace-nowrap text-sm font-semibold px-4 py-2 rounded-full transition bg-bg-soft text-text-soft border border-border"
                            }
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                    {PRODUCTS.map((product) => {
                        const wished = wishlist.has(product.id);
                        const isDiscount = product.tag?.includes("تخفیف");
                        return (
                            <div key={product.id}
                                 className="rounded-2xl overflow-hidden bg-surface border border-border">
                                <div className="relative">
                                    <img
                                        src={product.img}
                                        alt={product.name}
                                        width={400}
                                        height={300}
                                        className="w-full h-36 md:h-48 object-cover"
                                    />

                                    {product.tag && (
                                        <span
                                            className={`absolute top-2.5 right-2.5 text-[10px] font-bold px-2.5 py-1 rounded-full text-white ${
                                                isDiscount ? "bg-rust" : "bg-green"
                                            }`}
                                        >
                      {product.tag}
                    </span>
                                    )}

                                    <button
                                        onClick={() => toggleWish(product.id)}
                                        aria-label="افزودن به علاقه‌مندی‌ها"
                                        className="absolute top-2.5 left-2.5 w-8 h-8 rounded-full flex items-center justify-center bg-surface/80"
                                    >
                                        <Heart size={15} className={wished ? "fill-rust text-rust" : "text-text"}/>
                                    </button>
                                </div>

                                <div className="p-3.5 md:p-4">
                                    <div className="flex items-center justify-between mb-1">
                                        <span
                                            className="text-[10px] font-bold text-text-soft">رست {product.roast}</span>
                                        <div className="flex items-center gap-0.5">
                                            {[1, 2, 3, 4, 5].map((i) => (
                                                <Star key={i} size={11}
                                                      className={product.rating >= i - 0.4 ? "fill-yellow text-yellow" : "text-yellow"}/>
                                            ))}
                                        </div>
                                    </div>

                                    <h3 className="font-bold text-sm md:text-base leading-snug text-text">{product.name}</h3>
                                    <p className="text-xs mt-1 line-clamp-1 text-text-soft">{product.notes}</p>

                                    <div className="flex items-center gap-2 mt-3">
                                        <span
                                            className="font-extrabold text-sm md:text-base text-text">{toToman(product.price)}</span>
                                        {product.oldPrice && (
                                            <span
                                                className="text-[11px] line-through text-text-soft">{product.oldPrice.toLocaleString("fa-IR")}</span>
                                        )}
                                    </div>

                                    <button
                                        className="w-full mt-3 py-2 rounded-xl text-xs md:text-sm font-bold flex items-center justify-center gap-1.5 bg-bg-soft border border-border text-text">
                                        <ShoppingCart size={14}/>
                                        افزودن به سبد
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* ================= ارزش‌های فروشگاه ================= */}
            <section className="py-14 bg-bg-soft border-t border-b border-border">
                <div className="max-w-7xl mx-auto px-5 md:px-8 grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
                    {VALUE_PROPS.map(({icon: Icon, title, desc}) => (
                        <div key={title} className="flex flex-col items-start gap-3">
                            <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-gold-soft-light">
                                <Icon size={19} className="text-on-gold-soft"/>
                            </div>
                            <h4 className="font-bold text-sm md:text-base text-text">{title}</h4>
                            <p className="text-xs md:text-sm text-text-soft">{desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ================= مقالات ================= */}
            <section id="articles" className="max-w-7xl mx-auto px-5 md:px-8 py-16">
                <div className="mb-8">
                    <span className="text-xs font-bold uppercase tracking-wider text-gold">مجله دانه‌کار</span>
                    <h2 className="text-2xl md:text-3xl font-extrabold mt-1 text-text">آخرین مقالات</h2>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                    {ARTICLES.map((article) => (
                        <a key={article.id} href="#"
                           className="rounded-2xl overflow-hidden block bg-surface border border-border">
                            <img src={article.img} alt={article.title} width={500} height={280}
                                   className="w-full h-40 object-cover"/>
                            <div className="p-4">
                                <span className="text-[11px] text-text-soft">{article.date}</span>
                                <h3 className="font-bold text-sm md:text-base mt-1.5 leading-snug text-text">{article.title}</h3>
                                <p className="text-xs mt-1.5 text-text-soft">{article.excerpt}</p>
                            </div>
                        </a>
                    ))}
                </div>
            </section>

            {/* ================= خبرنامه ================= */}
            <section className="max-w-7xl mx-auto px-5 md:px-8 pb-16">
                <div
                    className="rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 bg-espresso">
                    <div className="text-center md:text-right">
                        <h3 className="text-xl md:text-2xl font-extrabold text-cream">از رست‌های تازه باخبر شوید</h3>
                        <p className="text-sm mt-2 text-cream-soft">عضو خبرنامه شوید و ۱۰٪ تخفیف اولین خرید را دریافت
                            کنید.</p>
                    </div>

                    <div className="flex w-full md:w-auto gap-2">
                        <input
                            type="email"
                            placeholder="ایمیل شما"
                            className="flex-1 md:w-64 px-4 py-3 rounded-full text-sm outline-none bg-espresso-soft text-cream border border-espresso-border placeholder:text-cream-soft"
                        />
                        <button
                            className="px-5 py-3 rounded-full font-bold text-sm flex items-center gap-1.5 bg-gold text-on-gold">
                            <Send size={14}/>
                            عضویت
                        </button>
                    </div>
                </div>
            </section>

            {/* ================= فوتر ================= */}
            <footer id="contact" className="border-t border-border">
                <div className="max-w-7xl mx-auto px-5 md:px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
                    <div className="col-span-2 md:col-span-1">
                        <div className="flex items-center gap-2 mb-3">
                            <div
                                className="w-8 h-8 rounded-full flex items-center justify-center font-black text-xs bg-gold text-on-gold">دان
                            </div>
                            <span className="font-extrabold text-text">دانه‌کار</span>
                        </div>
                        <p className="text-xs leading-6 text-text-soft">فروشگاه تخصصی قهوه با تمرکز بر دانه‌های تازه‌رست
                            و تک‌مبدأ.</p>
                    </div>

                    {FOOTER_COLUMNS.map((col) => (
                        <div key={col.title}>
                            <h5 className="font-bold text-sm mb-3 text-text">{col.title}</h5>
                            <ul className="space-y-2 text-xs text-text-soft">
                                {col.links.map((link) => (
                                    <li key={link}>
                                        <a href="#" className="hover:text-text">
                                            {link}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div
                    className="max-w-7xl mx-auto px-5 md:px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs border-t border-border text-text-soft">
                    <span>© ۱۴۰۴ دانه‌کار — تمامی حقوق محفوظ است.</span>
                    <div className="flex items-center gap-3 text-text">
                        {/*<Instagram size={16} />*/}
                        <Send size={16}/>
                    </div>
                </div>
            </footer>
        </>
    );
}