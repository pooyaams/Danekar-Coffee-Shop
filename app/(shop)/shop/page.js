"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
    Sun, Moon, ShoppingCart, ChevronDown,
    SlidersHorizontal, Grid2x2, List, X, Star,
} from "lucide-react";
import ShopHeader from "@/components/modules/ShopHeader";

// ================= داده‌ها =================
const CATEGORIES = ["اسپرسو", "دان کامل", "آسیاب‌شده", "کپسول", "لوازم دم‌آوری"];
const ROASTS = ["روشن", "متوسط", "تیره"];
const PROCESSES = ["واشد", "طبیعی (خشک)", "هانی"];
const MIN_PRICE = 150000;
const MAX_PRICE = 350000;
const PAGE_SIZE = 9;

const ALL_PRODUCTS = [
    { id: 1, name: "یرگاچف اتیوپی", cat: "دان کامل", roast: "روشن", process: "واشد", price: 285000, rating: 4.8, date: 5, sold: 120, img: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=600&auto=format&fit=crop", tag: null },
    { id: 2, name: "هوایرا کلمبیا", cat: "دان کامل", roast: "متوسط", process: "واشد", price: 245000, rating: 4.6, date: 12, sold: 80, img: "https://images.unsplash.com/photo-1524350876685-274059332603?q=80&w=600&auto=format&fit=crop", tag: "٪۱۱ تخفیف" },
    { id: 3, name: "بلند اسپرسو خانه", cat: "اسپرسو", roast: "تیره", process: "طبیعی (خشک)", price: 210000, rating: 4.9, date: 2, sold: 230, img: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?q=80&w=600&auto=format&fit=crop", tag: "پرفروش" },
    { id: 4, name: "سیدامو اردکار", cat: "دان کامل", roast: "روشن", process: "هانی", price: 310000, rating: 4.7, date: 20, sold: 40, img: "https://images.unsplash.com/photo-1442550528053-c431ecb55509?q=80&w=600&auto=format&fit=crop", tag: "محدود" },
    { id: 5, name: "میناس ژرایس برزیل", cat: "آسیاب‌شده", roast: "متوسط", process: "طبیعی (خشک)", price: 225000, rating: 4.5, date: 8, sold: 95, img: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?q=80&w=600&auto=format&fit=crop", tag: null },
    { id: 6, name: "دم‌آوری کلد برو", cat: "آسیاب‌شده", roast: "متوسط", process: "واشد", price: 195000, rating: 4.4, date: 3, sold: 55, img: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?q=80&w=600&auto=format&fit=crop", tag: "٪۱۱ تخفیف" },
    { id: 7, name: "بلند ترکیبی کلاسیک", cat: "اسپرسو", roast: "تیره", process: "طبیعی (خشک)", price: 180000, rating: 4.3, date: 30, sold: 310, img: "https://images.unsplash.com/photo-1524350876685-274059332603?q=80&w=600&auto=format&fit=crop", tag: null },
    { id: 8, name: "کپسول نسپرسو سازگار", cat: "کپسول", roast: "متوسط", process: "واشد", price: 165000, rating: 4.2, date: 15, sold: 150, img: "https://images.unsplash.com/photo-1497935586047-9242eb4fc795?q=80&w=600&auto=format&fit=crop", tag: null },
    { id: 9, name: "کنیا AA", cat: "دان کامل", roast: "روشن", process: "واشد", price: 330000, rating: 4.9, date: 1, sold: 25, img: "https://images.unsplash.com/photo-1442550528053-c431ecb55509?q=80&w=600&auto=format&fit=crop", tag: "جدید" },
    { id: 10, name: "موکا جاوا هند", cat: "دان کامل", roast: "تیره", process: "هانی", price: 255000, rating: 4.5, date: 18, sold: 60, img: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?q=80&w=600&auto=format&fit=crop", tag: null },
    { id: 11, name: "فرنچ‌پرس آسیاب‌شده", cat: "آسیاب‌شده", roast: "تیره", process: "طبیعی (خشک)", price: 200000, rating: 4.1, date: 25, sold: 70, img: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=600&auto=format&fit=crop", tag: null },
    { id: 12, name: "موکاپات فلزی کلاسیک", cat: "لوازم دم‌آوری", roast: "—", process: "—", price: 420000, rating: 4.7, date: 6, sold: 33, img: "https://images.unsplash.com/photo-1516815231560-8f41ec531527?q=80&w=600&auto=format&fit=crop", tag: null },
];

const SORT_OPTIONS = [
    { value: "popular", label: "پرفروش‌ترین" },
    { value: "newest", label: "جدیدترین" },
    { value: "cheap", label: "ارزان به گران" },
    { value: "expensive", label: "گران به ارزان" },
    { value: "rating", label: "بیشترین امتیاز" },
];

const RATING_OPTIONS = [4, 3, 0];

function toToman(n) {
    return n.toLocaleString("fa-IR") + " تومان";
}

function Stars({ rating, size = 11 }) {
    return (
        <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} size={size} className={rating >= i - 0.4 ? "fill-yellow text-yellow" : "text-yellow"} />
            ))}
        </div>
    );
}

// ================= صفحه فروشگاه =================
export default function ShopPage() {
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

    // ---------- فیلترها ----------
    const [cats, setCats] = useState(new Set());
    const [roasts, setRoasts] = useState(new Set());
    const [processes, setProcesses] = useState(new Set());
    const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
    const [minRating, setMinRating] = useState(0);
    const [sort, setSort] = useState("popular");
    const [view, setView] = useState("grid");
    const [page, setPage] = useState(1);
    const [drawerOpen, setDrawerOpen] = useState(false);

    function toggleInSet(set, value, setter) {
        const next = new Set(set);
        next.has(value) ? next.delete(value) : next.add(value);
        setter(next);
        setPage(1);
    }

    function clearFilters() {
        setCats(new Set());
        setRoasts(new Set());
        setProcesses(new Set());
        setMaxPrice(MAX_PRICE);
        setMinRating(0);
        setPage(1);
    }

    const filteredSorted = useMemo(() => {
        let list = ALL_PRODUCTS.filter((p) => {
            if (cats.size && !cats.has(p.cat)) return false;
            if (roasts.size && !roasts.has(p.roast)) return false;
            if (processes.size && !processes.has(p.process)) return false;
            if (p.price > maxPrice) return false;
            if (p.rating < minRating) return false;
            return true;
        });
        list = [...list].sort((a, b) => {
            switch (sort) {
                case "cheap": return a.price - b.price;
                case "expensive": return b.price - a.price;
                case "newest": return a.date - b.date;
                case "rating": return b.rating - a.rating;
                default: return b.sold - a.sold;
            }
        });
        return list;
    }, [cats, roasts, processes, maxPrice, minRating, sort]);

    const totalPages = Math.max(1, Math.ceil(filteredSorted.length / PAGE_SIZE));
    const pageItems = filteredSorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const activeChips = [
        ...Array.from(cats).map((v) => ({ group: "cat", value: v, label: v })),
        ...Array.from(roasts).map((v) => ({ group: "roast", value: v, label: "رست " + v })),
        ...Array.from(processes).map((v) => ({ group: "process", value: v, label: v })),
        ...(minRating > 0 ? [{ group: "rating", value: "", label: minRating + "★ و بالاتر" }] : []),
        ...(maxPrice < MAX_PRICE ? [{ group: "price", value: "", label: "تا " + maxPrice.toLocaleString("fa-IR") + " تومان" }] : []),
    ];

    function removeChip(group, value) {
        if (group === "cat") toggleInSet(cats, value, setCats);
        else if (group === "roast") toggleInSet(roasts, value, setRoasts);
        else if (group === "process") toggleInSet(processes, value, setProcesses);
        else if (group === "rating") setMinRating(0);
        else if (group === "price") setMaxPrice(MAX_PRICE);
    }

    // ---------- بخش فیلتر (مشترک بین سایدبار و درور موبایل) ----------
    function FilterGroup({ title, options, active, onToggle }) {
        return (
            <div>
                <h3 className="font-bold text-sm mb-3 text-text">{title}</h3>
                <div className="space-y-2 text-sm">
                    {options.map((opt) => (
                        <label key={opt} className="flex items-center gap-2 cursor-pointer text-text">
                            <input
                                type="checkbox"
                                checked={active.has(opt)}
                                onChange={() => onToggle(opt)}
                                className="w-4 h-4 rounded accent-gold"
                            />
                            <span>{opt}</span>
                        </label>
                    ))}
                </div>
            </div>
        );
    }

    function RatingGroup({ name }) {
        return (
            <div>
                <h3 className="font-bold text-sm mb-3 text-text">حداقل امتیاز</h3>
                <div className="space-y-2 text-sm">
                    {RATING_OPTIONS.map((r) => (
                        <label key={r} className="flex items-center gap-2 cursor-pointer text-text">
                            <input
                                type="radio"
                                name={name}
                                checked={minRating === r}
                                onChange={() => { setMinRating(r); setPage(1); }}
                                className="w-4 h-4 accent-gold"
                            />
                            <span>{r === 0 ? "همه" : r + "★ و بالاتر"}</span>
                        </label>
                    ))}
                </div>
            </div>
        );
    }

    function PriceRange({ id }) {
        return (
            <div>
                <h3 className="font-bold text-sm mb-3 text-text">محدوده قیمت</h3>
                <input
                    id={id}
                    type="range"
                    min={MIN_PRICE}
                    max={MAX_PRICE}
                    step={5000}
                    value={maxPrice}
                    onChange={(e) => { setMaxPrice(Number(e.target.value)); setPage(1); }}
                    className="w-full accent-gold"
                />
                <div className="flex items-center justify-between text-xs text-text-soft mt-2">
                    <span>{MIN_PRICE.toLocaleString("fa-IR")}</span>
                    <span className="font-bold text-text">تا {maxPrice.toLocaleString("fa-IR")} تومان</span>
                </div>
            </div>
        );
    }

    function FiltersContent({ idPrefix }) {
        return (
            <div className="space-y-7">
                <FilterGroup title="دسته‌بندی" options={CATEGORIES} active={cats} onToggle={(v) => toggleInSet(cats, v, setCats)} />
                <div className="border-t border-border pt-6">
                    <FilterGroup title="سطح رست" options={ROASTS} active={roasts} onToggle={(v) => toggleInSet(roasts, v, setRoasts)} />
                </div>
                <div className="border-t border-border pt-6">
                    <FilterGroup title="فرآوری" options={PROCESSES} active={processes} onToggle={(v) => toggleInSet(processes, v, setProcesses)} />
                </div>
                <div className="border-t border-border pt-6">
                    <PriceRange id={idPrefix + "-price"} />
                </div>
                <div className="border-t border-border pt-6">
                    <RatingGroup name={idPrefix + "-rating"} />
                </div>
            </div>
        );
    }

    return (
        <div className="bg-bg text-text min-h-screen transition-colors duration-300">

            {/* ================= عنوان صفحه ================= */}
            <div className="max-w-7xl mx-auto px-5 md:px-8 pt-8">
                <div className="text-xs text-text-soft flex items-center gap-1.5 mb-2">
                    <a href="#" className="hover:text-text">خانه</a><span>/</span><span className="text-text">فروشگاه</span>
                </div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-text">فروشگاه قهوه</h1>
                <p className="text-sm text-text-soft mt-1">مجموعه کامل دانه‌های تک‌مبدأ و ترکیبی دانه‌کار</p>
            </div>

            {/* ================= بدنه اصلی ================= */}
            <section className="max-w-7xl mx-auto px-5 md:px-8 py-8 grid lg:grid-cols-[260px_1fr] gap-8 items-start">

                {/* سایدبار دسکتاپ */}
                <aside className="hidden lg:block sticky top-24">
                    <FiltersContent idPrefix="desktop" />
                    <button onClick={clearFilters} className="w-full mt-7 py-2.5 rounded-full text-xs font-bold border border-border text-text-soft">
                        پاک‌کردن همه فیلترها
                    </button>
                </aside>

                {/* لیست محصولات */}
                <div>
                    {/* نوار ابزار */}
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setDrawerOpen(true)}
                                className="lg:hidden flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border border-border text-text"
                            >
                                <SlidersHorizontal size={15} />
                                فیلترها
                            </button>
                            <span className="text-sm text-text-soft">{filteredSorted.length.toLocaleString("fa-IR")} محصول</span>
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="relative">
                                <select
                                    value={sort}
                                    onChange={(e) => setSort(e.target.value)}
                                    className="appearance-none px-3 py-2 pl-8 rounded-full text-xs font-bold bg-surface border border-border outline-none text-text"
                                >
                                    {SORT_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                                <ChevronDown size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-text-soft" />
                            </div>

                            <div className="hidden sm:flex items-center rounded-full border border-border overflow-hidden">
                                <button
                                    onClick={() => setView("grid")}
                                    className={view === "grid" ? "p-2 bg-bg-soft text-text" : "p-2 text-text-soft"}
                                    aria-label="نمای گرید"
                                >
                                    <Grid2x2 size={16} />
                                </button>
                                <button
                                    onClick={() => setView("list")}
                                    className={view === "list" ? "p-2 bg-bg-soft text-text" : "p-2 text-text-soft"}
                                    aria-label="نمای لیست"
                                >
                                    <List size={16} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* چیپ فیلترهای فعال */}
                    {activeChips.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-5">
                            {activeChips.map((chip, i) => (
                                <button
                                    key={i}
                                    onClick={() => removeChip(chip.group, chip.value)}
                                    className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-bg-soft border border-border text-text"
                                >
                                    {chip.label}
                                    <X size={12} />
                                </button>
                            ))}
                        </div>
                    )}

                    {/* گرید / لیست محصولات */}
                    {pageItems.length === 0 ? (
                        <div className="text-center py-20">
                            <p className="text-sm text-text-soft">محصولی با این فیلترها پیدا نشد.</p>
                            <button onClick={clearFilters} className="mt-3 text-xs font-bold underline text-text">پاک‌کردن فیلترها</button>
                        </div>
                    ) : view === "grid" ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                            {pageItems.map((p) => (
                                <div key={p.id} className="rounded-2xl overflow-hidden bg-surface border border-border">
                                    <div className="relative">
                                        <img src={p.img} alt={p.name} width={400} height={300} className="w-full h-36 md:h-48 object-cover" />
                                        {p.tag && (
                                            <span className={`absolute top-2.5 right-2.5 text-[10px] font-bold px-2.5 py-1 rounded-full text-white ${p.tag.includes("تخفیف") ? "bg-rust" : "bg-green"}`}>
                        {p.tag}
                      </span>
                                        )}
                                    </div>
                                    <div className="p-3.5 md:p-4">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-[10px] font-bold text-text-soft">{p.roast !== "—" ? "رست " + p.roast : p.cat}</span>
                                            <Stars rating={p.rating} />
                                        </div>
                                        <h3 className="font-bold text-sm md:text-base leading-snug text-text">{p.name}</h3>
                                        <div className="flex items-center justify-between mt-3">
                                            <span className="font-extrabold text-sm md:text-base text-text">{toToman(p.price)}</span>
                                        </div>
                                        <button className="w-full mt-3 py-2 rounded-xl text-xs md:text-sm font-bold bg-bg-soft border border-border text-text">افزودن به سبد</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col gap-4">
                            {pageItems.map((p) => (
                                <div key={p.id} className="flex gap-4 rounded-2xl p-4 bg-surface border border-border">
                                    <img src={p.img} alt={p.name} width={200} height={200} className="w-24 h-24 md:w-32 md:h-32 rounded-xl object-cover shrink-0" />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-bold text-text-soft">{p.roast !== "—" ? "رست " + p.roast : p.cat}</span>
                                            <Stars rating={p.rating} />
                                        </div>
                                        <h3 className="font-bold text-sm md:text-base mt-1 text-text">{p.name}</h3>
                                        <p className="text-xs text-text-soft mt-1 hidden md:block">{p.cat} · فرآوری {p.process}</p>
                                        <div className="flex items-center justify-between mt-3">
                                            <span className="font-extrabold text-sm md:text-base text-text">{toToman(p.price)}</span>
                                            <button className="py-2 px-4 rounded-xl text-xs font-bold bg-bg-soft border border-border text-text">افزودن به سبد</button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* صفحه‌بندی */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-center gap-2 mt-10">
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
                </div>
            </section>

            {/* ================= درور فیلتر موبایل ================= */}
            {drawerOpen && (
                <>
                    <div onClick={() => setDrawerOpen(false)} className="lg:hidden fixed inset-0 z-[60] bg-espresso/40" />
                    <div className="lg:hidden fixed inset-y-0 right-0 z-[70] w-[85%] max-w-sm bg-bg overflow-y-auto">
                        <div className="flex items-center justify-between p-5 border-b border-border">
                            <h3 className="font-bold text-text">فیلترها</h3>
                            <button onClick={() => setDrawerOpen(false)} aria-label="بستن" className="p-1 text-text">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-5">
                            <FiltersContent idPrefix="mobile" />
                        </div>
                        <div className="p-5 border-t border-border">
                            <button onClick={() => setDrawerOpen(false)} className="w-full py-3 rounded-full font-bold text-sm bg-gold text-on-gold">
                                نمایش نتایج
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

