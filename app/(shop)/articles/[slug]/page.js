"use client";

import {useEffect, useState} from "react";
import Image from "next/image";
import {Sun, Moon, ShoppingCart, Send} from "lucide-react";
import ShopHeader from "@/components/modules/ShopHeader";

// ================= داده‌ها =================
const ARTICLE = {
    title: "تفاوت روست روشن و تیره در یک فنجان",
    category: "مبدأ‌شناسی",
    author: "پویا یوسفی",
    date: "۱۴۰۴/۰۵/۱۲",
    readTime: "۶ دقیقه",
    heroImage: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=1200&auto=format&fit=crop",
    paragraphs: ["«رست» یعنی درجه‌ی برشته‌شدن دانه‌ی قهوه، و روی طعم نهایی تأثیر خیلی زیادی دارد. دانه‌ها بسته به مدت‌زمان و دمای برشته‌کاری، رنگ و طعم کاملاً متفاوتی پیدا می‌کنند.", "در رست روشن، دانه‌ها مدت کمتری و در دمای پایین‌تر برشته می‌شوند. رنگ دانه قهوه‌ای روشن است و روغنی روی سطحش دیده نمی‌شود. اسیدیته در این حالت بالاتر است و نت‌های میوه‌ای و گلی دانه واضح‌تر حس می‌شود؛ به همین دلیل قهوه‌های تخصصی و تک‌مبدأ اغلب با رست روشن عرضه می‌شوند.", "در مقابل، رست تیره با زمان و دمای برشته‌کاری بیشتر همراه است. دانه قهوه‌ای تیره تا نزدیک به مشکی می‌شود و معمولاً روغن روی سطحش می‌زند. اسیدیته کمتر و تلخی و طعم دودی یا کارامل سوخته بیشتر حس می‌شود. طعم مبدأ کمتر خودش را نشان می‌دهد، چون حرارت زیاد بخشی از نت‌های ظریف دانه را از بین می‌برد.", "بین این دو، «رست متوسط» تعادلی بین شیرینی، اسیدیته و بدنه ایجاد می‌کند و برای خیلی از افراد نقطه‌ی شروع خوبی است.", "یک قانون کلی: هرچه رست تیره‌تر شود، طعم خودِ دانه کمتر حس می‌شود و طعم «برشته‌شدن» بیشتر غالب می‌شود.",],
    tags: ["رست", "دان کامل", "آموزش"],
};

const RELATED = [{
    id: 1,
    title: "همه‌چیز درباره‌ی فرآوری واشد، طبیعی و هانی",
    img: "https://images.unsplash.com/photo-1442550528053-c431ecb55509?q=80&w=500&auto=format&fit=crop",
    date: "۱۴۰۴/۰۴/۰۵",
}, {
    id: 2,
    title: "آسیاب درست، فنجان بهتر",
    img: "https://images.unsplash.com/photo-1509785307050-d4066910ec1e?q=80&w=500&auto=format&fit=crop",
    date: "۱۴۰۴/۰۴/۱۸",
}, {
    id: 3,
    title: "چگونه دان قهوه را در خانه تازه نگه داریم؟",
    img: "https://images.unsplash.com/photo-1524350876685-274059332603?q=80&w=500&auto=format&fit=crop",
    date: "۱۴۰۴/۰۲/۲۸",
},];

const INITIAL_COMMENTS = [{
    id: 1,
    name: "سارا محمدی",
    time: "۲ روز پیش",
    text: "خیلی روون توضیح دادین، بالاخره فهمیدم چرا اسپرسوهای فروشگاه محلی‌مون این‌قدر تلخن!"
}, {
    id: 2,
    name: "امیر رضایی",
    time: "۵ روز پیش",
    text: "من رست متوسط رو بیشتر می‌پسندم، حس می‌کنم تعادل بهتری داره. ممنون از مقاله‌ی خوبتون."
},];

