"use client"

import React, {useCallback, useEffect, useState} from 'react';
import {Star, MessageSquare, Lock } from "lucide-react";
import Link from "next/link";
import {toast} from "sonner";
import Loader from "@/components/modules/Loader";
import Stars from "@/components/modules/Stars";
import {formatRelativeDate} from "@/lib/utils";
import {useAuth} from "@/context/AuthContext";

// const RATING_BREAKDOWN = [
//     { stars: 5, widthClass: "w-4/5" },
//     { stars: 4, widthClass: "w-[14%]" },
//     { stars: 3, widthClass: "w-[4%]" },
//     { stars: 2, widthClass: "w-[1%]" },
//     { stars: 1, widthClass: "w-[1%]" },
// ];

function ProductReviews({product}) {

    const [myRating, setMyRating] = useState(0);
    const [reviewText, setReviewText] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [page, setPage] = useState(1);
    const [reviews, setReviews] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [hasNextPage, setHasNextPage] = useState(false);

    const { isAuthenticated } = useAuth();

    const submitReview = async () => {
        if(myRating < 1 || myRating > 5) {
            return toast.error("امتیاز باید عدد صحیحی بین 1 تا 5 است.");
        }

        if (reviewText.trim().length < 5 || reviewText.trim().length > 2000) {
            return toast.error("نظر باید حداقل 5 و حداکثر 2000 کاراکتر باشد.");
        }

        setIsSubmitting(true);
        const res = await fetch("/api/reviews", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({comment: reviewText, rating: myRating, productId: product._id}),
        });

        const data = await res.json();

        if (res.ok) {
            toast.success(data.message);
            setMyRating(0);
            setReviewText("");
        }else {
            toast.error(data.message);
        }

        setIsSubmitting(false);
    }

    const getReviews = useCallback(async (requestedPage) => {
        setIsLoading(true);

        try {
            const res = await fetch(
                `/api/reviews?productId=${product._id}&page=${requestedPage}`
            );

            if (!res.ok) {
                throw new Error("Failed to fetch reviews");
            }

            const data = await res.json();

            console.log(data)

            if (requestedPage === 1) {
                setReviews(data.reviews);
            } else {
                setReviews((prev) => [
                    ...prev,
                    ...data.reviews,
                ]);
            }

            setPage(requestedPage);
            setHasNextPage(data.pagination.hasNextPage);
        } catch (error) {
            toast.error("خطا در دریافت نظرات");
        } finally {
            setIsLoading(false);
        }
    }, [product._id]);

    useEffect(() => {
        setPage(1);
        setReviews([]);
        setHasNextPage(false);

        getReviews(1);
    }, [getReviews]);

    return (
        <div id="reviews" className="py-8 grid md:grid-cols-3 gap-8">
            <div>
                <div className="text-4xl font-extrabold text-text">{product.ratingAverage.toLocaleString("fa-IR")}</div>
                <div className="mt-2">
                    <Stars rating={product.ratingCount} />
                </div>
                <div className="text-xs text-text-soft mt-1">از {product.ratingCount.toLocaleString("fa-IR")} نظر</div>

                {/*<div className="mt-4 space-y-1.5">*/}
                {/*    {RATING_BREAKDOWN.map((row) => (*/}
                {/*        <div key={row.stars} className="flex items-center gap-2 text-xs text-text">*/}
                {/*            <span className="w-4">{row.stars.toLocaleString("fa-IR")}</span>*/}
                {/*            <div className="flex-1 h-1.5 rounded-full bg-bg-soft overflow-hidden">*/}
                {/*                <div className={`h-full bg-gold ${row.widthClass}`} />*/}
                {/*            </div>*/}
                {/*        </div>*/}
                {/*    ))}*/}
                {/*</div>*/}
                <hr className={"text-border mt-4"}/>
            </div>

            <div className="md:col-span-2">
                <div className="relative overflow-hidden rounded-2xl p-5 bg-surface border border-border mb-6">
                    <fieldset
                        disabled={!isAuthenticated}
                        aria-hidden={!isAuthenticated}
                        className={`min-w-0 ${!isAuthenticated ? "blur-sm select-none pointer-events-none" : ""}`}
                    >
                        <div className="text-sm font-bold mb-2 text-text">ثبت نظر شما</div>
                        <div className="flex gap-1 mb-3">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <button key={i} type="button" onClick={() => setMyRating(i)} aria-label={`امتیاز ${i}`}>
                                    <Star size={22} className={myRating >= i ? "fill-yellow text-yellow" : "text-yellow"} />
                                </button>
                            ))}
                        </div>
                        <textarea
                            value={reviewText}
                            onChange={(e) => setReviewText(e.target.value)}
                            rows={3}
                            placeholder="تجربه‌تون از این قهوه رو بنویسید..."
                            className="w-full px-4 py-3 rounded-xl text-sm bg-bg-soft border border-border outline-none text-text placeholder:text-text-soft"
                        />
                        <button
                            type="button"
                            onClick={submitReview}
                            disabled={isSubmitting}
                            className="mt-3 px-5 py-2 rounded-full text-xs font-bold bg-gold text-on-gold disabled:opacity-50"
                        >
                            ثبت نظر
                        </button>
                    </fieldset>

                    {!isAuthenticated && (
                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 px-6 text-center bg-surface/60">
                            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-gold-soft-light">
                                <Lock size={18} className="text-on-gold-soft" />
                            </div>
                            <p className="text-sm font-bold text-text">برای ثبت نظر ابتدا وارد حساب کاربری خود شوید.</p>
                            <Link href="/login" className="px-5 py-2 rounded-full text-xs font-bold bg-gold text-on-gold">
                                ورود به حساب
                            </Link>
                        </div>
                    )}
                </div>

                {reviews.length === 0 ? (
                    <div className="flex flex-col items-center text-center rounded-2xl border border-dashed border-border bg-bg-soft px-6 py-10">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4 bg-gold-soft-light">
                            <MessageSquare size={20} className="text-on-gold-soft" />
                        </div>
                        <h3 className="font-bold text-sm text-text">هنوز نظری برای این محصول ثبت نشده است</h3>
                        <p className="text-xs text-text-soft mt-1.5 leading-6 max-w-xs">
                            اگر این محصول را امتحان کرده‌اید، اولین نفری باشید که تجربه‌ی خود را با دیگران به اشتراک می‌گذارد.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="space-y-5">
                            {reviews.map((review, i) => (
                                <div
                                    key={review._id}
                                    className={i < reviews.length - 1 ? "pb-5 border-b border-border" : ""}
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="font-bold text-sm text-text">{review?.user.fullName}</span>
                                        <span className="text-xs text-text-soft">{formatRelativeDate(review?.createdAt)}</span>
                                    </div>
                                    <div className="my-1.5">
                                        <Stars rating={review?.rating} />
                                    </div>
                                    <p className="text-sm text-text-soft leading-6">{review?.comment}</p>
                                </div>
                            ))}
                        </div>

                        {hasNextPage > 0 && (
                            <button
                                type="button"
                                onClick={() => getReviews(page + 1)}
                                className="mt-6 w-full py-2.5 rounded-full text-sm font-bold border border-border text-text hover:bg-bg-soft"
                            >
                                {
                                    isLoading ? <Loader/> : "نمایش بیشتر"
                                }
                            </button>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default ProductReviews;