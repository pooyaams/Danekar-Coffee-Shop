import React from 'react';
import Link from 'next/link';
import {Send} from 'lucide-react';

const FOOTER_COLUMNS = [
    {
        title: "دسترسی سریع",
        links: [
            {title: "فروشگاه", href: "/shop"},
            {title: "درباره ما", href: "/about"},
            {title: "مقالات", href: "/articles"},
            {title: "تماس با ما", href: "/contact"},
        ],
    },
    {
        title: "حساب کاربری",
        links: [
            {title: "سفارش‌های من", href: "/account/orders"},
            {title: "علاقه‌مندی‌ها", href: "/account/favorites"},
            {title: "تیکت پشتیبانی", href: "/account/tickets"},
            {title: "ورود / ثبت‌نام", href: "/login"},
        ],
    },
    {
        title: "راهنما",
        links: [
            {title: "قوانین و مقررات", href: "/rules"},
            {title: "حریم خصوصی", href: "/privacy"},
            {title: "شیوه ارسال", href: "/shipping"},
            {title: "پرسش‌های متداول", href: "/faq"},
        ],
    },
];

function Footer() {
    return (
        <footer id="contact" className="border-t border-border">
            <div className="max-w-7xl mx-auto px-5 md:px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
                <div className="col-span-2 md:col-span-1">
                    <div className="flex items-center gap-2 mb-3">
                        <div
                            className="w-8 h-8 rounded-full flex items-center justify-center font-black text-xs bg-gold text-on-gold">دان
                        </div>
                        <span className="font-extrabold text-text">دانه‌کار</span>
                    </div>
                    <p className="text-xs leading-6 text-text-soft">فروشگاه تخصصی قهوه با تمرکز بر دانه‌های تازه‌رست
                        و تک‌مبدأ.</p>
                </div>

                {FOOTER_COLUMNS.map((col) => (
                    <div key={col.title}>
                        <h5 className="font-bold text-sm mb-3 text-text">{col.title}</h5>
                        <ul className="space-y-2 text-xs text-text-soft">
                            {col.links.map((link, i) => (
                                <li key={i}>
                                    <Link href={link.href} className="hover:text-text">
                                        {link.title}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>

            <div
                className="max-w-7xl mx-auto px-5 md:px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs border-t border-border text-text-soft">
                <span>© ۱۴۰۴ دانه‌کار — تمامی حقوق محفوظ است.</span>
                <div className="flex items-center gap-3 text-text">
                    {/*<Instagram size={16} />*/}
                    <Send size={16}/>
                </div>
            </div>
        </footer>
    );
}

export default Footer;