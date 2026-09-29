import React from 'react';
import {Send} from "lucide-react"

function NewsLetter() {
    return (
        <section className="max-w-7xl mx-auto px-5 md:px-8 pb-16">
            <div
                className="rounded-3xl py-8 px-2 sm:px-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 bg-espresso">
                <div className="text-center md:text-right">
                    <h3 className="text-xl md:text-2xl font-extrabold text-cream">از رست‌های تازه باخبر شوید</h3>
                    <p className="text-sm mt-2 text-cream-soft">عضو خبرنامه شوید و ۱۰٪ تخفیف اولین خرید را دریافت
                        کنید.</p>
                </div>

                <div className="flex flex-col md:flex-row w-full md:w-auto gap-2">
                    <input
                        type="email"
                        placeholder="ایمیل شما"
                        className="w-full md:w-64 px-4 py-3 rounded-full text-sm outline-none bg-espresso-soft text-cream border border-espresso-border placeholder:text-cream-soft"
                    />

                    <button
                        className="w-full md:w-auto px-5 py-3 rounded-full font-bold text-sm flex items-center justify-center gap-1.5 bg-gold text-on-gold"
                    >
                        <Send size={14} />
                        عضویت
                    </button>
                </div>
            </div>
        </section>
    );
}

export default NewsLetter;