import React, {useState} from 'react';
import {getPasswordScore} from "@/lib/utils";
import {Eye, EyeOff } from "lucide-react";
import {toast} from "sonner";
import Link from "next/link";
import Loader from "@/components/modules/Loader"
import {useAuth} from "@/context/AuthContext";
import {useRouter} from "next/navigation";

const STRENGTH_LABELS = ["ضعیف", "متوسط", "قوی"];
const STRENGTH_COLORS = ["bg-rust", "bg-yellow", "bg-green"];

function EmailSignup() {
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [agreed, setAgreed] = useState(false);

    const {fetchUser} = useAuth();
    const router = useRouter();

    const passwordScore = getPasswordScore(password);

    async function handleSignup() {
        if (isLoading) return;

        if (fullName.trim().length < 3 || fullName.trim().length > 30) {
            return toast.warning("نام و نام خانوادگی باید حداقل ۳ و حداکثر ۳۰ کاراکتر باشد.");
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return toast.warning("لطفا از ایمیل معتبر استفاده کنید.")
        }

        if (password.trim().length < 8){
            return toast.warning("رمز عبور باید بیشتر از 8 کاراکتر باشد.")
        }

        setIsLoading(b => !b)

        const res = await fetch("/api/auth/email/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({fullName, email, password})
        });

        const data = await res.json();

        if (res.ok) {
            toast.success(data.message);

            fetchUser();

            setTimeout(() => {
                router.push("/");
            }, 1000);
        }else {
            toast.error(data.message);
        }

        setIsLoading(b => !b)
    }

    return (
        <div className="mt-6">
            <label className="text-xs font-bold text-text-soft">نام و نام خانوادگی</label>
            <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="مثلاً پویا یوسفی"
                className="w-full mt-2 px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft"
            />

            <label className="text-xs font-bold text-text-soft block mt-4">ایمیل</label>
            <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                dir="ltr"
                className="w-full mt-2 px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text text-left placeholder:text-text-soft"
            />

            <label className="text-xs font-bold text-text-soft block mt-4">رمز عبور</label>
            <div className="relative mt-2">
                <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="حداقل ۸ کاراکتر"
                    className="w-full pr-4 pl-10! py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text text-left placeholder:text-text-soft"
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

            <div className="flex gap-1 mt-2">
                {[0, 1, 2].map((i) => (
                    <div
                        key={i}
                        className={`h-1 rounded-full flex-1 ${i < passwordScore ? STRENGTH_COLORS[passwordScore - 1] : "bg-border"}`}
                    />
                ))}
            </div>
            <p className="text-[11px] mt-1.5 text-text-soft">
                {password.length === 0 ? "قدرت رمز عبور" : STRENGTH_LABELS[Math.max(0, passwordScore - 1)]}
            </p>

            <button disabled={!agreed || isLoading} onClick={handleSignup} className="w-full mt-5 py-3.5 rounded-full font-bold text-sm bg-gold text-on-gold disabled:opacity-50">
                {isLoading ? <Loader/> : "ساخت حساب کاربری"}
            </button>

            <label className="flex items-start gap-2 mt-5 text-xs text-text-soft cursor-pointer">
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
            </label>
        </div>
    );
}

export default EmailSignup;