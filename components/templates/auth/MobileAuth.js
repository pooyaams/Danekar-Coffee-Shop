"use client"
import React, {useEffect, useRef, useState} from 'react';
import {toast} from "sonner";
import Link from "next/link";
import {useRouter} from "next/navigation";
import Loader from "@/components/modules/Loader"
import {useAuth} from "@/context/AuthContext";

const OTP_LENGTH = 5;
const OTP_SECONDS = 15;

function MobileAuth({mode}) {

    const [fullName, setFullName] = useState("");
    const [phoneStep, setPhoneStep] = useState(1);
    const [phone, setPhone] = useState("");
    const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
    const otpRefs = useRef([]);
    const [seconds, setSeconds] = useState(0);
    const [agreed, setAgreed] = useState(false);
    const [isSendingOtp, setIsSendingOtp] = useState(false);
    const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

    const router = useRouter();
    const {fetchUser} = useAuth();

    useEffect(() => {
        if (seconds <= 0) return;
        const timer = setInterval(() => setSeconds((s) => s - 1), 1000);
        return () => clearInterval(timer);
    }, [seconds]);

    async function sendOtp() {
        if (isSendingOtp) return;

        if (!/^09\d{9}$/.test(phone)) {
            toast.error("شماره موبایل معتبر نیست.");
            return;
        }

        if (
            mode === "register" &&
            (fullName.trim().length < 3 || fullName.trim().length > 30)
        ) {
            toast.warning("نام و نام خانوادگی باید حداقل ۳ و حداکثر ۳۰ کاراکتر باشد.");
            return;
        }

        setIsSendingOtp(true);

        try {
            const res = await fetch("/api/auth/otp/send", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    fullName,
                    phone,
                    purpose: mode,
                }),
            });

            const data = await res.json();

            if (res.ok) {
                toast.success("کد تأیید برای شما ارسال شد.");

                setPhoneStep(2);
                setOtp(Array(OTP_LENGTH).fill(""));
                setSeconds(OTP_SECONDS);

                setTimeout(() => {
                    otpRefs.current[0]?.focus();
                }, 0);
            } else {
                toast.error(data.message || "ارسال کد تأیید ناموفق بود.");
            }
        } catch (error) {
            toast.error("خطا در ارتباط با سرور.");
        } finally {
            setIsSendingOtp(false);
        }
    }

    async function updateOtp(index, value) {
        const digit = value.replace(/[^0-9]/g, "").slice(-1);
        setOtp((prev) => {
            const next = [...prev];
            next[index] = digit;
            return next;
        });
        if (digit && index < OTP_LENGTH - 1) {
            otpRefs.current[index + 1]?.focus();
        }
    }

    async function verifyOtp() {
        if (isVerifyingOtp) return;

        const code = otp.join("");

        if (!new RegExp(`^\\d{${OTP_LENGTH}}$`).test(code)) {
            toast.error("لطفاً کد تأیید را کامل وارد کنید.");
            return;
        }

        setIsVerifyingOtp(true);

        try {
            const res = await fetch("/api/auth/otp/verify", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    phone,
                    code,
                    purpose: mode,
                }),
            });

            const data = await res.json();

            if (res.ok) {
                toast.success(data.message);

                fetchUser();

                setTimeout(() => {
                    router.push("/");
                }, 1000);
            } else {
                toast.error(data.message || "تأیید کد ناموفق بود.");
            }
        } catch (error) {
            toast.error("خطا در ارتباط با سرور.");
        } finally {
            setIsVerifyingOtp(false);
        }
    }

    function handleOtpKeyDown(index, e) {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            otpRefs.current[index - 1]?.focus();
        }
    }

    function formatTime(s) {
        const m = String(Math.floor(s / 60)).padStart(2, "0");
        const sec = String(s % 60).padStart(2, "0");
        return `${m}:${sec}`.replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
    }

    return (
        <div>
            {/* ===== موبایل - مرحله ۱ ===== */}
            {phoneStep === 1 && (
                <div className="mt-6">
                    {mode === "register" && (
                        <>
                            <label className="text-xs font-bold text-text-soft">نام و نام خانوادگی</label>
                            <input
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder="مثلاً پویا یوسفی"
                                className="w-full mt-2 px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft"
                            />
                        </>)
                    }

                    <label className="text-xs font-bold text-text-soft block mt-4">شماره موبایل</label>
                    <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={11}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                        dir="ltr"
                        className="w-full mt-2 px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text text-left placeholder:text-text-soft"
                    />

                    <button onClick={sendOtp} disabled={(!agreed || isSendingOtp) && mode === "register"}
                            className="mt-5 w-full rounded-full bg-gold py-3.5 text-sm font-bold text-black disabled:opacity-50">
                        {isSendingOtp ? <Loader size={"sm"}/> : "دریافت کد تایید"}
                    </button>

                    {mode === "register" && (<label className="flex items-start gap-2 mt-5 text-xs text-text-soft cursor-pointer">
                        <input
                            type="checkbox"
                            checked={agreed}
                            onChange={(e) => setAgreed(e.target.checked)}
                            className="w-4 h-4 rounded accent-gold"
                        />
                        <span>
                            با{" "}
                            <Link href="/terms" className="font-semibold text-text">قوانین و مقررات</Link>
                            {" "}دانه‌کار موافقم
                        </span>
                    </label>)}
                </div>
            )}

            {phoneStep === 2 && (
                <div className="mt-6">
                    <p className="text-sm text-text-soft">
                        کد {OTP_LENGTH.toLocaleString("fa-IR")} رقمی ارسال‌شده به شماره‌ی {" "}
                        <span dir="ltr" className="font-bold text-text inline-block">{phone}</span> را وارد کنید
                    </p>

                    <div dir="ltr" className="flex gap-2.5 justify-center mt-5">
                        {otp.map((digit, i) => (
                            <input
                                key={i}
                                ref={(el) => (otpRefs.current[i] = el)}
                                value={digit}
                                onChange={(e) => updateOtp(i, e.target.value)}
                                onKeyDown={(e) => handleOtpKeyDown(i, e)}
                                inputMode="numeric"
                                maxLength={1}
                                className="w-11 h-[3.25rem] text-center text-xl font-extrabold rounded-xl border border-border bg-bg-soft text-text"
                            />
                        ))}
                    </div>

                    <div className="flex items-center justify-center gap-1.5 mt-4 text-xs text-text-soft">
                        {seconds > 0 ? (
                            <span>ارسال مجدد کد تا {formatTime(seconds)}</span>
                        ) : (
                            <button onClick={sendOtp} disabled={isSendingOtp} className="font-bold text-text">
                                {isSendingOtp ? <Loader size={"sm"}/> : "ارسال مجدد کد"}
                            </button>
                        )}
                    </div>

                    <button onClick={verifyOtp} type={"button"} disabled={isVerifyingOtp && mode === "register"}
                            className="w-full mt-5 py-3.5 rounded-full font-bold text-sm bg-gold text-on-gold">
                        {isVerifyingOtp ? <Loader size={"sm"}/> : "تایید و ساخت حساب"}
                    </button>
                    <button onClick={() => setPhoneStep(1)}
                            className="w-full mt-2.5 py-2 text-xs font-semibold text-text-soft">
                        ویرایش شماره موبایل
                    </button>
                </div>
            )}
        </div>
    );
}

export default MobileAuth;