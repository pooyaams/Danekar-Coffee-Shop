"use client";

import React, { useEffect, useState } from "react";
import { CircleCheck, Send } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

function ContactFrom() {
    const { user } = useAuth();

    const [form, setForm] = useState({
        name: user?.fullName || "",
        phone: user?.phone || "",
        subject: "",
        message: "",
    });

    const [submitted, setSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        setForm((prev) => ({
            ...prev,
            name: prev.name || user?.fullName || "",
            phone: prev.phone || user?.phone || "",
        }));
    }, [user?.fullName, user?.phone]);

    function updateField(field, value) {
        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));

        if (error) {
            setError("");
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();

        if (isSubmitting) return;

        setIsSubmitting(true);
        setError("");

        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(form),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "خطا در ثبت پیام.");
            }

            setSubmitted(true);

        } catch (error) {
            setError(
                error.message || "خطا در ارتباط با سرور. دوباره تلاش کنید."
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    function resetForm() {
        setForm({
            name: user?.fullName || "",
            phone: user?.phone || "",
            subject: "",
            message: "",
        });

        setSubmitted(false);
        setError("");
    }

    return (
        <div className="rounded-3xl p-6 md:p-8 bg-surface border border-border">
            <h2 className="font-extrabold text-lg mb-5 text-text">
                فرم تماس
            </h2>

            {submitted ? (
                <div className="flex flex-col items-center text-center py-10">
                    <div className="w-14 h-14 rounded-full flex items-center justify-center mb-4 bg-gold-soft-light">
                        <CircleCheck size={26} className="text-on-gold-soft" />
                    </div>

                    <h3 className="font-bold text-text">
                        پیام شما ارسال شد
                    </h3>

                    <p className="text-sm text-text-soft mt-2">
                        تیم دانه‌کار در کمتر از ۲۴ ساعت پاسخ می‌دهد.
                    </p>

                    <button
                        type="button"
                        onClick={resetForm}
                        className="mt-5 text-xs font-bold underline text-text"
                    >
                        ارسال پیام دیگر
                    </button>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-bold text-text-soft block mb-2">
                                نام و نام خانوادگی
                            </label>

                            <input
                                required
                                type="text"
                                maxLength={100}
                                value={form.name}
                                onChange={(e) =>
                                    updateField("name", e.target.value)
                                }
                                placeholder="مثلاً پویا یوسفی"
                                className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft"
                            />
                        </div>

                        <div>
                            <label className="text-xs font-bold text-text-soft block mb-2">
                                شماره تماس
                            </label>

                            <input
                                required
                                type="tel"
                                maxLength={11}
                                value={form.phone}
                                onChange={(e) =>
                                    updateField("phone", e.target.value)
                                }
                                placeholder="09123456789"
                                className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft text-left"
                                dir="ltr"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-bold text-text-soft block mb-2">
                            موضوع
                        </label>

                        <select
                            required
                            value={form.subject}
                            onChange={(e) =>
                                updateField("subject", e.target.value)
                            }
                            className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text"
                        >
                            <option value="">انتخاب کنید</option>
                            <option value="order">پیگیری سفارش</option>
                            <option value="product">سوال درباره‌ی محصول</option>
                            <option value="wholesale">همکاری و سفارش عمده</option>
                            <option value="other">سایر موارد</option>
                        </select>
                    </div>

                    <div>
                        <label className="text-xs font-bold text-text-soft block mb-2">
                            پیام
                        </label>

                        <textarea
                            required
                            rows={5}
                            maxLength={3000}
                            value={form.message}
                            onChange={(e) =>
                                updateField("message", e.target.value)
                            }
                            placeholder="پیام‌تون رو اینجا بنویسید..."
                            className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft"
                        />
                    </div>

                    {error && (
                        <p className="text-sm text-red-500" role="alert">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3.5 rounded-full font-bold text-sm flex items-center justify-center gap-2 bg-gold text-on-gold disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        <Send size={15} />

                        {isSubmitting ? "در حال ارسال..." : "ارسال پیام"}
                    </button>
                </form>
            )}
        </div>
    );
}

export default ContactFrom;
