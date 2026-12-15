"use client";

import { useAuth } from "@/context/AuthContext";

import ProfileNameSection from "@/components/templates/account/profile/ProfileNameSection";
import ProfileContactSection from "@/components/templates/account/profile/ProfileContactSection";
import ProfilePasswordSection from "@/components/templates/account/profile/ProfilePasswordSection";

export default function ProfilePage() {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className="max-w-2xl space-y-4">
                <div className="h-7 w-40 rounded-lg bg-bg-soft animate-pulse" />
                <div className="h-4 w-64 rounded-lg bg-bg-soft animate-pulse" />
                <div className="h-48 rounded-2xl bg-bg-soft animate-pulse" />
                <div className="h-64 rounded-2xl bg-bg-soft animate-pulse" />
            </div>
        );
    }

    return (
        <div>
            <h1 className="text-xl md:text-2xl font-extrabold text-text">
                اطلاعات حساب
            </h1>

            <p className="text-sm text-text-soft mt-1">
                مدیریت نام، راه‌های ورود و رمز عبور
            </p>

            <div className="space-y-6 max-w-2xl mt-6">
                <ProfileNameSection />

                <ProfileContactSection />

                <ProfilePasswordSection
                    hasPassword={Boolean(user?.hasPassword)}
                />
            </div>
        </div>
    );
}
