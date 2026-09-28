"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Sun, Moon, Search, Heart, ShoppingCart, User,
    ChevronDown, Menu, X, Mail,
} from "lucide-react";
import {useTheme} from "@/context/ThemeContext";

export default function Header({ wishCount = 0, cartCount = 2 }) {

    const [mobileOpen, setMobileOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [loggedIn, setLoggedIn] = useState(false);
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
        return isActive(href) ? `${base} font-semibold text-text` : `${base} text-text-soft`;
    }

    // ---------- Theme ----------
    const {theme, toggleTheme} = useTheme();

    return (
        <header className="sticky top-0 z-50 backdrop-blur-md border-b border-border bg-bg/85">
            <div className="max-w-7xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setMobileOpen((v) => !v)}
                        aria-label="باز کردن منو"
                        className="md:hidden p-2 text-text"
                    >
                        {mobileOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>

                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center font-black text-sm bg-gold text-on-gold">
                            دان
                        </div>
                        <span className="text-lg font-extrabold tracking-tight text-text">دانه‌کار</span>
                    </Link>
                </div>

                <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-text-soft">
                    <Link href="/" className={navClass("/")}>خانه</Link>
                    <Link href="/shop" className={navClass("/shop")}>فروشگاه</Link>
                    <Link href="/articles" className={navClass("/articles")}>مقالات</Link>
                    <Link href="/aboutus" className={navClass("/aboutus")}>درباره ما</Link>
                    <Link href="/contact" className={navClass("/contact")}>تماس با ما</Link>
                </nav>

                <div className="flex items-center gap-1.5 md:gap-3">
                    <button aria-label="جستجو" className="hidden sm:flex p-2 rounded-full hover:opacity-70 text-text">
                        <Search size={19} />
                    </button>

                    <Link href={"/"} aria-label="علاقه‌مندی‌ها" className="relative hidden sm:flex p-2 rounded-full hover:opacity-70 text-text">
                        <Heart size={19} />
                        {wishCount > 0 && (
                            <span className="absolute -top-0.5 -left-0.5 text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold bg-rust text-white">
                                {wishCount}
                              </span>
                        )}
                    </Link>

                    <Link href={"/cart"} aria-label="سبد خرید" className="relative p-2 rounded-full hover:opacity-70 text-text">
                        <ShoppingCart size={19}/>
                        {cartCount > 0 && (
                            <span
                                className="absolute -top-0.5 -left-0.5 text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold bg-gold text-on-gold">
                                {cartCount.toLocaleString("fa-IR")}
                              </span>
                        )}
                    </Link>

                    <button onClick={toggleTheme} aria-label="تغییر حالت رنگ" className="p-2 rounded-full hover:opacity-70 text-text">
                        {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
                    </button>

                    {!loggedIn ? (
                        <div className="hidden sm:flex items-center gap-2 mr-1">
                            <Link
                                href={"/auth/signup"}
                                className="px-4 py-1.5 rounded-full text-sm font-semibold bg-gold text-on-gold"
                            >
                                ثبت‌نام
                            </Link>
                            <Link
                                href={"/auth/login"}
                                className="px-4 py-1.5 rounded-full text-sm font-semibold border border-border text-text"
                            >
                                ورود
                            </Link>
                        </div>
                    ) : (
                        <div className="relative mr-1">
                            <button
                                onClick={() => setDropdownOpen((v) => !v)}
                                className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full border border-border"
                            >
                                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold bg-gold-soft-light text-on-gold-soft">
                                    پ.ی
                                </div>
                                <span className="hidden sm:inline text-sm font-medium text-text">پویا یوسفی</span>
                                <ChevronDown size={15} className="text-text" />
                            </button>

                            {dropdownOpen && (
                                <div className="absolute left-0 mt-2 w-52 rounded-2xl shadow-xl overflow-hidden text-sm bg-surface border border-border">
                                    <Link
                                        href="/account/orders"
                                        onClick={() => setDropdownOpen(false)}
                                        className="flex items-center gap-2 px-4 py-2.5 hover:opacity-70 text-text"
                                    >
                                        <User size={15} className="text-text-soft" />
                                        سفارش‌های من
                                    </Link>
                                    <Link
                                        href="/account/wishlist"
                                        onClick={() => setDropdownOpen(false)}
                                        className="flex items-center gap-2 px-4 py-2.5 hover:opacity-70 text-text"
                                    >
                                        <Heart size={15} className="text-text-soft" />
                                        علاقه‌مندی‌ها
                                    </Link>
                                    <Link
                                        href="/account/tickets"
                                        onClick={() => setDropdownOpen(false)}
                                        className="flex items-center gap-2 px-4 py-2.5 hover:opacity-70 text-text"
                                    >
                                        <Mail size={15} className="text-text-soft" />
                                        تیکت‌های پشتیبانی
                                    </Link>
                                    <Link
                                        href="/account/profile"
                                        onClick={() => setDropdownOpen(false)}
                                        className="flex items-center gap-2 px-4 py-2.5 hover:opacity-70 text-text"
                                    >
                                        <User size={15} className="text-text-soft" />
                                        اطلاعات حساب
                                    </Link>
                                    <button
                                        onClick={() => {
                                            setLoggedIn(false);
                                            setDropdownOpen(false);
                                        }}
                                        className="w-full text-right px-4 py-2.5 hover:opacity-70 border-t border-border text-rust"
                                    >
                                        خروج از حساب
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {mobileOpen && (
                <div className="md:hidden px-5 pb-4 flex flex-col gap-3 text-sm font-medium border-t border-border">
                    <Link href="/" onClick={() => setMobileOpen(false)} className={mobileNavClass("/", true)}>
                        خانه
                    </Link>
                    <Link href="/shop" onClick={() => setMobileOpen(false)} className={mobileNavClass("/shop", false)}>
                        فروشگاه
                    </Link>
                    <Link href="/articles" onClick={() => setMobileOpen(false)} className={mobileNavClass("/articles", false)}>
                        مقالات
                    </Link>
                    <Link href="/aboutus" onClick={() => setMobileOpen(false)} className={mobileNavClass("/aboutus", false)}>
                        درباره ما
                    </Link>
                    <Link href="/contact" onClick={() => setMobileOpen(false)} className={mobileNavClass("/contact", false)}>
                        تماس با ما
                    </Link>
                </div>
            )}
        </header>
    );
}