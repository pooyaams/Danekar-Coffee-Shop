
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
    Bell,
    ChevronDown,
    Menu,
    Moon,
    Sun,
    LogOut,
    UserRound,
    ShoppingBag,
    Package,
    MessageSquare,
    Headset,
} from "lucide-react";

import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";

const navigationLinks = [
    { href: "/admin-panel", label: "داشبورد" },
    { href: "/admin-panel/products", label: "محصولات" },
    { href: "/admin-panel/orders", label: "سفارش‌ها" },
    { href: "/admin-panel/payment-attempts", label: "تلاش‌های پرداخت" },
    { href: "/admin-panel/categories", label: "دسته‌بندی‌ها" },
    { href: "/admin-panel/coupons", label: "کدهای تخفیف" },
    { href: "/admin-panel/customers", label: "مشتریان" },
    { href: "/admin-panel/reviews", label: "نظرات" },
    { href: "/admin-panel/tickets", label: "تیکت‌های پشتیبانی" },
    { href: "/admin-panel/messages", label: "پیام‌های تماس" },
    { href: "/admin-panel/reports", label: "گزارش‌ها" },
    { href: "/admin-panel/settings", label: "تنظیمات" },
];

async function getDashboardData() {
    const response = await fetch("/api/admin/dashboard");
    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.error?.message || "دریافت اطلاعات داشبورد ناموفق بود.",
        );
    }

    return result.data;
}

