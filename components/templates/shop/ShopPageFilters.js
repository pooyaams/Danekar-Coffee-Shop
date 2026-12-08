
import React from "react";
import FiltersContent from "@/components/templates/shop/FiltersContent";

function ShopPageFilters({ filterProps, onClearFilters }) {
    return (
        <aside className="hidden lg:block self-start pl-2">
            <FiltersContent
                {...filterProps}
                idPrefix="desktop"
            />

            <button
                type="button"
                onClick={onClearFilters}
                className="w-full mt-7 py-2.5 rounded-full text-xs font-bold border border-border text-text-soft"
            >
                پاک‌کردن همه فیلترها
            </button>
        </aside>
    );
}

export default ShopPageFilters;
