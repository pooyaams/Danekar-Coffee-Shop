"use client";

import { useEffect, useMemo, useState } from "react";
import { Sun, Moon, ShoppingCart } from "lucide-react";
import ShopHeader from "@/components/modules/ShopHeader";

// ================= داده‌ها =================
const CATEGORIES = ["همه", "دم‌آوری", "تجهیزات", "مبدأ‌شناسی", "اخبار"];
const PAGE_SIZE = 6;

const ARTICLES = [
    {
        id: 1,
        title: "تفاوت روست روشن و تیره در یک فنجان",
        excerpt: "چرا یک قهوه ترش و میوه‌ای است و دیگری تلخ و کاکائویی؟ نگاهی به فرآیند رست و تاثیرش روی طعم نهایی.",
        category: "مبدأ‌شناسی",
        author: "پویا یوسفی",
        date: "۱۴۰۴/۰۵/۱۲",
        readTime: "۶ دقیقه",
        img: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=800&auto=format&fit=crop",
        featured: true,
    },
    {
        id: 2,
        title: "راهنمای خرید دستگاه اسپرسوساز خانگی",
        excerpt: "قبل از خرید اولین اسپرسوسازتان، این نکات را بخوانید تا سرمایه‌گذاری درستی داشته باشید.",
        category: "تجهیزات",
        author: "سارا محمدی",
        date: "۱۴۰۴/۰۴/۳۰",
        readTime: "۸ دقیقه",
        img: "https://images.unsplash.com/photo-1516815231560-8f41ec531527?q=80&w=500&auto=format&fit=crop",
        featured: false,
    },
    {
        id: 3,
        title: "آسیاب درست، فنجان بهتر",
        excerpt: "اندازه آسیاب دقیقاً چه تاثیری روی طعم دارد؟ از فرنچ‌پرس تا اسپرسو را بررسی می‌کنیم.",
        category: "دم‌آوری",
        author: "امیر رضایی",
        date: "۱۴۰۴/۰۴/۱۸",
        readTime: "۵ دقیقه",
        img: "https://images.unsplash.com/photo-1509785307050-d4066910ec1e?q=80&w=500&auto=format&fit=crop",
        featured: false,
    },
    {
        id: 4,
        title: "همه‌چیز درباره‌ی فرآوری واشد، طبیعی و هانی",
        excerpt: "سه روش اصلی فرآوری قهوه چه تفاوتی در طعم نهایی ایجاد می‌کنند؟",
        category: "مبدأ‌شناسی",
        author: "نیلوفر احمدی",
        date: "۱۴۰۴/۰۴/۰۵",
        readTime: "۷ دقیقه",
        img: "https://images.unsplash.com/photo-1442550528053-c431ecb55509?q=80&w=500&auto=format&fit=crop",
        featured: false,
    },
    {
        id: 5,
        title: "دانه‌کار در نمایشگاه قهوه‌ی تهران ۱۴۰۴",
        excerpt: "گزارشی از حضور دانه‌کار در بزرگ‌ترین رویداد قهوه‌ی کشور و محصولات جدیدی که رونمایی شدند.",
        category: "اخبار",
        author: "تیم دانه‌کار",
        date: "۱۴۰۴/۰۳/۲۲",
        readTime: "۴ دقیقه",
        img: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=500&auto=format&fit=crop",
        featured: false,
    },
    {
        id: 6,
        title: "دم‌آوری کلد برو در خانه، قدم‌به‌قدم",
        excerpt: "یک روش ساده برای تهیه‌ی کلد برو با تجهیزات موجود در آشپزخانه‌ی خودتان.",
        category: "دم‌آوری",
        author: "امیر رضایی",
        date: "۱۴۰۴/۰۳/۱۰",
        readTime: "۶ دقیقه",
        img: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?q=80&w=500&auto=format&fit=crop",
        featured: false,
    },
    {
        id: 7,
        title: "چگونه دان قهوه را در خانه تازه نگه داریم؟",
        excerpt: "چند اشتباه رایج در نگهداری قهوه که باعث می‌شود طعمش زودتر از حد انتظار افت کند.",
        category: "دم‌آوری",
        author: "سارا محمدی",
        date: "۱۴۰۴/۰۲/۲۸",
        readTime: "۴ دقیقه",
        img: "https://images.unsplash.com/photo-1524350876685-274059332603?q=80&w=500&auto=format&fit=crop",
        featured: false,
    },
];

