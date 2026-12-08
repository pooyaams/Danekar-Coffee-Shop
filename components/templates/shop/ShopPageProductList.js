
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Heart, Star } from "lucide-react";

import ProductCard from "@/components/modules/ProductCard";
import { toToman } from "@/lib/utils";
import ProductCardRow from "@/components/templates/shop/ProductCardRow";

function ShopPageProductList({ items, view, onClearFilters }) {
    if (items.length === 0) {
        return (
            <div className="py-20 text-center">
                <p className="text-sm text-text-soft">
                    محصولی با این فیلترها پیدا نشد.
                </p>

                <button
                    type="button"
                    onClick={onClearFilters}
                    className="mt-3 text-xs font-bold underline text-text"
                >
                    پاک‌کردن فیلترها
                </button>
            </div>
        );
    }

    if (view === "grid") {
        return (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6">
                {items.map((product) => (
                    <ProductCard
                        key={product._id}
                        product={product}
                    />
                ))}
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-3 md:gap-4">
            {items.map((product) => (
                <ProductCardRow
                    key={product._id}
                    product={product}
                />
            ))}
        </div>
    );
}

export default ShopPageProductList;
