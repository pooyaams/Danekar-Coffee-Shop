import React from 'react';
import ArticleCard from "@/components/modules/ArticleCard";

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
];

function LastArticles() {
    return (
        <section id="articles" className="max-w-7xl mx-auto px-5 md:px-8 py-16">
            <div className="mb-8">
                <span className="text-xs font-bold uppercase tracking-wider text-gold">مجله دانه‌کار</span>
                <h2 className="text-2xl md:text-3xl font-extrabold mt-1 text-text">آخرین مقالات</h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
                {ARTICLES.map((article) => (
                    <ArticleCard {...article} key={article.id} />
                ))}
            </div>
        </section>
    );
}

export default LastArticles;