import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Star, ArrowLeft, Heart } from "lucide-react";
import { toToman } from "@/lib/utils";

function ProductCard({ product }) {
    const variant = product?.variants?.[0];
    const rating = Math.min(5, Math.max(0, Number(product?.ratingAverage) || 0));

    const discount =
        variant?.oldPrice > variant?.price
            ? Math.round(
                ((variant.oldPrice - variant.price) / variant.oldPrice) * 100
            )
            : 0;

    const description =
        product?.shortDescription ||
        product?.details?.tastingNotes?.join("، ") ||
        product?.category;

    const productInfo =
        product?.productType === "coffee"
            ? product?.details?.roast
                ? `رست ${product.details.roast}`
                : product?.category
            : product?.details?.capacity
                ? `ظرفیت ${product.details.capacity}`
                : product?.category;

    return (
        <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-300 hover:-translate-y-1 hover:border-gold/50 hover:shadow-lg">
            {/* تصویر محصول */}
            <Link
                href={`/product/${product.slug}`}
                className="relative block aspect-[4/3] overflow-hidden bg-bg-soft"
            >
                {product?.images?.[0] ? (
                    <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        sizes="(max-width: 768px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center text-sm text-text-soft">
                        تصویر محصول
                    </div>
                )}

                {discount > 0 ? (
                    <span className="absolute right-3 top-3 rounded-full bg-rust px-2.5 py-1 text-[10px] font-bold text-white">
                        {discount}٪ تخفیف
                    </span>
                ) : product?.badge ? (
                    <span className="absolute right-3 top-3 rounded-full bg-gold-soft-light px-2.5 py-1 text-[10px] font-bold text-on-gold-soft">
                        {product.badge}
                    </span>
                ) : null}
            </Link>

            <button
                type="button"
                aria-label="افزودن به علاقه‌مندی‌ها"
                className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-border/50 bg-surface/90 text-text shadow-sm backdrop-blur transition-all hover:scale-110 hover:text-rust"
            >
                <Heart size={17} />
            </button>

            {/* اطلاعات محصول */}
            <div className="flex flex-1 flex-col p-3.5 md:p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="truncate text-[10px] font-semibold text-text-soft md:text-xs">
                        {productInfo}
                    </span>

                    <div
                        className="flex shrink-0 items-center gap-1"
                        title={`امتیاز ${rating.toFixed(1)} از ۵`}
                    >
                        <Star
                            size={13}
                            className="fill-gold text-gold"
                        />
                        <span className="text-[11px] font-bold text-text">
                            {rating.toLocaleString("fa-IR", {
                                maximumFractionDigits: 1,
                            })}
                        </span>
                    </div>
                </div>

                <Link
                    href={`/product/${product.slug}`}
                    className="line-clamp-1 text-sm font-extrabold leading-7 text-text transition-colors hover:text-gold md:text-base"
                >
                    {product.name}
                </Link>

                <p className="mt-1 line-clamp-2 min-h-9 text-[11px] leading-5 text-text-soft md:text-xs">
                    {description || " "}
                </p>

                {/* قیمت و لینک */}
                <div className="mt-auto flex items-end justify-between gap-2 border-t border-border pt-3">
                    <div className="min-w-0">
                        {discount > 0 && (
                            <p className="mb-0.5 text-[10px] text-text-soft line-through">
                                {toToman(variant.oldPrice)}
                            </p>
                        )}

                        <p className="whitespace-nowrap text-sm font-black text-text md:text-base">
                            {variant ? toToman(variant.price) : "ناموجود"}
                        </p>
                    </div>

                    <Link
                        href={`/product/${product.slug}`}
                        aria-label={`مشاهده ${product.name}`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold text-on-gold transition-colors hover:bg-gold/80"
                    >
                        <ArrowLeft size={17} />
                    </Link>
                </div>
            </div>
        </article>
    );
}

export default ProductCard;
