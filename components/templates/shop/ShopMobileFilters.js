
import React from "react";
import { X } from "lucide-react";
import FiltersContent from "@/components/templates/shop/FiltersContent";

function ShopMobileFilters({setDrawerOpen, filterProps, onClearFilters}) {
    return (
        <>
            <div
                onClick={() => setDrawerOpen(false)}
                className="lg:hidden fixed inset-0 z-60 bg-espresso/40"
            />

            <div className="lg:hidden fixed inset-y-0 right-0 z-70 w-[85%] max-w-sm bg-bg overflow-y-auto">
                <div className="flex items-center justify-between p-5 border-b border-border">
                    <h3 className="font-bold text-text">
                        فیلترها
                    </h3>

                    <button
                        type="button"
                        onClick={() => setDrawerOpen(false)}
                        aria-label="بستن"
                        className="p-1 text-text"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="p-5">
                    <FiltersContent
                        {...filterProps}
                        idPrefix="mobile"
                    />

                    <button
                        type="button"
                        onClick={onClearFilters}
                        className="w-full mt-7 py-2.5 rounded-full text-xs font-bold border border-border text-text-soft"
                    >
                        پاک‌کردن همه فیلترها
                    </button>
                </div>

                <div className="p-5 border-t border-border">
                    <button
                        type="button"
                        onClick={() => setDrawerOpen(false)}
                        className="w-full py-3 rounded-full font-bold text-sm bg-gold text-on-gold"
                    >
                        نمایش نتایج
                    </button>
                </div>
            </div>
        </>
    );
}

export default ShopMobileFilters;
