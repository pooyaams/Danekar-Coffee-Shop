
"use client";

import { useState } from "react";
import { Mail, Phone, CircleCheck } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { normalizeDigits } from "@/lib/utils";
import ContactRow from "./ContactRow";

export default function ProfileContactSection() {
    const { user, fetchUser } = useAuth();

    const [phoneStep, setPhoneStep] = useState(1);
    const [phoneInput, setPhoneInput] = useState("");
    const [code, setCode] = useState("");

    const [isPhoneSending, setIsPhoneSending] = useState(false);
    const [isPhoneVerifying, setIsPhoneVerifying] = useState(false);

    const [isEmailLoading, setIsEmailLoading] = useState(false);
    const [email, setEmail] = useState("");

    const hasPhone = Boolean(user?.phone);
    const hasEmail = Boolean(user?.email);

    const handleSendPhoneCode = async (e) => {
        e.preventDefault();

        const phone = normalizeDigits(phoneInput.trim());

        if (!/^09\d{9}$/.test(phone)) {
            toast.error("شماره موبایل معتبر نیست.");
            return;
        }

        try {
            setIsPhoneSending(true);

            const response = await fetch(
                "/api/account/profile/phone/send",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ phone }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "خطا در ارسال کد تأیید.");
            }

            setPhoneInput(phone);
            setPhoneStep(2);
            setCode("");

            toast.success(data.message);
        } catch (error) {
            toast.error(error.message || "خطا در ارسال کد تأیید.");
        } finally {
            setIsPhoneSending(false);
        }
    };

    const handleVerifyPhone = async (e) => {
        e.preventDefault();

        const phone = normalizeDigits(phoneInput.trim());
        const normalizedCode = normalizeDigits(code.trim());

        if (!/^09\d{9}$/.test(phone)) {
            toast.error("شماره موبایل معتبر نیست.");
            setPhoneStep(1);
            return;
        }

        if (!/^\d{5}$/.test(normalizedCode)) {
            toast.error("کد تأیید باید ۵ رقم باشد.");
            return;
        }

        try {
            setIsPhoneVerifying(true);

            const response = await fetch(
                "/api/account/profile/phone/verify",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        phone,
                        code: normalizedCode,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "خطا در تأیید شماره موبایل.");
            }

            await fetchUser();

            setPhoneInput("");
            setCode("");
            setPhoneStep(1);

            toast.success(data.message);
        } catch (error) {
            toast.error(error.message || "خطا در تأیید شماره موبایل.");
        } finally {
            setIsPhoneVerifying(false);
        }
    };

    const handleEmailSubmit = async (e) => {
        e.preventDefault();

        const normalizedEmail = email.trim().toLowerCase();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            toast.error("فرمت ایمیل معتبر نیست.");
            return;
        }

        try {
            setIsEmailLoading(true);

            const response = await fetch("/api/account/profile/email", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: normalizedEmail,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "خطا در ثبت ایمیل.");
            }

            await fetchUser();

            setEmail("");

            toast.success(data.message);
        } catch (error) {
            toast.error(error.message || "خطا در ثبت ایمیل.");
        } finally {
            setIsEmailLoading(false);
        }
    };

    return (
        <section className="rounded-2xl p-5 md:p-6 bg-surface border border-border">
            <h2 className="font-bold text-sm md:text-base text-text">
                راه‌های ورود
            </h2>

            <p className="text-xs text-text-soft mt-1 leading-6">
                با هر کدام از این راه‌ها می‌توانید وارد حساب خود شوید.
            </p>

            <div className="divide-y divide-border mt-4">
                <ContactRow
                    icon={Phone}
                    label="شماره موبایل"
                    value={user?.phone}
                    isVerified={user?.isPhoneVerified}
                />

                <ContactRow
                    icon={Mail}
                    label="ایمیل"
                    value={user?.email}
                    isVerified={user?.isEmailVerified}
                />
            </div>

            {!hasPhone && (
                <div className="mt-5 pt-5 border-t border-border">
                    <h3 className="text-sm font-bold text-text">
                        افزودن شماره موبایل
                    </h3>

                    {phoneStep === 1 ? (
                        <form onSubmit={handleSendPhoneCode}>
                            <input
                                type="tel"
                                inputMode="numeric"
                                maxLength={11}
                                dir="ltr"
                                value={phoneInput}
                                onChange={(e) => setPhoneInput(e.target.value)}
                                placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                                disabled={isPhoneSending}
                                className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft mt-3 text-left"
                            />

                            <button
                                type="submit"
                                disabled={isPhoneSending}
                                className="mt-3 px-6 py-2.5 rounded-full text-sm font-bold bg-gold text-on-gold disabled:opacity-50"
                            >
                                {isPhoneSending
                                    ? "در حال ارسال..."
                                    : "دریافت کد تأیید"}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleVerifyPhone}>
                            <p className="text-xs text-text-soft mt-3 leading-6">
                                کد ارسال‌شده به{" "}
                                <span dir="ltr" className="font-bold text-text">
                                    {phoneInput}
                                </span>{" "}
                                را وارد کنید.
                            </p>

                            <input
                                type="text"
                                inputMode="numeric"
                                maxLength={5}
                                dir="ltr"
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                placeholder="•••••"
                                disabled={isPhoneVerifying}
                                className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft mt-3 text-center tracking-widest"
                            />

                            <div className="flex items-center gap-3 mt-3">
                                <button
                                    type="submit"
                                    disabled={isPhoneVerifying}
                                    className="px-6 py-2.5 rounded-full text-sm font-bold bg-gold text-on-gold disabled:opacity-50"
                                >
                                    {isPhoneVerifying
                                        ? "در حال بررسی..."
                                        : "تأیید و ثبت"}
                                </button>

                                <button
                                    type="button"
                                    disabled={isPhoneVerifying}
                                    onClick={() => {
                                        setPhoneStep(1);
                                        setCode("");
                                    }}
                                    className="text-xs font-semibold text-text-soft hover:text-text"
                                >
                                    ویرایش شماره
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            )}

            {!hasEmail && (
                <div className="mt-5 pt-5 border-t border-border">
                    <h3 className="text-sm font-bold text-text">
                        افزودن ایمیل
                    </h3>

                    <form onSubmit={handleEmailSubmit}>
                        <input
                            type="email"
                            dir="ltr"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft mt-3 text-left"
                        />

                        <button
                            type="submit"
                            disabled={isEmailLoading}
                            className="mt-3 px-6 py-2.5 rounded-full text-sm font-bold bg-gold text-on-gold disabled:opacity-50"
                        >
                            {isEmailLoading ? "در حال ثبت..." : "ثبت ایمیل"}
                        </button>
                    </form>

                    <p className="text-xs text-text-soft mt-2 leading-6">
                        ایمیل بدون ارسال کد تأیید به حساب شما اضافه خواهد شد.
                    </p>
                </div>
            )}

            {hasPhone && hasEmail && (
                <p className="mt-5 pt-5 border-t border-border text-xs text-text-soft leading-6 flex items-center gap-2">
                    <CircleCheck size={15} />
                    هر دو راه ورود برای حساب شما ثبت شده است.
                </p>
            )}
        </section>
    );
}
