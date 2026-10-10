"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Sun, Moon, Eye, EyeOff } from "lucide-react";
import MobileAuth from "@/components/templates/auth/MobileAuth";
import EmailLogin from "@/components/templates/auth/EmailLogin";

const OTP_LENGTH = 4;
const OTP_SECONDS = 119;

// ================= صفحه ورود =================
export default function LoginPage() {

    // ---------- روش ورود ----------
    const [method, setMethod] = useState("phone"); // "phone" | "email"


    return (
        <div className="min-h-screen flex flex-col bg-bg text-text transition-colors duration-300">

            <main className="flex-1 flex items-center justify-center px-5 py-10">
                <div className="w-full max-w-md rounded-3xl p-7 md:p-9 bg-surface border border-border">
                    <h1 className="text-xl md:text-2xl font-extrabold text-center text-text">ورود به حساب کاربری</h1>
                    <p className="text-sm text-text-soft text-center mt-1.5">خوش برگشتی! برای ادامه وارد شو</p>

                    {/* سوییچ روش ورود */}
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

                    {/* ===== phone  ===== */}
                    {method === "phone" && (<MobileAuth mode={"login"}/>)}

                    {/* ===== email ===== */}
                    {method === "email" && (<EmailLogin/>)}

                    <p className="text-center text-sm mt-7 text-text-soft">
                        حساب کاربری نداری؟{" "}
                        <Link href="/signup" className="font-bold text-text">
                            ثبت‌نام کن
                        </Link>
                    </p>
                </div>
            </main>
        </div>
    );
}