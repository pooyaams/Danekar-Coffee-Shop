"use client";

import { useState } from "react";
import Link from "next/link";
import MobileAuth from "@/components/templates/auth/MobileAuth";
import EmailSignup from "@/components/templates/auth/ٍEmailSignup";

export default function SignupPage() {
    const [method, setMethod] = useState("email"); // "phone" | "email"

    return (
        <div className="min-h-screen flex flex-col bg-bg text-text transition-colors duration-300">
            <main className="flex-1 flex items-center justify-center px-5 py-10">
                <div className="w-full max-w-md rounded-3xl p-7 md:p-9 bg-surface border border-border">
                    <h1 className="text-xl md:text-2xl font-extrabold text-center text-text">ساخت حساب کاربری</h1>
                    <p className="text-sm text-text-soft text-center mt-1.5">برای خرید و پیگیری سفارش‌ها ثبت‌نام کن</p>

                    {/* سوییچ روش ثبت‌نام */}
                    <div className="flex p-1 rounded-full bg-bg-soft mt-7">
                        <button
                            onClick={() => setMethod("phone")}
                            className={`flex-1 py-2.5 rounded-full text-sm font-bold transition ${
                                method === "phone" ? "bg-surface text-text shadow" : "text-text-soft"
                            }`}
                        >
                            شماره موبایل
                        </button>
                        <button
                            onClick={() => setMethod("email")}
                            className={`flex-1 py-2.5 rounded-full text-sm font-bold transition ${
                                method === "email" ? "bg-surface text-text shadow" : "text-text-soft"
                            }`}
                        >
                            ایمیل
                        </button>
                    </div>

                    {/* ===== phone ===== */}
                    {method === "phone" && (<MobileAuth mode={"register"}/>)}

                    {/* ===== email ===== */}
                    {method === "email" && (<EmailSignup/>)}

                    <p className="text-center text-sm mt-6 text-text-soft">
                        قبلاً ثبت‌نام کردی؟{" "}
                        <Link href="/login" className="font-bold text-text">وارد شو</Link>
                    </p>
                </div>
            </main>
        </div>
    );
}