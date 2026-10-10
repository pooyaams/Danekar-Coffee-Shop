"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Sun, Moon, ShoppingCart, X, Send } from "lucide-react";
import ShopHeader from "@/components/modules/ShopHeader";

// ================= داده‌ها =================
const INITIAL_CART = [
    { id: 1, name: "یرگاچف اتیوپی", variant: "۲۵۰ گرم / دان کامل", price: 285000, qty: 1, img: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=300&auto=format&fit=crop" },
    { id: 2, name: "هوایرا کلمبیا", variant: "۵۰۰ گرم / آسیاب اسپرسو", price: 245000, qty: 2, img: "https://images.unsplash.com/photo-1524350876685-274059332603?q=80&w=300&auto=format&fit=crop" },
    { id: 3, name: "دم‌آوری کلد برو", variant: "۲۵۰ گرم / آسیاب درشت", price: 195000, qty: 1, img: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?q=80&w=300&auto=format&fit=crop" },
];

const UPSELL = [
    { id: 101, name: "بلند اسپرسو خانه", price: 210000, img: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?q=80&w=400&auto=format&fit=crop" },
    { id: 102, name: "سیدامو اردکار", price: 310000, img: "https://images.unsplash.com/photo-1442550528053-c431ecb55509?q=80&w=400&auto=format&fit=crop" },
    { id: 103, name: "میناس ژرایس برزیل", price: 225000, img: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?q=80&w=400&auto=format&fit=crop" },
    { id: 104, name: "کپسول نسپرسو سازگار", price: 165000, img: "https://images.unsplash.com/photo-1497935586047-9242eb4fc795?q=80&w=400&auto=format&fit=crop" },
];

const SHIPPING_FEE = 45000;
const VALID_COUPON = "DANEH10";
const COUPON_RATE = 0.1;

function toToman(n) {
    return n.toLocaleString("fa-IR") + " تومان";
}

// ================= صفحه سبد خرید =================
export default function CartPage() {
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

    // ---------- سبد خرید ----------
    const [cart, setCart] = useState(INITIAL_CART);
    const [couponInput, setCouponInput] = useState("");
    const [couponMsg, setCouponMsg] = useState(null); // { text, ok }
    const [discountRate, setDiscountRate] = useState(0);

    function changeQty(id, delta) {
        setCart((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, qty: Math.max(1, item.qty + delta) } : item
            )
        );
    }

    function removeItem(id) {
        setCart((prev) => prev.filter((item) => item.id !== id));
    }

    function addUpsellToCart(product) {
        setCart((prev) => {
            const existing = prev.find((item) => item.id === product.id);
            if (existing) {
                return prev.map((item) =>
                    item.id === product.id ? { ...item, qty: item.qty + 1 } : item
                );
            }
            return [...prev, { id: product.id, name: product.name, variant: "پیش‌فرض", price: product.price, qty: 1, img: product.img }];
        });
    }

    function applyCoupon() {
        const code = couponInput.trim();
        if (code === VALID_COUPON) {
            setDiscountRate(COUPON_RATE);
            setCouponMsg({ text: "کد تخفیف با موفقیت اعمال شد (۱۰٪).", ok: true });
        } else {
            setDiscountRate(0);
            setCouponMsg({ text: "کد تخفیف نامعتبر است.", ok: false });
        }
    }

    const { subtotal, discount, shipping, total } = useMemo(() => {
        const sub = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
        const disc = Math.round(sub * discountRate);
        const ship = cart.length ? SHIPPING_FEE : 0;
        return { subtotal: sub, discount: disc, shipping: ship, total: sub - disc + ship };
    }, [cart, discountRate]);

    const isEmpty = cart.length === 0;

    return (
        <div className="bg-bg text-text min-h-screen transition-colors duration-300">

            {/* ================= عنوان ================= */}
            <div className="max-w-7xl mx-auto px-5 md:px-8 pt-8 pb-2">
                <h1 className="text-2xl md:text-3xl font-extrabold text-text">سبد خرید</h1>
                <p className="text-sm text-text-soft mt-1">
                    {cart.length.toLocaleString("fa-IR")} محصول در سبد شما
                </p>
            </div>

            {isEmpty ? (
                /* ================= حالت خالی ================= */
                <section className="max-w-7xl mx-auto px-5 md:px-8 py-24 text-center">
                    <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5 bg-bg-soft">
                        <ShoppingCart size={32} className="text-text-soft" />
                    </div>
                    <h2 className="text-lg font-bold mb-2 text-text">سبد خرید شما خالی است</h2>
                    <p className="text-sm text-text-soft mb-6">هنوز محصولی به سبد اضافه نکرده‌اید. یک نگاهی به قهوه‌های ما بندازید.</p>
                    <a href="#" className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm bg-gold text-on-gold">
                        مشاهده فروشگاه
                    </a>
                </section>
            ) : (
                /* ================= بدنه سبد خرید ================= */
                <section className="max-w-7xl mx-auto px-5 md:px-8 py-8 grid lg:grid-cols-3 gap-8 items-start">

                    {/* لیست محصولات */}
                    <div className="lg:col-span-2 space-y-4">
                        {cart.map((item) => (
                            <div key={item.id} className="flex gap-4 rounded-2xl p-4 bg-surface border border-border">
                                <img
                                    src={item.img}
                                    alt={item.name}
                                    width={120}
                                    height={120}
                                    className="w-20 h-20 md:w-24 md:h-24 rounded-xl object-cover shrink-0"
                                />
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <h3 className="font-bold text-sm md:text-base truncate text-text">{item.name}</h3>
                                            <p className="text-xs text-text-soft mt-0.5">{item.variant}</p>
                                        </div>
                                        <button
                                            onClick={() => removeItem(item.id)}
                                            aria-label="حذف از سبد"
                                            className="shrink-0 p-1.5 rounded-full hover:bg-bg-soft text-rust"
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                    <div className="flex items-end justify-between mt-3">
                                        <div className="flex items-center rounded-full border border-border overflow-hidden">
                                            <button
                                                onClick={() => changeQty(item.id, 1)}
                                                className="w-8 h-8 flex items-center justify-center text-sm font-bold hover:bg-bg-soft text-text"
                                            >
                                                +
                                            </button>
                                            <span className="w-8 text-center text-sm font-bold text-text">{item.qty.toLocaleString("fa-IR")}</span>
                                            <button
                                                onClick={() => changeQty(item.id, -1)}
                                                className="w-8 h-8 flex items-center justify-center text-sm font-bold hover:bg-bg-soft text-text"
                                            >
                                                −
                                            </button>
                                        </div>
                                        <span className="font-extrabold text-sm md:text-base text-text">{toToman(item.price * item.qty)}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* خلاصه سفارش */}
                    <div className="rounded-2xl p-6 bg-surface border border-border lg:sticky lg:top-24">
                        <h2 className="font-bold mb-5 text-text">خلاصه سفارش</h2>

                        <div className="flex items-center gap-2 mb-2">
                            <input
                                type="text"
                                value={couponInput}
                                onChange={(e) => setCouponInput(e.target.value)}
                                placeholder="کد تخفیف"
                                className="flex-1 px-4 py-2.5 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft"
                            />
                            <button
                                onClick={applyCoupon}
                                className="px-4 py-2.5 rounded-xl text-xs font-bold border border-border text-text"
                            >
                                اعمال
                            </button>
                        </div>
                        {couponMsg && (
                            <p className={`text-xs mb-4 ${couponMsg.ok ? "text-green" : "text-rust"}`}>
                                {couponMsg.text}
                            </p>
                        )}

                        <div className="space-y-3 text-sm mt-4">
                            <div className="flex items-center justify-between">
                                <span className="text-text-soft">جمع کل کالاها</span>
                                <span className="font-bold text-text">{toToman(subtotal)}</span>
                            </div>
                            {discount > 0 && (
                                <div className="flex items-center justify-between">
                                    <span className="text-text-soft">تخفیف</span>
                                    <span className="font-bold text-rust">− {toToman(discount)}</span>
                                </div>
                            )}
                            <div className="flex items-center justify-between">
                                <span className="text-text-soft">هزینه ارسال</span>
                                <span className="font-bold text-text">{toToman(shipping)}</span>
                            </div>
                        </div>

                        <div className="border-t border-border my-5" />

                        <div className="flex items-center justify-between">
                            <span className="font-bold text-text">مبلغ قابل پرداخت</span>
                            <span className="text-lg font-extrabold text-text">{toToman(total)}</span>
                        </div>

                        <button className="w-full mt-6 py-3.5 rounded-full font-bold text-sm bg-gold text-on-gold">
                            تکمیل خرید و پرداخت
                        </button>
                        <a href="#" className="block text-center text-xs mt-3 text-text-soft hover:text-text">
                            ادامه‌ی خرید
                        </a>
                    </div>
                </section>
            )}

            {/* ================= پیشنهاد محصولات ================= */}
            <section className="max-w-7xl mx-auto px-5 md:px-8 pb-20">
                <h2 className="text-xl md:text-2xl font-extrabold mb-6 text-text">شاید به این محصولات هم علاقه داشته باشید</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                    {UPSELL.map((product) => {
                        const inCart = cart.some((item) => item.id === product.id);
                        return (
                            <div key={product.id} className="rounded-2xl overflow-hidden bg-surface border border-border">
                                <img src={product.img} alt={product.name} width={400} height={300} className="w-full h-32 md:h-40 object-cover" />
                                <div className="p-3">
                                    <div className="text-sm font-bold leading-snug text-text">{product.name}</div>
                                    <div className="text-sm font-extrabold mt-1.5 text-text">{toToman(product.price)}</div>
                                    {inCart ? (
                                        <button
                                            disabled
                                            className="w-full mt-2.5 py-2 rounded-xl text-xs font-bold bg-gold-soft-light text-on-gold-soft cursor-default"
                                        >
                                            موجود در سبد خرید
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => addUpsellToCart(product)}
                                            className="w-full mt-2.5 py-2 rounded-xl text-xs font-bold bg-bg-soft border border-border text-text"
                                        >
                                            افزودن به سبد
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}

// export const metadata = {
//     title: "سبد خرید"
// }