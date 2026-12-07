
import React from "react";
import { toToman } from "@/lib/utils";
import { calculateCartSummary } from "@/lib/cartSummary";
import { ShieldCheck } from "lucide-react";
import Link from "next/link";

function OrderSummary({cartItems, invalidItemsCount, coupon, onSubmit, isSubmitting, isCheckingCoupon}) {
    const {
        subtotal,
        discountAmount,
        shippingFee,
        totalPrice,
    } = calculateCartSummary(
        cartItems,
        coupon?.discountAmount ?? 0
    );

    return (
        <aside className="rounded-2xl p-5 md:p-6 bg-surface border border-border lg:sticky lg:top-24">
            <h2 className="font-bold text-sm md:text-base text-text mb-4">
                خلاصه‌ی سفارش
            </h2>

            {invalidItemsCount > 0 && (
                <div className="mb-4 rounded-xl bg-amber-500/10 border border-amber-500/20 p-3">
                    <p className={"text-xs leading-6 text-amber-700 dark:text-amber-400"}>
                        {invalidItemsCount} قلم نامعتبر از سفارش خارج شده
                        است و در سبد خرید باقی می‌ماند.
                    </p>
                </div>
            )}

            <div className="space-y-3 text-sm pt-4">
                <div className="flex items-center justify-between">
                    <span className="text-text-soft">
                        جمع کل کالاها
                    </span>
                    <span className="font-bold text-text">
                        {toToman(subtotal)}
                    </span>
                </div>

                {discountAmount > 0 && (
                    <div className="flex items-center justify-between">
                        <span className="text-text-soft">
                            تخفیف
                        </span>
                        <span className="font-bold text-rust">
                            − {toToman(discountAmount)}
                        </span>
                    </div>
                )}

                <div className="flex items-center justify-between">
                    <span className="text-text-soft">
                        هزینه‌ی ارسال
                    </span>
                    <span className="font-bold text-text">
                        {toToman(shippingFee)}
                    </span>
                </div>
            </div>

            <div className="flex items-center justify-between pt-4 mt-4 border-t border-border">
                <span className="font-bold text-text">
                    مبلغ قابل پرداخت
                </span>
                <span className="text-lg font-extrabold text-text">
                    {toToman(totalPrice)}
                </span>
            </div>

            <button
                type="button"
                onClick={onSubmit}
                disabled={
                    isSubmitting ||
                    isCheckingCoupon ||
                    cartItems.length === 0
                }
                className="w-full mt-5 py-3.5 rounded-full font-bold text-sm bg-gold text-on-gold disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isSubmitting
                    ? "در حال ثبت سفارش..."
                    : "پرداخت و ثبت سفارش"}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-text-soft mt-3">
                <ShieldCheck size={13} />
                پرداخت از طریق درگاه امن بانکی انجام می‌شود
            </p>

            <Link
                href="/cart"
                className="block text-center text-xs mt-4 text-text-soft hover:text-text"
            >
                بازگشت به سبد خرید
            </Link>
        </aside>
    );
}

export default OrderSummary;
