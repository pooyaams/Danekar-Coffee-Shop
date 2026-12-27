"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Sun,
    Moon,
    Search,
    Heart,
    ShoppingCart,
    Menu,
    X,
    ShieldCheck,
    ArrowLeft
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import UserProfile from "@/components/modules/UserProfile";
import { useCart } from "@/context/CartContext";
import SearchModal from "@/components/modules/SearchModal";

export default function ShopHeader({ wishCount = 0 }) {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);

    const { user, isLoading, isAuthenticated, logout } = useAuth();
    const { cartCount, clearCart } = useCart();

    const pathname = usePathname();

    // ---------- highlight selected menu ----------
    function isActive(href) {
        return href === "/" ? pathname === "/" : pathname.startsWith(href);
    }

    function navClass(href) {
        return isActive(href) ? "font-semibold text-text" : "hover:text-text";
    }

    function mobileNavClass(href, isFirst) {
        const base = isFirst ? "pt-3" : "";
        return isActive(href)
            ? `${base} font-semibold text-text`
            : `${base} text-text-soft`;
    }

    // ---------- Theme ----------
    const { theme, toggleTheme } = useTheme();

    const handleLogout = async () => {
        const isSuccess = await logout();

        if (isSuccess) {
            clearCart();
        }
    };

    return (
        <>
            {!isLoading && isAuthenticated && user?.role === "admin" && (
                <div className="border-b border-border bg-surface">
                    <div className="max-w-7xl mx-auto px-4 md:px-8 h-11 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-text-soft">
                            <ShieldCheck size={17} className="text-gold" />

                            <span className="text-xs md:text-sm font-medium">
                                مدیریت فروشگاه
                            </span>
                        </div>

                        <Link
                            href="/admin-panel"
                            className="inline-flex items-center gap-2 rounded-lg bg-gold px-3 py-1.5 text-xs font-semibold text-on-gold transition hover:opacity-85"
                        >
                            ورود به پنل مدیریت
                            <ArrowLeft size={14} />
                        </Link>
                    </div>
                </div>
            )}

            <header className="sticky top-0 z-50 backdrop-blur-md border-b border-border bg-bg/85">
                <div className="max-w-7xl mx-auto px-2 md:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setMobileOpen((v) => !v)}
                            aria-label="باز کردن منو"
                            className="md:hidden p-2 text-text"
                        >
                            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
                        </button>

                        <Link href="/" className="flex items-center gap-2">
                            <div className="size-7 md:size-9 rounded-full flex items-center justify-center font-black text-sm bg-gold text-on-gold">
                                دان
                            </div>
                            <span className="text-md md:text-lg font-extrabold tracking-tight text-text">
                                دانه‌کار
                            </span>
                        </Link>
                    </div>

                    <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-text-soft">
                        <Link href="/" className={navClass("/")}>
                            خانه
                        </Link>
                        <Link href="/shop" className={navClass("/shop")}>
                            فروشگاه
                        </Link>
                        <Link
                            href="/articles"
                            className={navClass("/articles")}
                        >
                            مقالات
                        </Link>
                        <Link href="/aboutus" className={navClass("/aboutus")}>
                            درباره ما
                        </Link>
                        <Link href="/contact" className={navClass("/contact")}>
                            تماس با ما
                        </Link>
                    </nav>

                    <div className="flex items-center gap-1.5 md:gap-3">
                        <button
                            onClick={() => setSearchOpen(true)}
                            aria-label="جستجو"
                            className="hidden sm:flex p-2 rounded-full hover:opacity-70 text-text"
                        >
                            <Search size={19} />
                        </button>

                        <button
                            onClick={() => setSearchOpen(true)}
                            aria-label="جستجو"
                            className="sm:hidden p-2 rounded-full hover:opacity-70 text-text"
                        >
                            <Search size={19} />
                        </button>

                        <Link
                            href={"/account/wishlist"}
                            aria-label="علاقه‌مندی‌ها"
                            className="relative hidden sm:flex p-2 rounded-full hover:opacity-70 text-text"
                        >
                            <Heart size={19} />
                            {wishCount > 0 && (
                                <span className="absolute -top-0.5 -left-0.5 text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold bg-rust text-white">
                                    {wishCount}
                                </span>
                            )}
                        </Link>

                        {pathname !== "/cart" && (
                            <Link
                                href={"/cart"}
                                aria-label="سبد خرید"
                                className="relative p-2 rounded-full hover:opacity-70 text-text"
                            >
                                <ShoppingCart size={19} />
                                {cartCount > 0 && (
                                    <span className="absolute -top-0.5 -left-0.5 text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold bg-gold text-on-gold">
                                        {cartCount.toLocaleString("fa-IR")}
                                    </span>
                                )}
                            </Link>
                        )}

                        <button
                            onClick={toggleTheme}
                            aria-label="تغییر حالت رنگ"
                            className="p-2 rounded-full hover:opacity-70 text-text"
                        >
                            {theme === "dark" ? (
                                <Sun size={19} />
                            ) : (
                                <Moon size={19} />
                            )}
                        </button>

                        {!isAuthenticated && !isLoading ? (
                            <>
                                <div className="hidden sm:flex items-center gap-2 mr-1">
                                    <Link
                                        href={"/signup"}
                                        className="px-4 py-1.5 rounded-full text-sm font-semibold bg-gold text-on-gold"
                                    >
                                        ثبت‌نام
                                    </Link>
                                    <Link
                                        href={"/login"}
                                        className="px-4 py-1.5 rounded-full text-sm font-semibold border border-border text-text"
                                    >
                                        ورود
                                    </Link>
                                </div>
                                <div className="flex sm:hidden items-center gap-2 mr-1">
                                    <Link
                                        href={"/login"}
                                        className="px-4 py-1.5 rounded-full text-xs font-semibold bg-gold text-on-gold"
                                    >
                                        ورود
                                    </Link>
                                </div>
                            </>
                        ) : (
                            <UserProfile
                                user={user}
                                isLoading={isLoading}
                                logout={handleLogout}
                            />
                        )}
                    </div>
                </div>

                {mobileOpen && (
                    <div className="md:hidden px-5 pb-4 flex flex-col gap-3 text-sm font-medium border-t border-border">
                        <Link
                            href="/"
                            onClick={() => setMobileOpen(false)}
                            className={mobileNavClass("/", true)}
                        >
                            خانه
                        </Link>
                        <Link
                            href="/shop"
                            onClick={() => setMobileOpen(false)}
                            className={mobileNavClass("/shop", false)}
                        >
                            فروشگاه
                        </Link>
                        <Link
                            href="/articles"
                            onClick={() => setMobileOpen(false)}
                            className={mobileNavClass("/articles", false)}
                        >
                            مقالات
                        </Link>
                        <Link
                            href="/aboutus"
                            onClick={() => setMobileOpen(false)}
                            className={mobileNavClass("/aboutus", false)}
                        >
                            درباره ما
                        </Link>
                        <Link
                            href="/contact"
                            onClick={() => setMobileOpen(false)}
                            className={mobileNavClass("/contact", false)}
                        >
                            تماس با ما
                        </Link>
                    </div>
                )}
            </header>
            <SearchModal
                open={searchOpen}
                onClose={() => setSearchOpen(false)}
            />
        </>
    );
}
