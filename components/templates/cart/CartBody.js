"use client"
import {useState, useEffect} from "react";
import Image from "next/image";
import {X} from "lucide-react";
import {toToman} from "@/lib/utils"
import Link from "next/link";
import EmptyCart from "@/components/templates/cart/EmptyCart";
import { useCart } from "@/context/CartContext";
import {toast} from "sonner";


function CartBody({cart}) {
    const [couponInput, setCouponInput] = useState("");
    const [appliedCoupon, setAppliedCoupon] = useState("");
    const [isCheckingCoupon, setIsCheckingCoupon] = useState(false);
    const [couponMsg, setCouponMsg] = useState("");

    const {
        cartItems: contextCartItems,
        hydrateCart,
        updateQuantity,
        removeItem,
    } = useCart();

    useEffect(() => {
        hydrateCart(cart.items);
    }, [cart.items, hydrateCart]);

    const cartItems = contextCartItems ?? cart.items;

    const { summary } = cart;

    // price
    let totalProductsPrice = appliedCoupon?.totalPrice ?? cartItems.reduce((total, item) => {
        if (
            item.product?.isActive &&
            item.variant &&
            item.quantity <= item.variant.stock
        ) {
            return total + item.variant.price * item.quantity;
        }

        return total;
    }, 0);
    let discount = appliedCoupon?.discountAmount ?? 0;
    const shippingFee = totalProductsPrice > 0
        ? summary.shippingFee
        : 0;
    let totalPrice = (appliedCoupon?.finalPrice ?? totalProductsPrice) + shippingFee;

    const validateCoupon = async () => {
        if (!couponInput.trim()) {
            setCouponMsg("کد تخفیف را وارد کنید.")
            return;
        }

        try {
            setIsCheckingCoupon(true);

            const response = await fetch("/api/coupon/validate", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    code: couponInput,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setAppliedCoupon(data);
            setCouponMsg(data.message);

        } catch (error) {
            setAppliedCoupon(null);
            setCouponMsg(error.message || "خطا در بررسی کد تخفیف.");
        } finally {
            setIsCheckingCoupon(false);
        }
    };

    if (cartItems.length === 0) return <EmptyCart/>;

    return (
        <section className="max-w-7xl mx-auto px-5 md:px-8 py-8 grid lg:grid-cols-3 gap-8 items-start">

            {/* لیست محصولات */}
            <div className="lg:col-span-2 space-y-4">
                {cartItems.map((item) => (
                    <div key={`${item?.product.slug}-${item?.variant.label}`} className="flex gap-4 rounded-2xl p-4 bg-surface border border-border">
                        <Image
                            src={item?.product.images[0]}
                            alt={item?.name}
                            width={120}
                            height={120}
                            className="w-20 h-20 md:w-24 md:h-24 rounded-xl object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                    <Link href={`/product/${item?.product.slug}`} className="font-bold text-sm md:text-base truncate text-text">{item.product.name}</Link>
                                    <p className="text-xs text-text-soft mt-0.5">{item?.variant.label}</p>
                                </div>
                                <button
                                    onClick={() => removeItem(item._id)}
                                    aria-label="حذف از سبد"
                                    className="shrink-0 p-1.5 rounded-full hover:bg-bg-soft text-rust"
                                >
                                    <X size={16}/>
                                </button>
                            </div>
                            <div className="flex items-end justify-between mt-3">
                                <div className="flex items-center rounded-full border border-border overflow-hidden">
                                    <button
                                        onClick={() => updateQuantity(item, item.quantity + 1)}
                                        className="w-8 h-8 flex items-center justify-center text-sm font-bold hover:bg-bg-soft text-text"
                                    >
                                        +
                                    </button>
                                    <span
                                        className="w-8 text-center text-sm font-bold text-text">{item.quantity.toLocaleString("fa-IR")}</span>
                                    <button
                                        onClick={() => updateQuantity(item, item.quantity - 1)}
                                        className="w-8 h-8 flex items-center justify-center text-sm font-bold hover:bg-bg-soft text-text"
                                    >
                                        −
                                    </button>
                                </div>
                                <span className="font-extrabold text-sm md:text-base text-text">{toToman(item.totalPrice)}</span>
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
                        className="px-4 py-2.5 rounded-xl text-xs font-bold border border-border text-text"
                        onClick={validateCoupon}
                        disabled={isCheckingCoupon}
                    >
                        اعمال
                    </button>
                </div>
                {couponMsg && (
                    <p className={`text-xs mb-4 ${appliedCoupon ? "text-green" : "text-rust"}`}>
                        {couponMsg}
                    </p>
                )}

                <div className="space-y-3 text-sm mt-4">
                    <div className="flex items-center justify-between">
                        <span className="text-text-soft">جمع کل کالاها</span>
                        <span className="font-bold text-text">{toToman(totalProductsPrice)}</span>
                    </div>

                    <div className="flex items-center justify-between">
                        <span className="text-text-soft">تخفیف</span>
                        <span className="font-bold text-rust">{toToman(discount)}</span>
                    </div>

                    <div className="flex items-center justify-between">
                        <span className="text-text-soft">هزینه ارسال</span>
                        <span className="font-bold text-text">{toToman(shippingFee)}</span>
                    </div>
                </div>

                <div className="border-t border-border my-5"/>

                <div className="flex items-center justify-between">
                    <span className="font-bold text-text">مبلغ قابل پرداخت</span>
                    <span className="text-lg font-extrabold text-text">{toToman(totalPrice)}</span>
                </div>

                <button className="w-full mt-6 py-3.5 rounded-full font-bold text-sm bg-gold text-on-gold">
                    تکمیل خرید و پرداخت
                </button>
                <a href="#" className="block text-center text-xs mt-3 text-text-soft hover:text-text">
                    ادامه‌ی خرید
                </a>
            </div>


        </section>
    );
}

export default CartBody;