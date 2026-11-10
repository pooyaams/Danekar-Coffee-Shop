import React from 'react';
import { Stars } from "lucide-react";
import {toToman} from "@/lib/utils";


const RELATED = [
    { id: 1, name: "هوایرا کلمبیا", price: 245000, rating: 4.6, img: "https://images.unsplash.com/photo-1524350876685-274059332603?q=80&w=400&auto=format&fit=crop" },
    { id: 2, name: "بلند اسپرسو خانه", price: 210000, rating: 4.9, img: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?q=80&w=400&auto=format&fit=crop" },
    { id: 3, name: "سیدامو اردکار", price: 310000, rating: 4.7, img: "https://images.unsplash.com/photo-1442550528053-c431ecb55509?q=80&w=400&auto=format&fit=crop" },
    { id: 4, name: "میناس ژرایس برزیل", price: 225000, rating: 4.5, img: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?q=80&w=400&auto=format&fit=crop" },
];
function RelatedProducts(props) {
    return (
        <section className="max-w-7xl mx-auto px-5 md:px-8 pb-20">
            <h2 className="text-xl md:text-2xl font-extrabold mb-6 text-text">محصولات مرتبط</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                {RELATED.map((product) => (
                    <div key={product.id} className="rounded-2xl overflow-hidden bg-surface border border-border">
                        <img src={product.img} alt={product.name} width={400} height={300} className="w-full h-32 md:h-40 object-cover" />
                        <div className="p-3">
                            <div className="mb-1">
                                <Stars rating={product.rating} size={11} />
                            </div>
                            <div className="text-sm font-bold leading-snug text-text">{product.name}</div>
                            <div className="text-sm font-extrabold mt-1.5 text-text">{toToman(product.price)}</div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

export default RelatedProducts;