// ================= صفحه مقالات =================
export default function ArticlesPage() {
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

    // ---------- فیلتر + صفحه‌بندی ----------
    const [activeCategory, setActiveCategory] = useState("همه");
    const [page, setPage] = useState(1);

    const featured = ARTICLES.find((a) => a.featured);

    const filtered = useMemo(() => {
        const rest = ARTICLES.filter((a) => !a.featured);
        if (activeCategory === "همه") return rest;
        return rest.filter((a) => a.category === activeCategory);
    }, [activeCategory]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    function selectCategory(cat) {
        setActiveCategory(cat);
        setPage(1);
    }

    return (
        <div className="bg-bg text-text min-h-screen transition-colors duration-300">

            {/* ================= عنوان صفحه ================= */}
            <div className="max-w-7xl mx-auto px-5 md:px-8 pt-8">
                <div className="text-xs text-text-soft flex items-center gap-1.5 mb-2">
                    <a href="#" className="hover:text-text">خانه</a><span>/</span><span className="text-text">مقالات</span>
                </div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-text">مجله دانه‌کار</h1>
                <p className="text-sm text-text-soft mt-1">آموزش دم‌آوری، معرفی مبدأها و تازه‌های دنیای قهوه</p>
            </div>

            {/* ================= مقاله ویژه ================= */}
            {featured && (
                <section className="max-w-7xl mx-auto px-5 md:px-8 pt-8">
                    <a href="#" className="grid md:grid-cols-2 gap-6 rounded-3xl overflow-hidden bg-surface border border-border">
                        <img
                            src={featured.img}
                            alt={featured.title}
                            width={800}
                            height={500}
                            className="w-full h-56 md:h-full object-cover"
                        />
                        <div className="p-6 md:p-8 flex flex-col justify-center">
              <span className="inline-flex w-fit text-[11px] font-bold px-2.5 py-1 rounded-full mb-4 bg-gold-soft-light text-on-gold-soft">
                {featured.category}
              </span>
                            <h2 className="text-xl md:text-2xl font-extrabold leading-snug text-text">{featured.title}</h2>
                            <p className="text-sm text-text-soft mt-3 leading-7">{featured.excerpt}</p>
                            <div className="flex items-center gap-3 text-xs text-text-soft mt-5">
                                <span>{featured.author}</span>
                                <span>·</span>
                                <span>{featured.date}</span>
                                <span>·</span>
                                <span>{featured.readTime} مطالعه</span>
                            </div>
                        </div>
                    </a>
                </section>
            )}

            {/* ================= فیلتر دسته‌بندی ================= */}
            <section className="max-w-7xl mx-auto px-5 md:px-8 pt-10">
                <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-1">
                    {CATEGORIES.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => selectCategory(cat)}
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

                {/* گرید مقالات */}
                {pageItems.length === 0 ? (
                    <div className="text-center py-20">
                        <p className="text-sm text-text-soft">مقاله‌ای در این دسته‌بندی پیدا نشد.</p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-3 gap-6">
                        {pageItems.map((article) => (
                            <a key={article.id} href="#" className="rounded-2xl overflow-hidden block bg-surface border border-border">
                                <img src={article.img} alt={article.title} width={500} height={280} className="w-full h-40 object-cover" />
                                <div className="p-4">
                  <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-gold-soft-light text-on-gold-soft">
                    {article.category}
                  </span>
                                    <h3 className="font-bold text-sm md:text-base mt-3 leading-snug text-text">{article.title}</h3>
                                    <p className="text-xs mt-1.5 text-text-soft line-clamp-2">{article.excerpt}</p>
                                    <div className="flex items-center gap-2 text-[11px] text-text-soft mt-3">
                                        <span>{article.date}</span>
                                        <span>·</span>
                                        <span>{article.readTime} مطالعه</span>
                                    </div>
                                </div>
                            </a>
                        ))}
                    </div>
                )}

                {/* صفحه‌بندی */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-10 pb-16">
                        {Array.from({ length: totalPages }).map((_, i) => {
                            const n = i + 1;
                            return (
                                <button
                                    key={n}
                                    onClick={() => setPage(n)}
                                    className={
                                        n === page
                                            ? "w-9 h-9 rounded-full text-sm font-bold bg-gold text-on-gold"
                                            : "w-9 h-9 rounded-full text-sm font-bold bg-surface border border-border text-text"
                                    }
                                >
                                    {n.toLocaleString("fa-IR")}
                                </button>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}