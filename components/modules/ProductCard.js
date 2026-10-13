import React from 'react';
import {
    Heart, Star, ShoppingCart
} from "lucide-react";
import {toToman} from "@/lib/utils";

function ProductCard({img, name, tag, roast, rating, notes, price, oldPrice}) {

    const wished = false
    const isDiscount = tag?.includes("تخفیف");

    return (
        <div
             className="rounded-2xl overflow-hidden bg-surface border border-border">
            <div className="relative">
                {/*<img*/}
                {/*    src={img}*/}
                {/*    alt={name}*/}
                {/*    width={400}*/}
                {/*    height={300}*/}
                {/*    className="w-full h-36 md:h-48 object-cover"*/}
                {/*/>*/}

                {tag && (
                    <span
                        className={`absolute top-2.5 right-2.5 text-[10px] font-bold px-2.5 py-1 rounded-full text-white ${
                            isDiscount ? "bg-rust" : "bg-green"
                        }`}
                    >
                      {tag}
                    </span>
                )}

                <button
                    aria-label="افزودن به علاقه‌مندی‌ها"
                    className="absolute top-2.5 left-2.5 w-8 h-8 rounded-full flex items-center justify-center bg-surface/80"
                >
                    <Heart size={15} className={wished ? "fill-rust text-rust" : "text-text"}/>
                </button>
            </div>

            <div className="p-3.5 md:p-4">
                <div className="flex items-center justify-between mb-1">
                                        <span
                                            className="text-[10px] font-bold text-text-soft">رست {roast}</span>
                    <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((i) => (
                            <Star key={i} size={11}
                                  className={rating >= i - 0.4 ? "fill-yellow text-yellow" : "text-yellow"}/>
                        ))}
                    </div>
                </div>

                <h3 className="font-bold text-sm md:text-base leading-snug text-text">{name}</h3>
                <p className="text-xs mt-1 line-clamp-1 text-text-soft">{notes}</p>

                <div className="flex items-center gap-2 mt-3">
                                        <span
                                            className="font-extrabold text-sm md:text-base text-text">{toToman(price)}</span>
                    {oldPrice && (
                        <span
                            className="text-[11px] line-through text-text-soft">{oldPrice.toLocaleString("fa-IR")}</span>
                    )}
                </div>

                <button
                    className="w-full mt-3 py-2 rounded-xl text-xs md:text-sm font-bold flex items-center justify-center gap-1.5 bg-bg-soft border border-border text-text">
                    <ShoppingCart size={14}/>
                    افزودن به سبد
                </button>
            </div>
        </div>
    );
}

export default ProductCard;