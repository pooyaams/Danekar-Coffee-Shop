import React from "react";
import {
    ChevronDown,
    Grid2x2,
    List,
    SlidersHorizontal,
} from "lucide-react";
import { SORT_OPTIONS } from "@/lib/constants";

function ShopPageToolbar({productCount, sort, onSortChange, view, onViewChange, onOpenFilters}) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={onOpenFilters}
                    className="lg:hidden flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border border-border text-text"
                >
                    <SlidersHorizontal size={15} />
                    فیلترها
                </button>

                <span className="text-sm text-text-soft">
                    {productCount.toLocaleString("fa-IR")} محصول
                </span>
            </div>

            <div className="flex items-center gap-2">
                <div className="relative">
                    <select
                        value={sort}
                        onChange={(event) => onSortChange(event.target.value)}
                        className="appearance-none px-3 py-2 pl-8 rounded-full text-xs font-bold bg-surface border border-border outline-none text-text"
                    >
                        {SORT_OPTIONS.map((option) => (
                            <option
                                key={option.value}
                                value={option.value}
                            >
                                {option.label}
                            </option>
                        ))}
                    </select>

                    <ChevronDown
                        size={14}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-text-soft"
                    />
                </div>

                <div className="hidden sm:flex items-center rounded-full border border-border overflow-hidden">
                    <button
                        type="button"
                        onClick={() => onViewChange("grid")}
                        className={
                            view === "grid"
                                ? "p-2 bg-bg-soft text-text"
                                : "p-2 text-text-soft"
                        }
                        aria-label="نمای گرید"
                        aria-pressed={view === "grid"}
                    >
                        <Grid2x2 size={16} />
                    </button>

                    <button
                        type="button"
                        onClick={() => onViewChange("list")}
                        className={
                            view === "list"
                                ? "p-2 bg-bg-soft text-text"
                                : "p-2 text-text-soft"
                        }
                        aria-label="نمای لیست"
                        aria-pressed={view === "list"}
                    >
                        <List size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ShopPageToolbar;
