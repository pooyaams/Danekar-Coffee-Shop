import React, {useState} from 'react';
import {User, ChevronDown, Heart, Mail } from "lucide-react";
import AppSkeleton from "@/components/ui/AppSkeleton";
import Link from "next/link";

function UserProfile({user, isLoading, logout}) {
    const [dropdownOpen, setDropdownOpen] = useState(false);

    return isLoading ?
        (<div className={"flex items-center space-x-3"}>
            <AppSkeleton circle={true} width={40} height={40} />
            <div className={"hidden md:inline"}><AppSkeleton width={100} height={20} /></div>
        </div>)
        :
        (<div className="relative mr-1">
            <button
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full border border-border"
            >
                <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold bg-gold-soft-light text-on-gold-soft">
                    <User/>
                </div>
                <span className="hidden sm:inline text-sm font-medium text-text">{user?.fullName}</span>
                <ChevronDown size={15} className="text-text"/>
            </button>

            {dropdownOpen && (
                <div
                    className="absolute left-0 mt-2 w-52 rounded-2xl shadow-xl overflow-hidden text-sm bg-surface border border-border">
                    <Link
                        href="/app/(account)/account/orders/orders"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 hover:opacity-70 text-text"
                    >
                        <User size={15} className="text-text-soft"/>
                        سفارش‌های من
                    </Link>
                    <Link
                        href="/app/(account)/account/wishlist/wishlist"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 hover:opacity-70 text-text"
                    >
                        <Heart size={15} className="text-text-soft"/>
                        علاقه‌مندی‌ها
                    </Link>
                    <Link
                        href="/app/(account)/account/tickets/tickets"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 hover:opacity-70 text-text"
                    >
                        <Mail size={15} className="text-text-soft"/>
                        تیکت‌های پشتیبانی
                    </Link>
                    <Link
                        href="/app/(account)/account/profile/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 hover:opacity-70 text-text"
                    >
                        <User size={15} className="text-text-soft"/>
                        اطلاعات حساب
                    </Link>
                    <button
                        onClick={() => {
                            logout()
                            setDropdownOpen(false);
                        }}
                        className="w-full text-right px-4 py-2.5 hover:opacity-70 border-t border-border text-rust"
                    >
                        خروج از حساب
                    </button>
                </div>
            )}
        </div>)

}

export default UserProfile;