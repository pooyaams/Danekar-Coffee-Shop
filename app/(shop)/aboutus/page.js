"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Sun, Moon, ShoppingCart, Leaf, Truck, Award, Users } from "lucide-react";
import ShopHeader from "@/components/modules/ShopHeader";

// ================= داده‌ها =================
const STATS = [
    { num: "۲۰۱۸", label: "سال تأسیس" },
    { num: "+۱۲۰۰", label: "مشتری راضی" },
    { num: "۲۴", label: "مبدأ دان قهوه" },
    { num: "۴.۸", label: "میانگین امتیاز" },
];

const VALUES = [
    { icon: Leaf, title: "شفافیت در مبدأ", desc: "هر بسته‌ی قهوه با مشخصات کامل مزرعه، ارتفاع کشت و روش فرآوری عرضه می‌شود." },
    { icon: Truck, title: "تازگی تضمینی", desc: "دان‌ها هر هفته در دسته‌های کوچک برشته می‌شوند و کمتر از ۴۸ ساعت پس از رست ارسال می‌شوند." },
    { icon: Award, title: "کیفیت بدون مصالحه", desc: "هر دسته پیش از عرضه، توسط تیم کاپینگ ما ارزیابی حسی می‌شود." },
    { icon: Users, title: "ارتباط مستقیم با کشاورز", desc: "بخشی از سود هر فروش مستقیماً به تعاونی‌های کشاورزی مبدأ بازمی‌گردد." },
];

const TEAM = [
    { name: "پویا یوسفی", role: "بنیان‌گذار و مدیر محصول", img: "https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=400&auto=format&fit=crop" },
    { name: "سارا محمدی", role: "سرآشپز قهوه (Head Roaster)", img: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=400&auto=format&fit=crop" },
    { name: "امیر رضایی", role: "مسئول تدارکات و مبدأیابی", img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&auto=format&fit=crop" },
];

// ================= صفحه درباره ما =================
export default function AboutPage() {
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

            {/* ================= هیرو ================= */}
            <section className="max-w-5xl mx-auto px-5 md:px-8 pt-14 md:pt-20 pb-12 text-center">
                <span className="inline-flex text-xs font-bold px-3 py-1.5 rounded-full mb-6 bg-gold-soft-light text-on-gold-soft">
                  درباره‌ی دانه‌کار
                </span>
                <h1 className="font-black leading-[1.2] text-3xl md:text-5xl text-text">
                    از دل مزرعه تا فنجان شما،
                    <br />
                    با احترام به هر مرحله
                </h1>
                <p className="text-sm md:text-base text-text-soft mt-6 max-w-2xl mx-auto leading-8">
                    دانه‌کار از سال ۱۳۹۷ با یک هدف ساده شروع شد: دسترسی به قهوه‌ی تخصصی و تازه‌رست، بدون واسطه‌های غیرضروری.
                    امروز با بیش از ۲۴ مبدأ فعال، هر فنجانی که می‌نوشید داستانی از یک مزرعه‌ی واقعی همراه دارد.
                </p>
            </section>

            {/* ================= تصویر ================= */}
            <div className="max-w-5xl mx-auto px-5 md:px-8">
                <img
                    src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?q=80&w=1200&auto=format&fit=crop"
                    alt="کارگاه برشته‌کاری دانه‌کار"
                    width={1200}
                    height={600}
                    className="w-full h-64 md:h-96 object-cover rounded-3xl"
                />
            </div>

            {/* ================= آمار ================= */}
            <section className="max-w-5xl mx-auto px-5 md:px-8 py-14 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                {STATS.map((stat) => (
                    <div key={stat.label}>
                        <div className="text-2xl md:text-3xl font-extrabold text-gold">{stat.num}</div>
                        <div className="text-xs md:text-sm text-text-soft mt-1">{stat.label}</div>
                    </div>
                ))}
            </section>

            {/* ================= داستان ================= */}
            <section className="max-w-3xl mx-auto px-5 md:px-8 py-10">
                <h2 className="text-xl md:text-2xl font-extrabold mb-5 text-text">داستان ما</h2>
                <div className="space-y-5 text-sm md:text-base leading-8 text-text-soft">
                    <p>
                        همه‌چیز از یک سفر به کافه‌های تخصصی شروع شد؛ جایی که فهمیدیم چقدر فاصله‌ی زیادی بین قهوه‌ای که در بازار عرضه
                        می‌شود و قهوه‌ای که واقعاً می‌تواند باشد وجود دارد. تصمیم گرفتیم این فاصله را با شفافیت، آموزش و ارتباط مستقیم
                        با کشاورزان پر کنیم.
                    </p>
                    <p>
                        امروز تیم کوچک ما در تهران، هر هفته دان‌های تازه را از مبداهای مختلف دریافت، ارزیابی و برشته می‌کند. هدف ما
                        هیچ‌وقت بزرگ‌ترین بودن نبوده؛ هدف ما این است که هر بسته‌ای که دست شما می‌رسد، بهترین نسخه‌ی ممکن از آن دانه باشد.
                    </p>
                </div>
            </section>

            {/* ================= ارزش‌ها ================= */}
            <section className="max-w-5xl mx-auto px-5 md:px-8 py-10">
                <h2 className="text-xl md:text-2xl font-extrabold mb-8 text-text">چه چیزی ما را متفاوت می‌کند</h2>
                <div className="grid sm:grid-cols-2 gap-6">
                    {VALUES.map(({ icon: Icon, title, desc }) => (
                        <div key={title} className="rounded-2xl p-6 bg-surface border border-border">
                            <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 bg-gold-soft-light">
                                <Icon size={19} className="text-on-gold-soft" />
                            </div>
                            <h3 className="font-bold text-sm md:text-base text-text">{title}</h3>
                            <p className="text-xs md:text-sm text-text-soft mt-2 leading-6">{desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ================= تیم ================= */}
            <section className="max-w-5xl mx-auto px-5 md:px-8 py-10 pb-20">
                <h2 className="text-xl md:text-2xl font-extrabold mb-8 text-text">آدم‌های پشت دانه‌کار</h2>
                <div className="grid sm:grid-cols-3 gap-6">
                    {TEAM.map((member) => (
                        <div key={member.name} className="rounded-2xl overflow-hidden bg-surface border border-border">
                            <img src={member.img} alt={member.name} width={400} height={400} className="w-full h-48 object-cover" />
                            <div className="p-4">
                                <div className="font-bold text-sm text-text">{member.name}</div>
                                <div className="text-xs text-text-soft mt-1">{member.role}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}