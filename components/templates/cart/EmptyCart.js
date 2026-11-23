import React from 'react';
import {ShoppingCart} from "lucide-react";
import Link from "next/link";

function EmptyCart() {
    return (
        <section className="max-w-7xl mx-auto px-5 md:px-8 py-24 text-center">
            <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5 bg-bg-soft">
                <ShoppingCart size={32} className="text-text-soft" />
            </div>
            <h2 className="text-lg font-bold mb-2 text-text">سبد خرید شما خالی است</h2>
            <p className="text-sm text-text-soft mb-6">هنوز محصولی به سبد اضافه نکرده‌اید. یک نگاهی به قهوه‌های ما بندازید.</p>
            <Link href="/shop" className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm bg-gold text-on-gold">
                مشاهده فروشگاه
            </Link>
        </section>    );
}

export default EmptyCart;