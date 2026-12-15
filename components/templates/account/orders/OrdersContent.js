"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useInfiniteQuery } from "@tanstack/react-query";
import {ORDER_STATUS, ORDERS_FILTERS} from "@/lib/constants";
import { fetchUserOrders } from "@/lib/fetchUsersOrders";
import { toToman } from "@/lib/utils";
import {toast} from "sonner";
import {useRouter} from "next/navigation";

function OrdersContent() {
    const [filter, setFilter] = useState("all");
    const router = useRouter();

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
        queryKey: ["user-orders", filter],
        queryFn: fetchUserOrders,
        initialPageParam: null,
        getNextPageParam: (lastPage) =>
            lastPage.hasMore ? lastPage.nextCursor : undefined,
    });

    const orders = data?.pages.flatMap((page) => page.orders) || [];

    async function handlePayment(order) {
        const paymentDeadline =
            new Date(order.createdAt).getTime() + 10 * 60 * 1000;

        if (Date.now() >= paymentDeadline) {
            toast.error("مهلت پرداخت این سفارش به پایان رسیده است.");
            await refetch();
            return;
        }

        if (!order.canPay || !order.paymentUrl) {
            toast.error("امکان پرداخت این سفارش وجود ندارد.");
            await refetch();
            return;
        }

        router.push(order.paymentUrl);
    }

    return (
        <div>
            <h1 className="text-xl md:text-2xl font-extrabold text-text">
                سفارش‌های من
            </h1>

            <p className="text-sm text-text-soft mt-1">
                سابقه‌ی خریدهای اخیر شما
            </p>

            {/* فیلتر وضعیت */}
            <div className="flex items-center gap-2 mt-5 mb-6 overflow-x-auto pb-1">
                {ORDERS_FILTERS.map((item) => (
                    <button
                        key={item.key}
                        onClick={() => setFilter(item.key)}
                        className={
                            filter === item.key
                                ? "whitespace-nowrap text-sm font-semibold px-4 py-2 rounded-full bg-text text-bg"
                                : "whitespace-nowrap text-sm font-semibold px-4 py-2 rounded-full bg-bg-soft text-text-soft border border-border"
                        }
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            {/* بارگذاری اولیه */}
            {isPending ? (
                <div className="text-center py-14 text-sm text-text-soft">
                    در حال دریافت سفارش‌ها...
                </div>
            ) : isError ? (
                /* خطا در دریافت سفارش‌ها */
                <div className="flex flex-col items-center text-center rounded-2xl border border-dashed border-border bg-bg-soft px-6 py-14">
                    <p className="text-sm text-text">
                        {error.message || "دریافت سفارش‌ها با خطا مواجه شد."}
                    </p>

                    <button
                        onClick={() => refetch()}
                        className="mt-5 px-5 py-2 rounded-full text-xs font-bold bg-gold text-on-gold"
                    >
                        تلاش مجدد
                    </button>
                </div>
            ) : orders.length === 0 ? (
                /* حالت خالی */
                <div className="flex flex-col items-center text-center rounded-2xl border border-dashed border-border bg-bg-soft px-6 py-14">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4 bg-gold-soft-light">
                        <ShoppingBag size={20} className="text-on-gold-soft" />
                    </div>

                    <h2 className="font-bold text-sm text-text">
                        سفارشی پیدا نشد
                    </h2>

                    <p className="text-xs text-text-soft mt-1.5 leading-6">
                        {filter === "all"
                            ? "هنوز سفارشی ثبت نکرده‌اید."
                            : "سفارشی با این وضعیت وجود ندارد."}
                    </p>

                    <Link
                        href="/shop"
                        className="mt-5 px-5 py-2 rounded-full text-xs font-bold bg-gold text-on-gold"
                    >
                        مشاهده فروشگاه
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => {
                        const status = ORDER_STATUS[order.status] || {
                            label: order.status,
                            className: "bg-bg-soft text-text-soft",
                        };

                        return (
                            <div
                                key={order.id}
                                className="rounded-2xl bg-surface border border-border overflow-hidden"
                            >
                                {/* سربرگ سفارش */}
                                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-bg-soft border-b border-border">
                                    <div>
                                        <div className="text-[11px] text-text-soft">
                                            شماره پیگیری
                                        </div>

                                        <div
                                            dir="ltr"
                                            className="text-sm font-bold text-text text-right"
                                        >
                                            {order.code}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <span className="text-xs text-text-soft">
                                            {order.date}
                                        </span>

                                        <span
                                            className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${status.className}`}
                                        >
                                            {status.label}
                                        </span>
                                    </div>
                                </div>

                                {/* اقلام سفارش */}
                                <div className="divide-y divide-border px-5">
                                    {order.items.map((item, index) => (
                                        <div
                                            key={`${item.name}-${item.variant}-${index}`}
                                            className="flex items-center gap-3 py-3.5"
                                        >
                                            <Image
                                                src={item.img}
                                                alt={item.name}
                                                width={56}
                                                height={56}
                                                className="w-14 h-14 rounded-xl object-cover shrink-0"
                                            />

                                            <div className="flex-1 min-w-0">
                                                <div className="text-sm font-bold truncate text-text">
                                                    {item.name}
                                                </div>

                                                <div className="text-xs text-text-soft mt-0.5">
                                                    {item.variant} ·{" "}
                                                    {item.qty.toLocaleString("fa-IR")} عدد
                                                </div>
                                            </div>

                                            <div className="text-sm font-bold text-text shrink-0">
                                                {toToman(item.price * item.qty)}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* جمع کل */}
                                {/* جمع کل و پرداخت */}
                                <div className="px-5 py-3.5 border-t border-border">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs text-text-soft">
                                            مبلغ کل (با هزینه‌ی ارسال)
                                        </span>

                                        <span className="text-sm font-extrabold text-text">
                                            {toToman(order.total)}
                                        </span>
                                    </div>

                                    {order.status === "pending" && order.canPay && order.paymentUrl && (
                                        <button
                                            onClick={() => handlePayment(order)}
                                            className="w-full mt-4 rounded-xl bg-gold text-on-gold py-3 text-sm font-bold"
                                        >
                                            پرداخت سفارش
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}

                    {/* بارگذاری سفارش‌های بیشتر */}
                    {hasNextPage && (
                        <div className="flex justify-center pt-2">
                            <button
                                onClick={() => fetchNextPage()}
                                disabled={isFetchingNextPage}
                                className="px-6 py-3 rounded-full text-sm font-bold bg-bg-soft text-text border border-border disabled:opacity-50"
                            >
                                {isFetchingNextPage
                                    ? "در حال دریافت..."
                                    : "نمایش سفارش‌های بیشتر"}
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default OrdersContent;
