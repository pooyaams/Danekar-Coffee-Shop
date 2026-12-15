
"use client";

import {AlertCircle, MessageSquare, Trash2} from "lucide-react";
import Link from "next/link";
import { useInfiniteQuery } from "@tanstack/react-query";

import Stars from "@/components/modules/Stars";
import { fetchUsersReviews } from "@/lib/fetchUsersReviews";
import { REVIEWS_STATUS } from "@/lib/constants";
import AppSkeleton from "@/components/ui/AppSkeleton";
import {toast} from "sonner";

function ReviewsContent() {
    const {
        data,
        isLoading,
        isError,
        error,
        refetch,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useInfiniteQuery({
        queryKey: ["reviews"],
        queryFn: fetchUsersReviews,
        initialPageParam: 1,
        getNextPageParam: (lastPage) =>
            lastPage.hasMore
                ? lastPage.currentPage + 1
                : undefined,
    });

    const reviews = data?.pages.flatMap((page) => page.reviews) ?? [];

    const handleDelete = async (reviewId) => {

        const response = await fetch(`/api/reviews/account?reviewId=${reviewId}`, {
            method: "DELETE",
        });

        const data = await response.json();

        if (!response.ok) {
            toast.error(data.message);
        }

        await refetch();
    }

    if (isLoading) {
        return (
            <div className="space-y-4 pt-5">
                {Array.from({ length: 4 }).map((_, index) => (
                    <div
                        key={index}
                        className="rounded-2xl p-5 bg-surface border border-border"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 space-y-2">
                                <AppSkeleton
                                    width="45%"
                                    height={17}
                                    className="rounded-md"
                                />

                                <AppSkeleton
                                    width={90}
                                    height={14}
                                    className="rounded-md"
                                />
                            </div>

                            <AppSkeleton
                                width={85}
                                height={25}
                                className="rounded-full"
                            />
                        </div>

                        <div className="mt-4 space-y-2">
                            <AppSkeleton height={13} />
                            <AppSkeleton width="85%" height={13} />
                            <AppSkeleton width="60%" height={13} />
                        </div>

                        <div className="flex justify-between items-center mt-5 pt-3 border-t border-border">
                            <AppSkeleton
                                width={90}
                                height={13}
                            />

                            <AppSkeleton
                                width={65}
                                height={15}
                            />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex flex-col items-center text-center rounded-2xl border border-border bg-surface mt-5 px-6 py-12">
                <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4 bg-rust/10">
                    <AlertCircle size={22} className="text-rust" />
                </div>

                <h2 className="text-sm font-bold text-text">
                    دریافت نظرات با مشکل مواجه شد
                </h2>

                <p className="text-xs text-text-soft mt-2 leading-6 max-w-xs">
                    {error.message || "در حال حاضر امکان دریافت نظرات وجود ندارد. لطفاً دوباره تلاش کنید."}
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
        <div className={"pt-5"}>
            {reviews.length === 0 ? (
                <div className="flex flex-col items-center text-center rounded-2xl border border-dashed border-border bg-bg-soft px-6 py-14">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4 bg-gold-soft-light">
                        <MessageSquare
                            size={20}
                            className="text-on-gold-soft"
                        />
                    </div>

                    <h2 className="font-bold text-sm text-text">
                        نظری ثبت نکرده‌اید
                    </h2>

                    <p className="text-xs text-text-soft mt-1.5 leading-6 max-w-xs">
                        بعد از خرید محصولات، تجربه خود را با دیگران به اشتراک بگذارید.
                    </p>
                </div>
            ) : (
                <>
                    <div className="space-y-4">
                        {reviews.map((review) => (
                            <div
                                key={review._id}
                                className="rounded-2xl p-5 bg-surface border border-border"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <Link
                                            href={`/product/${review.product?.slug}`}
                                            className="text-sm font-bold truncate text-text hover:opacity-70"
                                        >
                                            {review.product?.name || "محصول حذف‌شده"}
                                        </Link>

                                        <div className="mt-2">
                                            <Stars rating={review.rating} />
                                        </div>
                                    </div>

                                    <span
                                        className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                                            REVIEWS_STATUS[review.status]?.className ?? ""
                                        }`}
                                    >
                                        {REVIEWS_STATUS[review.status]?.label ?? "نامشخص"}
                                    </span>
                                </div>

                                <p className="text-sm text-text-soft leading-7 mt-3">
                                    {review.comment}
                                </p>

                                <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                                    <span className="text-xs text-text-soft">
                                        {new Date(review.createdAt).toLocaleDateString("fa-IR")}
                                    </span>

                                    <button
                                        onClick={() => handleDelete(review?._id)}
                                        type="button"
                                        className="flex items-center gap-1.5 text-xs font-semibold text-rust hover:opacity-70"
                                    >
                                        <Trash2 size={14} />
                                        حذف نظر
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {hasNextPage && (
                        <div className="flex justify-center mt-8">
                            <button
                                type="button"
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

export default ReviewsContent;
