"use client"
import React from 'react';
import {useTheme} from "@/context/ThemeContext";
import {Moon, Sun} from "lucide-react";
import Link from "next/link";

function AuthHeader() {

    const {theme, toggleTheme} = useTheme();

    return (
        <header className="fixed w-full shrink-0 border-b border-border bg-bg/85 backdrop-blur-md">
            <div className="max-w-7xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center font-black text-sm bg-gold text-on-gold">
                        دان
                    </div>
                    <span className="text-lg font-extrabold tracking-tight text-text">دانه‌کار</span>
                </Link>
                <button onClick={toggleTheme} aria-label="تغییر حالت رنگ" className="p-2 rounded-full hover:opacity-70 text-text">
                    {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
                </button>
            </div>
        </header>
    )
}

export default AuthHeader;