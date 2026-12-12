"use client";

import { useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";

import { MAX_PRICE } from "@/lib/constants";

import ShopPageHeader from "@/components/templates/shop/ShopPageHeader";
import ShopPageFilters from "@/components/templates/shop/ShopPageFilters";
import ShopPageToolbar from "@/components/templates/shop/ShopPageToolbar";
import ShopPageProductList from "@/components/templates/shop/ShopPageProductList";
import ShopMobileFilters from "@/components/templates/shop/ShopMobileFilters";

async function fetchProducts({ pageParam, queryKey }) {
    const [, filters, search] = queryKey;
    const params = new URLSearchParams();

    params.set("page", String(pageParam));

    if (search.length >= 3) {
        params.set("search", search);
    }

    if (filters.categories.length) {
        params.set("categories", filters.categories.join(","));
    }

    if (filters.roasts.length) {
        params.set("roasts", filters.roasts.join(","));
    }

    if (filters.processes.length) {
        params.set("processes", filters.processes.join(","));
    }

    if (filters.maxPrice < MAX_PRICE) {
        params.set("maxPrice", String(filters.maxPrice));
    }

    if (filters.minRating > 0) {
        params.set("minRating", String(filters.minRating));
    }

    const sort = filters.sort === "cheap" ? "cheapest" : filters.sort;
    params.set("sort", sort);

    const response = await fetch(`/api/product?${params.toString()}`);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "خطا در دریافت محصولات");
    }

    return data;
}

function ShopMainContent() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const search = searchParams.get("search")?.trim() || "";

    // فیلترها
    const [cats, setCats] = useState(new Set());
    const [roasts, setRoasts] = useState(new Set());
    const [processes, setProcesses] = useState(new Set());

    const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
    const [minRating, setMinRating] = useState(0);

    // تنظیمات نمایش
    const [sort, setSort] = useState("popular");
    const [view, setView] = useState("grid");
    const [drawerOpen, setDrawerOpen] = useState(false);

    function toggleInSet(currentSet, value, setter) {
        const nextSet = new Set(currentSet);

        if (nextSet.has(value)) {
            nextSet.delete(value);
        } else {
            nextSet.add(value);
        }

        setter(nextSet);
    }

    function clearFilters() {
        setCats(new Set());
        setRoasts(new Set());
        setProcesses(new Set());
        setMaxPrice(MAX_PRICE);
        setMinRating(0);
    }

    function clearSearch() {
        router.replace("/shop", { scroll: false });
    }

    const filters = {
        categories: Array.from(cats).sort(),
        roasts: Array.from(roasts).sort(),
        processes: Array.from(processes).sort(),
        maxPrice,
        minRating,
        sort,
    };

    const {
        data,
        isPending,
        isError,
        error,
        refetch,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useInfiniteQuery({
        queryKey: ["products", filters, search],
        queryFn: fetchProducts,
        initialPageParam: 1,
        getNextPageParam: (lastPage) =>
            lastPage.pagination.hasMore
                ? lastPage.pagination.page + 1
                : undefined,
    });

    const items =
        data?.pages.flatMap((page) => page.products) || [];

    const productCount =
        data?.pages[0]?.pagination.total || 0;

    const activeChips = [
        ...Array.from(cats).map((value) => ({
            group: "cat",
            value,
            label: value,
        })),

        ...Array.from(roasts).map((value) => ({
            group: "roast",
            value,
            label: `رست ${value}`,
        })),

        ...Array.from(processes).map((value) => ({
            group: "process",
            value,
            label: value,
        })),

        ...(minRating > 0
            ? [{
                group: "rating",
                value: "",
                label: `${minRating}★ و بالاتر`,
            }]
            : []),

        ...(maxPrice < MAX_PRICE
            ? [{
                group: "price",
                value: "",
                label: `تا ${maxPrice.toLocaleString("fa-IR")} تومان`,
            }]
            : []),
    ];

    function removeChip(group, value) {
        switch (group) {
            case "cat":
                toggleInSet(cats, value, setCats);
                break;

            case "roast":
                toggleInSet(roasts, value, setRoasts);
                break;

            case "process":
                toggleInSet(processes, value, setProcesses);
                break;

            case "rating":
                setMinRating(0);
                break;

            case "price":
                setMaxPrice(MAX_PRICE);
                break;

            default:
                break;
        }
    }

    const filterProps = {
        cats,
        roasts,
        processes,
        maxPrice,
        minRating,

        onToggleCategory: (value) =>
            toggleInSet(cats, value, setCats),

        onToggleRoast: (value) =>
            toggleInSet(roasts, value, setRoasts),

        onToggleProcess: (value) =>
            toggleInSet(processes, value, setProcesses),

        onMaxPriceChange: setMaxPrice,
        onMinRatingChange: setMinRating,
    };

    return (
        <div className="bg-bg text-text min-h-screen transition-colors duration-300">
            <ShopPageHeader />

            <section className="max-w-7xl mx-auto px-5 md:px-8 py-8 grid lg:grid-cols-[260px_1fr] gap-8 items-start">
                <ShopPageFilters
                    filterProps={filterProps}
                    onClearFilters={clearFilters}
                />

                <div>
                    <ShopPageToolbar
                        productCount={productCount}
                        sort={sort}
                        onSortChange={setSort}
                        view={view}
                        onViewChange={setView}
                        onOpenFilters={() => setDrawerOpen(true)}
                    />

                    {search.length >= 3 && (
                        <div className="flex items-center justify-between gap-3 mb-5 rounded-xl border border-border bg-surface px-4 py-3">
                            <p className="text-sm text-text-soft">
                                نتایج جست‌وجو برای:
                                <span className="font-bold text-text mr-1">
                                    {search}
                                </span>
                            </p>

                            <button
                                type="button"
                                onClick={clearSearch}
                                className="flex items-center gap-1 text-xs font-bold text-text-soft hover:text-text"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    )}

                    {activeChips.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-5">
                            {activeChips.map((chip) => (
                                <button
                                    key={`${chip.group}-${chip.value}`}
                                    type="button"
                                    onClick={() =>
                                        removeChip(chip.group, chip.value)
                                    }
                                    className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-bg-soft border border-border text-text"
                                >
                                    {chip.label}
                                    <X size={12} />
                                </button>
                            ))}
                        </div>
                    )}

                    {isPending ? (
                        <div className="text-center py-20 text-sm text-text-soft">
                            در حال دریافت محصولات...
                        </div>
                    ) : isError ? (
                        <div className="text-center py-20">
                            <p className="text-sm text-text-soft">
                                {error.message}
                            </p>

                            <button
                                type="button"
                                onClick={() => refetch()}
                                className="mt-3 text-xs font-bold underline text-text"
                            >
                                تلاش مجدد
                            </button>
                        </div>
                    ) : (
                        <>
                            <ShopPageProductList
                                items={items}
                                view={view}
                                onClearFilters={clearFilters}
                            />

                            {hasNextPage && (
                                <div className="flex justify-center mt-8">
                                    <button
                                        type="button"
                                        onClick={() => fetchNextPage()}
                                        disabled={isFetchingNextPage}
                                        className="px-6 py-3 rounded-full bg-surface border border-border text-sm font-bold text-text disabled:opacity-50"
                                    >
                                        {isFetchingNextPage
                                            ? "در حال دریافت..."
                                            : "نمایش محصولات بیشتر"}
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </section>

            {drawerOpen && (
                <ShopMobileFilters
                    setDrawerOpen={setDrawerOpen}
                    filterProps={filterProps}
                    onClearFilters={clearFilters}
                />
            )}
        </div>
    );
}

export default ShopMainContent;
