import React from 'react';
import {
    Heart, Star
} from "lucide-react";
import {toToman} from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";

function ProductCard({product}) {

    const discount =
        product?.variants[0].oldPrice && product?.variants[0].oldPrice > product?.variants[0].price
            ? Math.round(
                ((product?.variants[0].oldPrice - product?.variants[0].price) / product?.variants[0].oldPrice) * 100
            )
            : 0;

    return (
        <div
             className="rounded-2xl overflow-hidden bg-surface border border-border">
            <div className="relative">
                <Image
                    src={product.images[0]}
                    alt={product?.name}
                    width={400}
                    height={300}
                    className="w-full h-36 md:h-48 object-cover"
                />

                {discount !== 0 ? (
                    <span
                        className={`absolute top-2.5 right-2.5 text-[11px] font-bold px-2.5 py-1 rounded-full text-white ${
                            discount ? "bg-rust" : "bg-green"
                        }`}
                    >
                      {discount} %
                    </span>
                ) : product?.badge && (
                    <span
                        className={"absolute top-2.5 right-2.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-gold-soft-light text-on-gold-soft"}
                    >
                      {product?.badge}
                    </span>
                )}

                <button
                    aria-label="افزودن به علاقه‌مندی‌ها"
                    className="absolute top-2.5 left-2.5 w-8 h-8 rounded-full flex items-center justify-center bg-surface/80"
                >
                    <Heart size={15} className={product?.wished ? "fill-rust text-rust" : "text-text"}/>
                </button>
            </div>

            <div className="p-3.5 md:p-4">
                <div className="flex items-center justify-between mb-1">
                    {
                        product?.productType === "coffee" ?
                            (<span className="text-[10px] font-bold text-text-soft">رست {product?.details.roast}</span>)
                            :
                            (<span className="text-[10px] font-bold text-text-soft">ظرفیت {product?.details.capacity}</span>)
                    }

                    <div className="flex items-center gap-0.5">
                        {Array.from({length: 5 - Math.floor(product?.ratingAverage)}).map((_, index) => (
                            <Star key={`empty-${index}`} size={13}
                                  className={"text-yellow"}/>
                        ))}
                        {Array.from({length: Math.floor(product?.ratingAverage)}).map((_, index) => (
                            <Star key={`fill-${index}`} size={13}
                                  className={"text-yellow fill-yellow"}/>
                        ))}
                    </div>
                </div>


                <Link href={`/product/${product?.slug}`} className="font-bold text-sm md:text-base leading-snug text-text">{product?.name}</Link>
                <p className="text-xs mt-1 line-clamp-1 text-text-soft">{product?.notes}</p>

                <div className="flex items-center gap-2 mt-3">
                                        <span
                                            className="font-extrabold text-sm md:text-base text-text">{toToman(product?.variants[0].price)}</span>
                    {product?.variants[0]?.oldPrice && (
                        <span
                            className="text-[11px] line-through text-text-soft">{product?.variants[0]?.oldPrice.toLocaleString("fa-IR")}</span>
                    )}
                </div>

            </div>
        </div>
    );
}

export default ProductCard;