"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

export default function ProfileNameSection() {
    const { user, fetchUser } = useAuth();

    const [fullName, setFullName] = useState(user?.fullName || "");
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();

        const normalizedName = fullName.trim();

        if (normalizedName.length < 3 || normalizedName.length > 100) {
            toast.error("نام کامل باید بین ۳ تا ۱۰۰ کاراکتر باشد.");
            return;
        }

        if (normalizedName === user?.fullName) {
            toast.info("نام جدیدی وارد نکرده‌اید.");
            return;
        }

        try {
            setIsSubmitting(true);

            const response = await fetch("/api/account/profile", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    fullName: normalizedName,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "خطا در تغییر نام");
            }

            await fetchUser();

            toast.success(data.message);
        } catch (error) {
            toast.error(error.message || "خطا در تغییر نام");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <section className="rounded-2xl p-5 md:p-6 bg-surface border border-border">
            <h2 className="font-bold text-sm md:text-base text-text">
                اطلاعات شخصی
            </h2>

            <form onSubmit={handleSubmit}>
                <label
                    htmlFor="fullName"
                    className="text-xs font-bold text-text-soft block mt-4 mb-2"
                >
                    نام و نام خانوادگی
                </label>

                <input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    maxLength={100}
                    className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft"
                />

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="mt-4 px-6 py-2.5 rounded-full text-sm font-bold bg-gold text-on-gold disabled:opacity-50"
                >
                    {isSubmitting ? "در حال ذخیره..." : "ذخیره تغییرات"}
                </button>
            </form>
        </section>
    );
}
