
"use client";

import { Heart, HeartCrack } from "lucide-react";
import Link from "next/link";
import { useInfiniteQuery } from "@tanstack/react-query";
import ProductCard from "@/components/modules/ProductCard";
import { fetchWishlist } from "@/lib/fetchUsersWishlist";
import AppSkeleton from "@/components/ui/AppSkeleton";

function WishlistContent() {
    const {
        data,
        isLoading,
        isError,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        refetch,
    } = useInfiniteQuery({
        queryKey: ["wishlist"],
        queryFn: fetchWishlist,
        initialPageParam: 1,
        getNextPageParam: (lastPage) =>
            lastPage.hasMore
                ? lastPage.currentPage + 1
                : undefined,
    });

    const items = data?.pages
        .flatMap((page) => page.products)
        .map((product) => ({
            ...product,
            isWished: true,
        })) ?? [];

    if (isLoading) {
        return (
            <div>
                <h1 className="text-xl md:text-2xl font-extrabold text-text">
                    علاقه‌مندی‌ها
                </h1>

                <div className="mt-2">
                    <AppSkeleton
                        width={125}
                        height={16}
                        className="rounded-md"
                    />
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
                    {Array.from({ length: 9 }).map((_, index) => (
                        <div
                            key={index}
                            className="rounded-2xl overflow-hidden bg-surface border border-border p-3.5"
                        >
                            <AppSkeleton
                                height={150}
                                className="rounded-xl"
                            />

                            <div className="mt-3 space-y-2">
                                <AppSkeleton width="35%" height={12} />
                                <AppSkeleton width="80%" height={16} />
                                <AppSkeleton width="50%" height={16} />
                                <AppSkeleton
                                    height={36}
                                    className="rounded-xl mt-3"
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex flex-col items-center text-center rounded-2xl border border-border bg-surface px-6 py-12">
                <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4 bg-rust/10">
                    <HeartCrack size={22} className="text-rust" />
                </div>

                <h2 className="text-sm font-bold text-text">
                    دریافت لیست علاقه‌مندی‌ها ناموفق بود
                </h2>

                <p className="text-xs text-text-soft mt-2 leading-6 max-w-xs">
                    در حال حاضر امکان نمایش محصولات ذخیره‌شده وجود ندارد.
                    لطفاً دوباره تلاش کنید.
                </p>

                <button
                    type="button"
                    onClick={() => refetch()}
                    className="mt-5 px-5 py-2.5 rounded-xl text-xs font-bold bg-gold text-on-gold hover:opacity-80 transition-opacity"
                >
                    تلاش مجدد
                </button>
            </div>
        );
    }

    return (
        <div>
            <h1 className="text-xl md:text-2xl font-extrabold text-text">
                علاقه‌مندی‌ها
            </h1>

            <p className="text-sm text-text-soft mt-1">
                {data?.pages[0]?.totalProducts.toLocaleString("fa-IR") ?? "۰"} محصول ذخیره‌شده
            </p>

            {items.length === 0 ? (
                <div className="flex flex-col items-center text-center rounded-2xl border border-dashed border-border bg-bg-soft px-6 py-14 mt-6">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4 bg-gold-soft-light">
                        <Heart size={20} className="text-on-gold-soft" />
                    </div>

                    <h2 className="font-bold text-sm text-text">
                        لیست علاقه‌مندی‌های شما خالی است
                    </h2>

                    <p className="text-xs text-text-soft mt-1.5 leading-6 max-w-xs">
                        روی قلب هر محصول بزنید تا برای بعداً اینجا ذخیره شود.
                    </p>

                    <Link
                        href="/shop"
                        className="mt-5 px-5 py-2 rounded-full text-xs font-bold bg-gold text-on-gold"
                    >
                        مشاهده فروشگاه
                    </Link>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
                        {items.map((item) => (
                            <ProductCard
                                key={item._id}
                                product={item}
                            />
                        ))}
                    </div>

                    {hasNextPage && (
                        <div className="flex justify-center mt-8">
                            <button
                                onClick={() => fetchNextPage()}
                                disabled={isFetchingNextPage}
                                className="px-6 py-2.5 rounded-xl text-sm font-bold bg-gold text-on-gold disabled:opacity-50"
                            >
                                {isFetchingNextPage
                                    ? "در حال دریافت..."
                                    : "نمایش بیشتر"}
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default WishlistContent;
