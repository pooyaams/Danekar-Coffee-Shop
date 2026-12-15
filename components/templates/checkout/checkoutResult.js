"use client";

import {useState} from "react";
import Link from "next/link";
import {Check, X, Copy, AlertTriangle} from "lucide-react";
import {toToman} from "@/lib/utils";
import {toast} from "sonner";

export default function CheckoutResult({status = "failed", trackingCode, amount, date}) {
    const [copied, setCopied] = useState(false);

    const isSuccess = status === "success";
    const isFailed = status === "failed";

    async function copyCode() {
        try {
            await navigator.clipboard.writeText(trackingCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.info("لطفا کد پیگیری را به صورت دستی کپی کنید.")
        }
    }

    const resultContent = {
        success: {
            title: "پرداخت با موفقیت انجام شد",
            description:
                "پرداخت شما تأیید شده و سفارش برای پردازش ثبت شده است. جزئیات سفارش را می‌توانید در بخش سفارش‌های من ببینید.",
            icon: <Check size={30}/>,
            iconClass: "bg-green",
            codeTitle: "شماره پیگیری سفارش",
        },
        review: {
            title: "پرداخت موفق؛ سفارش نیازمند بررسی",
            description:
                "مبلغ سفارش با موفقیت پرداخت شده، اما به دلیل مشکلی در تأمین سفارش، برای بررسی دستی به فروشگاه ارجاع داده شده است. پرداخت شما محفوظ است.",
            icon: <AlertTriangle size={30}/>,
            iconClass: "bg-amber-500",
            codeTitle: "شماره پیگیری سفارش",
        },
        failed: {
            title: "پرداخت ناموفق بود",
            description:
                "پرداخت شما تأیید نشده است. می‌توانید دوباره به سبد خرید برگردید و فرایند سفارش را انجام دهید.",
            icon: <X size={30}/>,
            iconClass: "bg-rust",
            codeTitle: "شماره پیگیری سفارش",
        },
    };

    const content = resultContent[status];

    return (
        <main className="min-h-[70vh] flex items-center justify-center px-5 py-12">
            <div className="w-full max-w-md rounded-3xl p-7 md:p-9 text-center bg-surface border border-border">
                <div
                    className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5 text-white ${content.iconClass}`}
                >
                    {content.icon}
                </div>

                <h1 className="text-xl md:text-2xl font-extrabold text-text">
                    {content.title}
                </h1>

                <p className="text-sm text-text-soft mt-2 leading-7">
                    {content.description}
                </p>

                <div className="rounded-2xl p-4 mt-6 text-right bg-bg-soft border border-border">
                    <div className="text-xs text-text-soft">
                        {content.codeTitle}
                    </div>

                    <div className="flex items-center justify-between gap-3 mt-1.5">
                        <span
                            dir="ltr"
                            className="text-base font-extrabold tracking-wide text-text"
                        >
                            {trackingCode}
                        </span>

                        <button
                            type="button"
                            onClick={copyCode}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-surface border border-border text-text"
                        >
                            {copied ? (
                                <Check size={13}/>
                            ) : (
                                <Copy size={13}/>
                            )}
                            {copied ? "کپی شد" : "کپی"}
                        </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-border">
                        <div>
                            <div className="text-[11px] text-text-soft">
                                مبلغ سفارش
                            </div>
                            <div className="text-sm font-bold mt-0.5 text-text">
                                {toToman(amount)}
                            </div>
                        </div>

                        <div>
                            <div className="text-[11px] text-text-soft">
                                تاریخ ثبت سفارش
                            </div>
                            <div className="text-sm font-bold mt-0.5 text-text">
                                {date}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-3 mt-6">
                    {isFailed && (
                        <Link
                            href="/cart"
                            className="py-3 rounded-full text-sm font-bold bg-gold text-on-gold"
                        >
                            بازگشت به سبد خرید
                        </Link>
                    )}

                    <Link
                        href="/"
                        className={
                            isSuccess
                                ? "py-3 rounded-full text-sm font-bold bg-gold text-on-gold"
                                : "py-3 rounded-full text-sm font-bold border border-border text-text"
                        }
                    >
                        بازگشت به صفحه اصلی فروشگاه
                    </Link>

                    <Link
                        href="/app/(account)/account/orders/orders"
                        className="py-3 rounded-full text-sm font-bold border border-border text-text"
                    >
                        سفارش‌های من
                    </Link>
                </div>
            </div>
        </main>
    );
}
