"use client";

import { useEffect, useRef, useState } from "react";
import { Sun, Moon, Eye, EyeOff } from "lucide-react";

const OTP_LENGTH = 4;
const OTP_SECONDS = 119;

// ================= صفحه ورود =================
export default function LoginPage() {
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

    // ---------- روش ورود ----------
    const [method, setMethod] = useState("phone"); // "phone" | "email"

    // ---------- مرحله‌ی موبایل ----------
    const [phoneStep, setPhoneStep] = useState(1); // 1: شماره، 2: کد تایید
    const [phone, setPhone] = useState("");
    const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
    const otpRefs = useRef([]);
    const [seconds, setSeconds] = useState(0);

    useEffect(() => {
        if (seconds <= 0) return;
        const timer = setInterval(() => setSeconds((s) => s - 1), 1000);
        return () => clearInterval(timer);
    }, [seconds]);

    function switchMethod(next) {
        setMethod(next);
        setPhoneStep(1);
    }

    function sendOtp() {
        if (phone.trim().length < 10) return;
        setPhoneStep(2);
        setOtp(Array(OTP_LENGTH).fill(""));
        setSeconds(OTP_SECONDS);
        setTimeout(() => otpRefs.current[0]?.focus(), 0);
    }

    function updateOtp(index, value) {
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

    // ---------- ایمیل ----------
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);

    return (
        <div className="bg-bg text-text min-h-screen transition-colors duration-300">
            {/* ================= هدر مینیمال ================= */}
            {/*<header className="border-b border-border">*/}
            {/*    <div className="max-w-7xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between">*/}
            {/*        <a href="#" className="flex items-center gap-2">*/}
            {/*            <div className="w-9 h-9 rounded-full flex items-center justify-center font-black text-sm bg-gold text-on-gold">دان</div>*/}
            {/*            <span className="text-lg font-extrabold tracking-tight text-text">دانه‌کار</span>*/}
            {/*        </a>*/}
            {/*        <button onClick={toggleTheme} aria-label="تغییر حالت رنگ" className="p-2 rounded-full hover:opacity-70 text-text">*/}
            {/*            {isDark ? <Sun size={19} /> : <Moon size={19} />}*/}
            {/*        </button>*/}
            {/*    </div>*/}
            {/*</header>*/}

            {/* ================= کارت ورود ================= */}
            <section className="max-w-md mx-auto px-5 py-14 md:py-20">
                <div className="rounded-3xl p-7 md:p-9 bg-surface border border-border">
                    <h1 className="text-xl md:text-2xl font-extrabold text-center text-text">ورود به حساب کاربری</h1>
                    <p className="text-sm text-text-soft text-center mt-1.5">خوش برگشتی! برای ادامه وارد شو</p>

                    {/* سوییچ روش ورود */}
                    <div className="flex p-1 rounded-full bg-bg-soft mt-7">
                        <button
                            onClick={() => switchMethod("phone")}
                            className={`flex-1 py-2.5 rounded-full text-sm font-bold transition ${
                                method === "phone" ? "bg-surface text-text shadow" : "text-text-soft"
                            }`}
                        >
                            شماره موبایل
                        </button>
                        <button
                            onClick={() => switchMethod("email")}
                            className={`flex-1 py-2.5 rounded-full text-sm font-bold transition ${
                                method === "email" ? "bg-surface text-text shadow" : "text-text-soft"
                            }`}
                        >
                            ایمیل
                        </button>
                    </div>

                    {/* ===== موبایل - مرحله ۱ ===== */}
                    {method === "phone" && phoneStep === 1 && (
                        <div className="mt-6">
                            <label className="text-xs font-bold text-text-soft">شماره موبایل</label>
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
                            <button onClick={sendOtp} className="w-full mt-5 py-3.5 rounded-full font-bold text-sm bg-gold text-on-gold">
                                دریافت کد تایید
                            </button>
                        </div>
                    )}

                    {/* ===== موبایل - مرحله ۲ ===== */}
                    {method === "phone" && phoneStep === 2 && (
                        <div className="mt-6">
                            <p className="text-sm text-text-soft">
                                کد {OTP_LENGTH.toLocaleString("fa-IR")} رقمی ارسال‌شده به شماره‌ی{" "}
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
                                    <button onClick={sendOtp} className="font-bold text-text">ارسال مجدد کد</button>
                                )}
                            </div>

                            <button className="w-full mt-5 py-3.5 rounded-full font-bold text-sm bg-gold text-on-gold">
                                تایید و ورود
                            </button>
                            <button onClick={() => setPhoneStep(1)} className="w-full mt-2.5 py-2 text-xs font-semibold text-text-soft">
                                ویرایش شماره موبایل
                            </button>
                        </div>
                    )}

                    {/* ===== ایمیل ===== */}
                    {method === "email" && (
                        <div className="mt-6">
                            <label className="text-xs font-bold text-text-soft">ایمیل</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                dir="ltr"
                                className="w-full mt-2 px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text text-left placeholder:text-text-soft"
                            />

                            <div className="flex items-center justify-between mt-4">
                                <label className="text-xs font-bold text-text-soft">رمز عبور</label>
                                <a href="#" className="text-xs font-semibold text-text">فراموشی رمز عبور؟</a>
                            </div>
                            <div className="relative mt-2">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    dir="ltr"
                                    className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text text-left placeholder:text-text-soft"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    aria-label="نمایش رمز عبور"
                                    className="absolute top-1/2 -translate-y-1/2 left-3 text-text-soft"
                                >
                                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                </button>
                            </div>

                            <label className="flex items-center gap-2 mt-4 text-xs text-text-soft cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                    className="w-4 h-4 rounded accent-gold"
                                />
                                مرا به‌خاطر بسپار
                            </label>

                            <button className="w-full mt-5 py-3.5 rounded-full font-bold text-sm bg-gold text-on-gold">
                                ورود به حساب
                            </button>
                        </div>
                    )}

                    <p className="text-center text-sm mt-7 text-text-soft">
                        حساب کاربری نداری؟{" "}
                        <a href="#" className="font-bold text-text">ثبت‌نام کن</a>
                    </p>
                </div>
            </section>
        </div>
    );
}