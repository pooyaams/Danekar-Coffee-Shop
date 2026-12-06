"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";

import { toToman } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { calculateCartSummary } from "@/lib/cartSummary";
import { verifyCouponCode } from "@/lib/verifyCoupon";

import EmptyCart from "@/components/templates/cart/EmptyCart";

function getValidationMessage(error) {
    switch (error) {
        case "product_not_found":
            return "این محصول دیگر در دسترس نیست.";

        case "product_inactive":
            return "این محصول در حال حاضر غیرفعال است.";

        case "variant_not_found":
            return "تنوع انتخاب‌شده دیگر موجود نیست.";

        case "invalid_quantity":
            return "تعداد انتخاب‌شده معتبر نیست.";

        case "invalid_grind":
            return "نوع آسیاب انتخاب‌شده معتبر نیست.";

        case "insufficient_stock":
            return "موجودی کافی نیست. این قلم در مبلغ و سفارش محاسبه نمی‌شود.";

        default:
            return "این قلم در حال حاضر قابل سفارش نیست.";
    }
}

function CartBody({ cart }) {
    const [couponInput, setCouponInput] = useState("");
    const [appliedCoupon, setAppliedCoupon] = useState(null);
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

    const {
        subtotal,
        discountAmount,
        shippingFee,
        totalPrice,
        validProducts,
        hasInvalidItems,
    } = calculateCartSummary(
        cartItems,
        appliedCoupon?.discountAmount ?? 0
    );

    const canCheckout = validProducts > 0 && subtotal > 0;

    const validateCoupon = async () => {
        if (!couponInput.trim()) {
            setCouponMsg("کد تخفیف را وارد کنید.");
            return;
        }

        try {
            setIsCheckingCoupon(true);

            const data = await verifyCouponCode(couponInput);

            setAppliedCoupon(data);
            setCouponMsg(data.message);
        } catch (error) {
            setAppliedCoupon(null);
            setCouponMsg(
                error.message || "خطا در بررسی کد تخفیف."
            );
        } finally {
            setIsCheckingCoupon(false);
        }
    };

    if (cartItems.length === 0) {
        return <EmptyCart />;
    }

    const checkoutUrl = appliedCoupon?.coupon?.code
        ? `/checkout?coupon=${encodeURIComponent(appliedCoupon.coupon.code)}`
        : "/checkout";

    return (
        <section className="max-w-7xl mx-auto px-5 md:px-8 py-8 grid lg:grid-cols-3 gap-8 items-start">

            {/* لیست محصولات */}
            <div className="lg:col-span-2 space-y-4">

                {hasInvalidItems && (
                    <div className="rounded-xl border border-rust/30 bg-bg-soft p-4">
                        <p className="text-sm font-bold text-rust">
                            بعضی از اقلام سبد خرید قابل سفارش نیستند.
                        </p>
                        <p className="text-xs text-text-soft mt-1">
                            این اقلام در مبلغ نهایی و سفارش شما محاسبه نمی‌شوند.
                            می‌توانید آن‌ها را حذف کنید یا تعدادشان را تغییر دهید.
                        </p>
                    </div>
                )}

                {cartItems.map((item) => {
                    const isValid = item.isValid;
                    const product = item.product;
                    const variant = item.variant;
                    const image = product?.images?.[0];

                    const productId = product?._id?.toString();
                    const variantId = variant?._id?.toString();

                    const otherQuantity = cartItems.reduce((total, otherItem) => {
                        if (otherItem._id === item._id) {
                            return total;
                        }

                        const sameProduct =
                            otherItem.product?._id?.toString() === productId;

                        const sameVariant =
                            otherItem.variant?._id?.toString() === variantId;

                        return sameProduct && sameVariant
                            ? total + otherItem.quantity
                            : total;
                    }, 0);

                    const canIncrease =
                        Boolean(product?.isActive && variant) &&
                        item.quantity + otherQuantity < variant.stock;

                    return (
                        <div
                            key={item._id}
                            className={`flex gap-4 rounded-2xl p-4 bg-surface border ${
                                isValid
                                    ? "border-border"
                                    : "border-rust/40"
                            }`}
                        >
                            {/* تصویر محصول */}
                            {image ? (
                                <Image
                                    src={image}
                                    alt={product?.name || "محصول"}
                                    width={120}
                                    height={120}
                                    className="w-20 h-20 md:w-24 md:h-24 rounded-xl object-cover shrink-0"
                                />
                            ) : (
                                <div className="w-20 h-20 md:w-24 md:h-24 rounded-xl bg-bg-soft shrink-0 flex items-center justify-center">
                                    <span className="text-xs text-text-soft">
                                        بدون تصویر
                                    </span>
                                </div>
                            )}

                            <div className="flex-1 min-w-0">

                                {/* نام و مشخصات محصول */}
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        {product?.slug ? (
                                            <Link
                                                href={`/product/${product.slug}`}
                                                className="font-bold text-sm md:text-base truncate text-text"
                                            >
                                                {product.name}
                                            </Link>
                                        ) : (
                                            <p className="font-bold text-sm md:text-base text-text">
                                                {product?.name || "محصول نامشخص"}
                                            </p>
                                        )}

                                        <p className="text-xs text-text-soft mt-2">
                                            <span>
                                                {variant?.label || "تنوع ناموجود"}
                                            </span>

                                            {item.grind && (
                                                <span> - {item.grind}</span>
                                            )}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => removeItem(item._id)}
                                        aria-label="حذف از سبد"
                                        className="shrink-0 p-1.5 rounded-full hover:bg-bg-soft text-rust"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>

                                {/* وضعیت نامعتبر بودن */}
                                {!isValid && (
                                    <p className="text-xs text-rust mt-3 leading-6">
                                        {getValidationMessage(item.validationError)}
                                    </p>
                                )}

                                {/* تعداد و قیمت */}
                                <div className="flex items-end justify-between mt-3">
                                    <div className="flex items-center rounded-full border border-border overflow-hidden">
                                        <button
                                            type="button"
                                            disabled={!canIncrease}
                                            title={!canIncrease ? "موجودی کافی نیست" : "افزایش تعداد"}
                                            onClick={() =>
                                                updateQuantity(item, item.quantity + 1)
                                            }
                                            className="w-8 h-8 flex items-center justify-center text-sm font-bold hover:bg-bg-soft text-text disabled:opacity-30 disabled:cursor-not-allowed"
                                        >
                                            +
                                        </button>

                                        <span className="w-8 text-center text-sm font-bold text-text">
                                            {item.quantity.toLocaleString("fa-IR")}
                                        </span>

                                        <button
                                            type="button"
                                            disabled={item.quantity <= 1}
                                            onClick={() =>
                                                updateQuantity(
                                                    item,
                                                    item.quantity - 1
                                                )
                                            }
                                            className="w-8 h-8 flex items-center justify-center text-sm font-bold hover:bg-bg-soft text-text disabled:opacity-40 disabled:cursor-not-allowed"
                                        >
                                            −
                                        </button>
                                    </div>

                                    <span
                                        className={`font-extrabold text-sm md:text-base ${
                                            isValid
                                                ? "text-text"
                                                : "text-text-soft line-through"
                                        }`}
                                    >
                                        {toToman(item.totalPrice)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* خلاصه سفارش */}
            <div className="rounded-2xl p-6 bg-surface border border-border lg:sticky lg:top-24">
                <h2 className="font-bold mb-5 text-text">
                    خلاصه سفارش
                </h2>

                {/* کد تخفیف */}
                <div className="flex items-center gap-2 mb-2">
                    <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="کد تخفیف"
                        className="flex-1 min-w-0 px-4 py-2.5 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft"
                    />

                    <button
                        type="button"
                        className="px-4 py-2.5 rounded-xl text-xs font-bold border border-border text-text disabled:opacity-50"
                        onClick={validateCoupon}
                        disabled={isCheckingCoupon}
                    >
                        {isCheckingCoupon ? "..." : "اعمال"}
                    </button>
                </div>

                {couponMsg && (
                    <p
                        className={`text-xs mb-4 ${
                            appliedCoupon ? "text-green" : "text-rust"
                        }`}
                    >
                        {couponMsg}
                    </p>
                )}

                <div className="space-y-3 text-sm mt-4">
                    <div className="flex items-center justify-between">
                        <span className="text-text-soft">
                            جمع کل کالاهای معتبر
                        </span>
                        <span className="font-bold text-text">
                            {toToman(subtotal)}
                        </span>
                    </div>

                    <div className="flex items-center justify-between">
                        <span className="text-text-soft">
                            تخفیف
                        </span>
                        <span className="font-bold text-rust">
                            {toToman(discountAmount)}
                        </span>
                    </div>

                    <div className="flex items-center justify-between">
                        <span className="text-text-soft">
                            هزینه ارسال
                        </span>
                        <span className="font-bold text-text">
                            {toToman(shippingFee)}
                        </span>
                    </div>
                </div>

                <div className="border-t border-border my-5" />

                <div className="flex items-center justify-between">
                    <span className="font-bold text-text">
                        مبلغ قابل پرداخت
                    </span>
                    <span className="text-lg font-extrabold text-text">
                        {toToman(totalPrice)}
                    </span>
                </div>

                {/* پرداخت */}
                {canCheckout ? (
                    <Link
                        href={checkoutUrl}
                        className="block text-center w-full mt-6 py-3.5 rounded-full font-bold text-sm bg-gold text-on-gold"
                    >
                        تکمیل خرید و پرداخت
                    </Link>
                ) : (
                    <button
                        type="button"
                        disabled
                        className="w-full mt-6 py-3.5 rounded-full font-bold text-sm bg-bg-soft text-text-soft cursor-not-allowed"
                    >
                        کالای قابل سفارش وجود ندارد
                    </button>
                )}

                <Link
                    href="/shop"
                    className="block text-center text-xs mt-3 text-text-soft hover:text-text"
                >
                    ادامه‌ی خرید
                </Link>
            </div>
        </section>
    );
}

export default CartBody;
