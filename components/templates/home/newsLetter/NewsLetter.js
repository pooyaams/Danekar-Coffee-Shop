"use client"

import React, {useState} from 'react';
import {Send} from "lucide-react"
import {toast} from "sonner";

function NewsLetter() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault()

        if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            setError("لطفا از ایمیل معتبر استفاده کنید.");
            return;
        }

        const res = await fetch("/api/newsletter", {
            method: "POST",
            headers: {
                "contentType": "application/json",
            },
            body: JSON.stringify({email})
        });

        const data = await res.json();

        if (res.ok) {
            toast.success(data.message);
            setEmail("")
            setError("")
        }else {
            setError(data.message);
        }

    }

    return (
        <section className="max-w-7xl mx-auto px-5 md:px-8 pb-16">
            <div
                className="rounded-3xl py-8 px-2 sm:px-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 bg-espresso">
                <div className="text-center md:text-right">
                    <h3 className="text-xl md:text-2xl font-extrabold text-cream">از رست‌های تازه باخبر شوید</h3>
                    <p className="text-sm mt-2 text-cream-soft">عضو خبرنامه شوید و ۱۰٪ تخفیف اولین خرید را دریافت
                        کنید.</p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="flex flex-col md:flex-row md:items-start w-full md:w-auto gap-2"
                >
                    <div className="w-full md:w-64">
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setError("");
                            }}
                            placeholder="ایمیل شما"
                            aria-invalid={error ? "true" : "false"}
                            aria-describedby={error ? "newsletter-error" : undefined}
                            className={`w-full px-4 py-3 rounded-full text-sm outline-none bg-espresso-soft text-cream border placeholder:text-cream-soft ${
                                error ? "border-rust-light" : "border-espresso-border"
                            }`}
                        />
                        {error && (
                            <span
                                id="newsletter-error"
                                role="alert"
                                className="block mt-1.5 px-4 text-xs text-rust-light"
                            >
                            {error}
                          </span>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="w-full md:w-auto px-5 py-3 rounded-full font-bold text-sm flex items-center justify-center gap-1.5 bg-gold text-on-gold"
                    >
                        <Send size={14}/>
                        عضویت
                    </button>
                </form>
            </div>
        </section>
    );
}

export default NewsLetter;