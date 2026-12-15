"use client"
import React from 'react';
import Link from 'next/link';
import {usePathname} from "next/navigation";
import {useAuth} from "@/context/AuthContext";
import {
    LayoutDashboard,
    ShoppingBag,
    Heart,
    MessageSquare,
    LifeBuoy,
    User,
    LogOut
} from "lucide-react";
import AppSkeleton from "@/components/ui/AppSkeleton";

function AccountSidebar() {
    const pathname = usePathname();
    const {user, logout, isLoading: isLoadingUser} = useAuth();

    function navClass(href, exact = false) {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return `flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm whitespace-nowrap transition ${
            active
                ? "bg-gold-soft-light text-on-gold-soft font-bold"
                : "text-text-soft hover:bg-bg-soft hover:text-text"
        }`;
    }

    const initials = user?.fullName
        ?.trim()
        .split(/\s+/)
        .map((word) => word[0])
        .join(".") || "";

    return (
        <aside className="min-w-0 md:sticky md:top-24! space-y-4">
            <div className="flex items-center gap-3 rounded-2xl p-4 bg-surface border border-border">
                <div
                    className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold shrink-0 bg-gold-soft-light text-on-gold-soft">
                    {isLoadingUser ? <AppSkeleton circle={true} width={48} height={48}/> : initials}
                </div>

                <div className="min-w-0">
                    {
                        isLoadingUser ? (
                            <>
                                <div className="font-bold text-sm truncate text-text"><AppSkeleton width={100}
                                                                                                   height={20}/></div>
                                <div className="text-xs truncate text-text-soft"><AppSkeleton width={100} height={20}/>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="font-bold text-sm truncate text-text">{user?.fullName}</div>
                                <div
                                    className="text-xs truncate text-text-soft">{user?.phone || user?.email || "-"}</div>
                            </>
                        )
                    }
                </div>
            </div>

            <nav className="flex md:flex-col gap-1 overflow-x-auto rounded-2xl p-2 bg-surface border border-border">
                <Link href="/account" className={navClass("/account", true)}>
                    <LayoutDashboard size={17}/>
                    داشبورد
                </Link>
                <Link href="/account/orders" className={navClass("/account/orders")}>
                    <ShoppingBag size={17}/>
                    سفارش‌های من
                </Link>
                <Link href="/account/wishlist" className={navClass("/account/wishlist")}>
                    <Heart size={17}/>
                    علاقه‌مندی‌ها
                </Link>
                <Link href="/account/reviews" className={navClass("/account/reviews")}>
                    <MessageSquare size={17}/>
                    نظرهای من
                </Link>
                <Link href="/account/tickets" className={navClass("/account/tickets")}>
                    <LifeBuoy size={17}/>
                    تیکت‌ها
                </Link>
                <Link href="/account/profile" className={navClass("/account/profile")}>
                    <User size={17}/>
                    اطلاعات حساب
                </Link>
                <button
                    onClick={logout}
                    className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm whitespace-nowrap text-rust hover:bg-bg-soft md:mt-1"
                >
                    <LogOut size={17}/>
                    خروج از حساب
                </button>
            </nav>
        </aside>
    );
}

export default AccountSidebar;