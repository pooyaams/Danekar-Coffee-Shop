"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

export default function ProfilePasswordSection({ hasPassword = false }) {
    const { user, fetchUser } = useAuth();

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPasswords, setShowPasswords] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!user?.email) {
            toast.error("برای تعیین رمز عبور ابتدا باید ایمیل خود را ثبت کنید.");
            return;
        }

        if (hasPassword && !currentPassword) {
            toast.error("رمز عبور فعلی را وارد کنید.");
            return;
        }

        if (newPassword.length < 8) {
            toast.error("رمز عبور جدید باید حداقل ۸ کاراکتر باشد.");
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error("رمز عبور جدید و تکرار آن یکسان نیستند.");
            return;
        }

        try {
            setIsLoading(true);

            const response = await fetch("/api/account/profile/password", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    currentPassword,
                    newPassword,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "خطا در ثبت رمز عبور.");
            }

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

            toast.success(data.message);
        } catch (error) {
            toast.error(error.message || "خطا در ثبت رمز عبور.");
        } finally {
            fetchUser();
            setIsLoading(false);
        }
    };

    return (
        <section className="rounded-2xl p-5 md:p-6 bg-surface border border-border">
            <h2 className="font-bold text-sm md:text-base text-text">
                {hasPassword ? "تغییر رمز عبور" : "تعیین رمز عبور"}
            </h2>

            {!user?.email ? (
                <p className="text-xs text-text-soft mt-2 leading-6">
                    برای تعیین رمز عبور ابتدا باید ایمیل خود را در بخش راه‌های ورود ثبت کنید.
                </p>
            ) : (
                <form onSubmit={handleSubmit}>
                    {!hasPassword && (
                        <p className="text-xs text-text-soft mt-2 leading-6">
                            هنوز رمز عبوری برای حساب شما تعیین نشده است.
                            با تعیین آن می‌توانید با ایمیل هم وارد شوید.
                        </p>
                    )}

                    <div className="space-y-4 mt-4">
                        {hasPassword && (
                            <div>
                                <label className="text-xs font-bold text-text-soft block mb-2">
                                    رمز عبور فعلی
                                </label>

                                <input
                                    type={showPasswords ? "text" : "password"}
                                    dir="ltr"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    disabled={isLoading}
                                    autoComplete="current-password"
                                    className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft text-left"
                                />
                            </div>
                        )}

                        <div>
                            <label className="text-xs font-bold text-text-soft block mb-2">
                                رمز عبور جدید
                            </label>

                            <input
                                type={showPasswords ? "text" : "password"}
                                dir="ltr"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="حداقل ۸ کاراکتر"
                                disabled={isLoading}
                                autoComplete="new-password"
                                className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft text-left"
                            />
                        </div>

                        <div>
                            <label className="text-xs font-bold text-text-soft block mb-2">
                                تکرار رمز عبور جدید
                            </label>

                            <input
                                type={showPasswords ? "text" : "password"}
                                dir="ltr"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                disabled={isLoading}
                                autoComplete="new-password"
                                className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft text-left"
                            />
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowPasswords((prev) => !prev)}
                            className="flex items-center gap-2 text-xs font-semibold text-text-soft hover:text-text"
                        >
                            {showPasswords ? (
                                <EyeOff size={15} />
                            ) : (
                                <Eye size={15} />
                            )}
                            {showPasswords ? "مخفی کردن رمزها" : "نمایش رمزها"}
                        </button>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="mt-4 px-6 py-2.5 rounded-full text-sm font-bold bg-gold text-on-gold disabled:opacity-50"
                    >
                        {isLoading
                            ? "در حال ثبت..."
                            : hasPassword
                                ? "تغییر رمز عبور"
                                : "تعیین رمز عبور"}
                    </button>
                </form>
            )}
        </section>
    );
}
