import React, {useState} from 'react';
import {Eye, EyeOff } from "lucide-react";
import {toast} from "sonner";
import {useRouter} from "next/navigation";
import {useAuth} from "@/context/AuthContext";
import Loader from "@/components/modules/Loader";

function EmailSignup() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const {fetchUser} = useAuth();
    const router = useRouter();

    async function handleLogin() {
        if (isLoading) return;

        setIsLoading(b => !b)

        const res = await fetch("/api/auth/email/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({email, password})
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
                    placeholder="رمز عبور"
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

            <button disabled={isLoading} onClick={handleLogin} className="w-full mt-5 py-3.5 rounded-full font-bold text-sm bg-gold text-on-gold disabled:opacity-50">
                {isLoading ? <Loader/> : "ورود به حساب کاربری"}
            </button>

        </div>
    );
}

export default EmailSignup;