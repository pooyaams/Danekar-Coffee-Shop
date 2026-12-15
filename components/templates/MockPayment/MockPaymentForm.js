"use client";

import {useState} from "react";
import {CreditCard, ShieldCheck, AlertTriangle} from "lucide-react";

import {toToman} from "@/lib/utils";

export default function MockPaymentForm({
                                            attemptId,
                                            orderId,
                                            amount,
                                            trackingCode,
                                            canSubmit,
                                            isRetry,
                                            orderStatus,
                                            paymentStatus,
                                            isExpired
                                        }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handlePayment() {
        if (loading || !canSubmit) return;

        setLoading(true);
        setError("");

        try {
            const response = await fetch("/api/payment/verify", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({attemptId}),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "تأیید پرداخت با خطا مواجه شد."
                );
            }

            window.location.assign(
                `/checkout/result?orderId=${encodeURIComponent(orderId)}`
            );
        } catch (error) {
            setError(
                error.message || "خطایی در ارتباط با سرور رخ داد."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="w-full max-w-md rounded-3xl p-7 md:p-9 bg-surface border border-border">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-gold text-on-gold mx-auto mb-5">
                <CreditCard size={30}/>
            </div>

            <h1 className="text-xl md:text-2xl font-extrabold text-text text-center">
                درگاه پرداخت آزمایشی
            </h1>

            <p className="text-sm text-text-soft text-center mt-2 leading-7">
                این صفحه صرفاً برای شبیه‌سازی پرداخت در محیط توسعه دانه‌کار است.
            </p>

            <div className="rounded-2xl p-4 mt-6 bg-bg-soft border border-border">
                <div className="flex justify-between items-center gap-3">
                    <span className="text-xs text-text-soft">
                        {isRetry ? "مبلغ سفارش" : "مبلغ قابل پرداخت"}
                    </span>

                    <span className="font-extrabold text-lg text-text">
                        {toToman(amount)}
                    </span>
                </div>

                <div className="flex justify-between items-center gap-3 mt-4 pt-4 border-t border-border">
                    <span className="text-xs text-text-soft">
                        شماره پیگیری سفارش
                    </span>

                    <span
                        dir="ltr"
                        className="text-sm font-bold text-text"
                    >
                        {trackingCode}
                    </span>
                </div>
            </div>

            {!canSubmit && (
                <div className="flex gap-2 items-start mt-5 p-3 rounded-xl bg-bg-soft border border-border">
                    <AlertTriangle
                        size={18}
                        className="text-amber-500 shrink-0 mt-0.5"
                    />

                    <p className="text-xs text-text-soft leading-6">
                        {isExpired
                            ? "مهلت ۱۰ دقیقه‌ای پرداخت این سفارش به پایان رسیده است. برای خرید مجدد باید سفارش جدیدی ثبت کنید."
                            : paymentStatus === "paid" &&
                            orderStatus === "review_required"
                                ? "پرداخت این سفارش قبلاً انجام شده و سفارش برای بررسی به پشتیبانی ارجاع شده است."
                                : paymentStatus === "paid" &&
                                orderStatus !== "pending"
                                    ? "پرداخت این سفارش قبلاً انجام شده است."
                                    : "این سفارش در حال حاضر امکان پرداخت ندارد."}
                    </p>
                </div>
            )}

            {error && (
                <p className="text-sm text-rust text-center mt-4">
                    {error}
                </p>
            )}

            <button
                type="button"
                onClick={handlePayment}
                disabled={!canSubmit || loading}
                className="w-full flex items-center justify-center gap-2 mt-6 py-3 rounded-full text-sm font-bold bg-gold text-on-gold disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <ShieldCheck size={18}/>

                {loading
                    ? "در حال بررسی..."
                    : isRetry
                        ? "تلاش مجدد برای تکمیل سفارش"
                        : "پرداخت موفق"}
            </button>

            <p className="text-[11px] text-text-soft text-center mt-4 leading-6">
                {isRetry
                    ? "پرداخت قبلاً تأیید شده است؛ این عملیات فقط برای تلاش مجدد جهت تکمیل سفارش انجام می‌شود."
                    : "در محیط آزمایشی با انتخاب این گزینه، پرداخت موفق شبیه‌سازی می‌شود."}
            </p>
        </div>
    );
}