// ================= صفحه جزئیات مقاله =================
export default function ArticleDetailPage() {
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

    // ---------- کامنت‌ها ----------
    const [comments, setComments] = useState(INITIAL_COMMENTS);
    const [commentText, setCommentText] = useState("");

    function submitComment() {
        const text = commentText.trim();
        if (!text) return;
        setComments((prev) => [{id: Date.now(), name: "شما", time: "همین الان", text}, ...prev,]);
        setCommentText("");
    }

    return (<div className="bg-bg text-text min-h-screen transition-colors duration-300">
        {/* ================= بردکرامب ================= */}
        <div className="max-w-3xl mx-auto px-5 md:px-8 pt-6 text-xs text-text-soft flex items-center gap-1.5">
            <a href="#" className="hover:text-text">خانه</a>
            <span>/</span>
            <a href="#" className="hover:text-text">مقالات</a>
            <span>/</span>
            <span className="text-text">{ARTICLE.title}</span>
        </div>

        {/* ================= هدر مقاله ================= */}
        <article className="max-w-3xl mx-auto px-5 md:px-8 pt-6">
        <span
            className="inline-flex text-[11px] font-bold px-2.5 py-1 rounded-full mb-4 bg-gold-soft-light text-on-gold-soft">
          {ARTICLE.category}
        </span>
            <h1 className="text-2xl md:text-4xl font-extrabold leading-snug text-text">{ARTICLE.title}</h1>

            <div className="flex items-center gap-3 text-xs text-text-soft mt-5">
                <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold bg-gold-soft-light text-on-gold-soft">
                    {ARTICLE.author.slice(0, 1)}
                </div>
                <span className="font-semibold text-text">{ARTICLE.author}</span>
                <span>·</span>
                <span>{ARTICLE.date}</span>
                <span>·</span>
                <span>{ARTICLE.readTime} مطالعه</span>
            </div>
        </article>

        {/* ================= تصویر شاخص ================= */}
        <div className="max-w-5xl mx-auto px-5 md:px-8 pt-8">
            <img
                src={ARTICLE.heroImage}
                alt={ARTICLE.title}
                width={1200}
                height={640}
                className="w-full h-64 md:h-[26rem] object-cover rounded-3xl"
            />
        </div>

        {/* ================= متن مقاله ================= */}
        <article className="max-w-3xl mx-auto px-5 md:px-8 py-10">
            <div className="space-y-5">
                {ARTICLE.paragraphs.map((paragraph, i) => (
                    <p key={i} className="text-sm md:text-base leading-8 text-text-soft">
                        {paragraph}
                    </p>))}
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-8">
                {ARTICLE.tags.map((tag) => (<span key={tag}
                                                  className="text-xs font-semibold px-3 py-1.5 rounded-full bg-bg-soft border border-border text-text-soft">
              #{tag}
            </span>))}
            </div>

            {/* باکس نویسنده */}
            <div className="flex items-center gap-4 mt-10 p-5 rounded-2xl bg-surface border border-border">
                <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold bg-gold-soft-light text-on-gold-soft shrink-0">
                    {ARTICLE.author.slice(0, 1)}
                </div>
                <div>
                    <div className="font-bold text-sm text-text">{ARTICLE.author}</div>
                    <p className="text-xs text-text-soft mt-1">علاقه‌مند به قهوه‌های تک‌مبدأ و نویسنده‌ی مجله‌ی
                        دانه‌کار.</p>
                </div>
            </div>
        </article>

        {/* ================= بخش نظرات ================= */}
        <section className="max-w-3xl mx-auto px-5 md:px-8 pb-16">
            <h2 className="text-lg font-extrabold mb-5 text-text">
                نظرات ({comments.length.toLocaleString("fa-IR")})
            </h2>

            <div className="rounded-2xl p-5 bg-surface border border-border mb-6">
          <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              rows={3}
              placeholder="نظرتون رو درباره‌ی این مقاله بنویسید..."
              className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft"
          />
                <button
                    onClick={submitComment}
                    className="mt-3 px-5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 bg-gold text-on-gold"
                >
                    <Send size={13}/>
                    ارسال نظر
                </button>
            </div>

            <div className="space-y-5">
                {comments.map((comment, i) => (
                    <div key={comment.id} className={i < comments.length - 1 ? "pb-5 border-b border-border" : ""}>
                        <div className="flex items-center justify-between">
                            <span className="font-bold text-sm text-text">{comment.name}</span>
                            <span className="text-xs text-text-soft">{comment.time}</span>
                        </div>
                        <p className="text-sm text-text-soft leading-6 mt-1.5">{comment.text}</p>
                    </div>))}
            </div>
        </section>

        {/* ================= مقالات مرتبط ================= */}
        <section className="max-w-5xl mx-auto px-5 md:px-8 pb-20">
            <h2 className="text-xl md:text-2xl font-extrabold mb-6 text-text">مقالات مرتبط</h2>
            <div className="grid md:grid-cols-3 gap-6">
                {RELATED.map((item) => (<a key={item.id} href="#"
                                           className="rounded-2xl overflow-hidden block bg-surface border border-border">
                    <img src={item.img} alt={item.title} width={500} height={280}
                         className="w-full h-40 object-cover"/>
                    <div className="p-4">
                        <h3 className="font-bold text-sm md:text-base leading-snug text-text">{item.title}</h3>
                        <span className="text-[11px] text-text-soft mt-2 block">{item.date}</span>
                    </div>
                </a>))}
            </div>
        </section>
    </div>);
}