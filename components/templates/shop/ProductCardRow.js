import React from 'react';
import {toToman} from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { Heart, Star, ArrowLeft  } from "lucide-react";

function ProductCardRow({product}) {

    const variant = product.variants?.[0];

    const discount =
        variant?.oldPrice > variant?.price
            ? Math.round(
                ((variant.oldPrice - variant.price) /
                    variant.oldPrice) *
                100
            )
            : 0;

    const rating = Number(product.ratingAverage) || 0;

    const productInfo =
        product.productType === "coffee"
            ? product.details?.roast
                ? `رست ${product.details.roast}`
                : product.category
            : product.details?.capacity
                ? `ظرفیت ${product.details.capacity}`
                : product.category;

    const description =
        product.shortDescription ||
        product.details?.tastingNotes?.join("، ") ||
        "";

    return (
        <article
            key={product._id}
            className="group flex gap-3 overflow-hidden rounded-2xl border border-border bg-surface p-3 transition-all duration-300 hover:border-gold/50 hover:shadow-md md:gap-5 md:p-4"
        >
            {/* تصویر محصول */}
            <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-bg-soft md:h-36 md:w-36">
                <Link
                    href={`/product/${product.slug}`}
                    className="block h-full w-full"
                >
                    {product.images?.[0] ? (
                        <Image
                            src={product.images[0]}
                            alt={product.name}
                            fill
                            sizes="(max-width: 768px) 112px, 144px"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center text-xs text-text-soft">
                            تصویر محصول
                        </div>
                    )}
                </Link>

                {discount > 0 && (
                    <span
                        className="absolute right-1.5 top-1.5 rounded-full bg-rust px-2 py-1 text-[9px] font-bold text-white md:right-2 md:top-2 md:text-[10px]">
                                    {discount}٪ تخفیف
                                </span>
                )}

                <button
                    type="button"
                    aria-label="افزودن به علاقه‌مندی‌ها"
                    className="absolute bottom-1.5 left-1.5 flex h-8 w-8 items-center justify-center rounded-full border border-border/50 bg-surface/90 text-text shadow-sm backdrop-blur transition-all hover:scale-110 hover:text-rust md:bottom-2 md:left-2"
                >
                    <Heart size={15}/>
                </button>
            </div>

            <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-center justify-between gap-2">
                                <span className="truncate text-[10px] font-semibold text-text-soft md:text-xs">
                                    {productInfo}
                                </span>

                    {product.badge && discount === 0 && (
                        <span
                            className="shrink-0 rounded-full bg-gold-soft-light px-2 py-1 text-[9px] font-bold text-on-gold-soft">
                                        {product.badge}
                                    </span>
                    )}
                </div>

                <Link
                    href={`/product/${product.slug}`}
                    className="mt-1 line-clamp-1 text-sm font-extrabold leading-6 text-text transition-colors hover:text-gold md:text-base"
                >
                    {product.name}
                </Link>

                <p className="mt-1 line-clamp-2 text-[10px] leading-5 text-text-soft md:text-xs">
                    {description || " "}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <div className="flex items-center gap-1">
                        <Star
                            size={13}
                            className="fill-gold text-gold"
                        />
                        <span className="text-[11px] font-bold text-text">
                                        {rating.toLocaleString("fa-IR", {
                                            maximumFractionDigits: 1,
                                        })}
                                    </span>
                        <span className="text-[10px] text-text-soft">
                                        ({product.ratingCount || 0} نظر)
                                    </span>
                    </div>

                    {product.details?.process && (
                        <span className="text-[10px] text-text-soft">
                                        فرآوری {product.details.process}
                                    </span>
                    )}
                </div>

                {/* قیمت و لینک */}
                <div className="mt-auto flex items-end justify-between gap-2 pt-3">
                    <div className="min-w-0">
                        {discount > 0 && (
                            <p className="mb-0.5 text-[10px] text-text-soft line-through">
                                {toToman(variant.oldPrice)}
                            </p>
                        )}

                        <p className="whitespace-nowrap text-sm font-black text-text md:text-base">
                            {variant
                                ? toToman(variant.price)
                                : "ناموجود"}
                        </p>
                    </div>

                    <Link
                        href={`/product/${product.slug}`}
                        aria-label={`مشاهده ${product.name}`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gold text-on-gold transition-colors hover:bg-gold/80 md:h-9 md:w-9"
                    >
                        <ArrowLeft size={17}/>
                    </Link>
                </div>
            </div>
        </article>
    );
}

export default ProductCardRow;