export default function AdminHeader({ onOpenSidebar }) {
    const pathname = usePathname();

    const { theme, toggleTheme } = useTheme();
    const { user, logout } = useAuth();

    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    const { data, isPending, isError } = useQuery({
        queryKey: ["admin", "dashboard"],
        queryFn: getDashboardData,
    });

    const attention = data?.attention;

    const notifications = [
        {
            label: "سفارش فعال",
            description: "سفارش‌های در انتظار پرداخت یا پردازش",
            count: attention?.pendingOrders || 0,
            href: "/admin-panel/orders",
            icon: ShoppingBag,
        },
        {
            label: "محصول کم‌موجود",
            description: "محصولات با موجودی ۵ عدد یا کمتر",
            count: attention?.lowStock || 0,
            href: "/admin-panel/products",
            icon: Package,
        },
        {
            label: "نظر در انتظار تأیید",
            description: "نظراتی که هنوز بررسی نشده‌اند",
            count: attention?.pendingReviews || 0,
            href: "/admin-panel/reviews",
            icon: MessageSquare,
        },
        {
            label: "تیکت باز",
            description: "تیکت‌های نیازمند رسیدگی",
            count: attention?.openTickets || 0,
            href: "/admin-panel/tickets",
            icon: Headset,
        },
    ].filter((item) => item.count > 0);

    const notificationCount = notifications.reduce(
        (total, item) => total + item.count,
        0,
    );

    const fullName = user?.fullName || user?.name || "مدیر فروشگاه";
    const email = user?.email || user?.phone || "";
    const avatar = fullName.trim().charAt(0) || "م";

    const currentPage = navigationLinks.find(
        (link) =>
            pathname === link.href ||
            (link.href !== "/admin-panel" &&
                pathname.startsWith(`${link.href}/`)),
    );

    const handleLogout = async () => {
        setProfileOpen(false);
        await logout();
    };

    return (
        <header className="sticky top-0 z-20 flex h-18 items-center justify-between border-b border-border bg-surface/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
            {/* Page title */}
            <div className="flex min-w-0 items-center gap-3">
                <button
                    type="button"
                    onClick={onOpenSidebar}
                    aria-label="باز کردن منو"
                    className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border text-text-soft transition-colors hover:bg-bg-soft hover:text-text lg:hidden"
                >
                    <Menu size={20} />
                </button>

                <div className="flex min-w-0 items-center gap-2 text-sm">
                    <span className="hidden text-text-soft sm:inline">
                        دانه‌کار
                    </span>

                    <span className="hidden text-border sm:inline">/</span>

                    <span className="truncate text-text">
                        {currentPage?.label || "داشبورد"}
                    </span>
                </div>
            </div>

            {/* Header actions */}
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                {/* Theme */}
                <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={
                        theme === "dark"
                            ? "فعال‌کردن حالت روشن"
                            : "فعال‌کردن حالت تاریک"
                    }
                    className="flex size-10 items-center justify-center rounded-xl border border-border text-text-soft transition-all hover:border-gold/50 hover:bg-bg-soft hover:text-gold"
                >
                    {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
                </button>

                {/* Notifications */}
                <div className="relative">
                    <button
                        type="button"
                        aria-label={`اعلان‌ها، ${notificationCount} مورد`}
                        aria-expanded={notificationsOpen}
                        onClick={() => {
                            setNotificationsOpen((value) => !value);
                            setProfileOpen(false);
                        }}
                        className={`relative flex size-10 items-center justify-center rounded-xl border transition-colors ${
                            notificationsOpen
                                ? "border-gold/50 bg-gold-soft-light text-on-gold-soft dark:bg-gold-soft-dark dark:text-gold"
                                : "border-border text-text-soft hover:bg-bg-soft hover:text-text"
                        }`}
                    >
                        <Bell size={18} />

                        {notificationCount > 0 && (
                            <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-rust px-1 py-0.5 text-[10px] text-white">
                                {notificationCount > 99
                                    ? "۹۹+"
                                    : notificationCount.toLocaleString("fa-IR")}
                            </span>
                        )}
                    </button>

                    {notificationsOpen && (
                        <div className="absolute left-0 top-full z-40 mt-3 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-border bg-surface shadow-xl sm:w-96">
                            <div className="flex items-center justify-between border-b border-border px-4 py-4">
                                <h3 className="text-sm text-text">
                                    اعلان‌ها
                                </h3>

                                <span className="rounded-lg bg-bg-soft px-2 py-1 text-[11px] text-text-soft">
                                    {notificationCount.toLocaleString("fa-IR")} مورد
                                </span>
                            </div>

                            {isPending ? (
                                <div className="px-4 py-10 text-center text-sm text-text-soft">
                                    در حال دریافت اعلان‌ها...
                                </div>
                            ) : isError ? (
                                <div className="px-4 py-10 text-center text-sm text-rust">
                                    دریافت اعلان‌ها با خطا مواجه شد.
                                </div>
                            ) : notifications.length === 0 ? (
                                <div className="px-4 py-10 text-center">
                                    <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-2xl bg-bg-soft text-text-soft">
                                        <Bell size={21} />
                                    </div>

                                    <p className="text-sm text-text">
                                        اعلان جدیدی وجود ندارد
                                    </p>

                                    <p className="mt-1 text-xs text-text-soft">
                                        همه موارد نیازمند رسیدگی بررسی شده‌اند.
                                    </p>
                                </div>
                            ) : (
                                <div className="max-h-96 overflow-y-auto p-2">
                                    {notifications.map((item) => {
                                        const Icon = item.icon;

                                        return (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                onClick={() =>
                                                    setNotificationsOpen(false)
                                                }
                                                className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-bg-soft"
                                            >
                                                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gold/10 text-gold">
                                                    <Icon size={18} />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="text-sm text-text">
                                                        {item.label}
                                                    </p>

                                                    <p className="mt-1 text-xs text-text-soft">
                                                        {item.description}
                                                    </p>
                                                </div>

                                                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-bg-soft text-xs text-text">
                                                    {item.count.toLocaleString("fa-IR")}
                                                </span>
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Profile */}
                <div className="relative">
                    <button
                        type="button"
                        aria-expanded={profileOpen}
                        onClick={() => {
                            setProfileOpen((value) => !value);
                            setNotificationsOpen(false);
                        }}
                        className="flex items-center gap-2 rounded-xl border border-transparent p-1.5 transition-colors hover:border-border hover:bg-bg-soft sm:gap-3 sm:px-2"
                    >
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gold-soft-light text-sm text-on-gold-soft dark:bg-gold-soft-dark dark:text-gold">
                            {avatar}
                        </div>

                        <span className="hidden text-right sm:block">
                            <span className="block max-w-32 truncate text-xs text-text">
                                {fullName}
                            </span>

                            <span className="block text-[10px] text-text-soft">
                                مدیر فروشگاه
                            </span>
                        </span>

                        <ChevronDown
                            size={15}
                            className="hidden text-text-soft sm:block"
                        />
                    </button>

                    {profileOpen && (
                        <div className="absolute left-0 top-full z-40 mt-3 w-64 overflow-hidden rounded-2xl border border-border bg-surface shadow-xl">
                            <div className="flex items-center gap-3 border-b border-border p-4">
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gold-soft-light text-on-gold-soft dark:bg-gold-soft-dark dark:text-gold">
                                    {avatar}
                                </div>

                                <div className="min-w-0">
                                    <p className="truncate text-sm text-text">
                                        {fullName}
                                    </p>

                                    <p className="mt-1 truncate text-xs text-text-soft">
                                        {email}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-1 p-2">
                                <Link
                                    href="/admin-panel/settings"
                                    onClick={() => setProfileOpen(false)}
                                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs text-text-soft transition-colors hover:bg-bg-soft hover:text-text"
                                >
                                    <UserRound size={16} />
                                    تنظیمات حساب و فروشگاه
                                </Link>

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs text-rust transition-colors hover:bg-rust/10"
                                >
                                    <LogOut size={16} />
                                    خروج از حساب
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
