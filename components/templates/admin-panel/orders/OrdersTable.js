"use client";

import { memo, useState } from "react";
import {
    keepPreviousData,
    useInfiniteQuery,
} from "@tanstack/react-query";
import Link from "next/link";
import { Eye, LoaderCircle } from "lucide-react";

import {
    Button,
    DataTable,
    SearchFilter as BaseSearchFilter,
    Status,
} from "@/components/templates/admin-panel/components";

import RequestState from "@/components/templates/admin-panel/RequestState";
import useDebounce from "@/hooks/useDebounce";

import { orderStatus, paymentStatus } from "@/lib/constants";
import { toToman } from "@/lib/utils";

const SearchFilter = memo(BaseSearchFilter);

const filterOptions = [
    { value: "all", label: "همه وضعیت‌ها" },
    ...Object.entries(orderStatus).map(([value, item]) => ({
        value,
        label: item.label,
    })),
];

async function getOrders({ pageParam, search, status }) {
    const params = new URLSearchParams({
        page: String(pageParam),
        limit: "10",
        search,
        status,
    });

    const response = await fetch(`/api/admin/orders?${params}`);
    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.error?.message || "دریافت سفارش‌ها ناموفق بود."
        );
    }

    return result.data;
}

export default function OrdersTable() {
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");

    const debouncedSearch = useDebounce(search.trim(), 500);

    const {
        data,
        isPending,
        isError,
        error,
        refetch,
        fetchNextPage,
        hasNextPage,
        isFetching,
        isFetchingNextPage,
    } = useInfiniteQuery({
        queryKey: ["admin", "orders", debouncedSearch, status],
        queryFn: ({ pageParam }) =>
            getOrders({
                pageParam,
                search: debouncedSearch,
                status,
            }),
        initialPageParam: 1,
        getNextPageParam: (lastPage) => {
            const { page, totalPages } = lastPage.pagination;

            return page < totalPages ? page + 1 : undefined;
        },
        placeholderData: keepPreviousData,
    });

    const orders = data?.pages.flatMap((page) => page.orders) || [];
    const total = data?.pages[0]?.pagination.total || 0;

    const columns = [
        {
            key: "trackingCode",
            label: "شماره سفارش",
            render: (row) => (
                <span className="whitespace-nowrap">
                    {row.trackingCode}
                </span>
            ),
        },
        {
            key: "fullName",
            label: "مشتری",
        },
        {
            key: "date",
            label: "تاریخ",
        },
        {
            key: "totalPrice",
            label: "مبلغ کل",
            render: (row) => (
                <span className="whitespace-nowrap">
                    {toToman(row.totalPrice)}
                </span>
            ),
        },
        {
            key: "paymentStatus",
            label: "وضعیت پرداخت",
            render: (row) => (
                <Status
                    value={row.paymentStatus}
                    map={paymentStatus}
                />
            ),
        },
        {
            key: "status",
            label: "وضعیت سفارش",
            render: (row) => (
                <Status
                    value={row.status}
                    map={orderStatus}
                />
            ),
        },
        {
            key: "actions",
            label: "جزئیات",
            render: (row) => (
                <Link
                    href={`/admin-panel/orders/${row.id}`}
                    title="مشاهده جزئیات سفارش"
                    className="inline-flex items-center justify-center rounded-lg p-2 text-text-soft transition-colors hover:bg-bg-soft hover:text-gold"
                >
                    <Eye size={17} />
                </Link>
            ),
        },
    ];

    return (
        <div className="space-y-5">
            <SearchFilter
                search={search}
                setSearch={setSearch}
                placeholder="جست‌وجو بر اساس شماره سفارش، نام یا موبایل..."
                filters={status}
                setFilter={setStatus}
                filterOptions={filterOptions}
            />

            {isError && data && (
                <p className="text-sm text-rust">
                    دریافت اطلاعات جدید با خطا مواجه شد.
                </p>
            )}

            <div className="overflow-hidden rounded-2xl border border-border bg-surface">
                {isPending ? (
                    <RequestState type="loading" />
                ) : isError && !data ? (
                    <RequestState
                        type="error"
                        message={error.message}
                        onRetry={refetch}
                    />
                ) : (
                    <DataTable
                        columns={columns}
                        rows={orders}
                        empty="سفارشی با این مشخصات پیدا نشد."
                    />
                )}
            </div>

            {data && (
                <div className="flex flex-col items-center gap-3 py-3">
                    {hasNextPage && (
                        <Button
                            variant="secondary"
                            onClick={() => fetchNextPage()}
                            disabled={isFetching}
                        >
                            {isFetchingNextPage ? (
                                <>
                                    <LoaderCircle
                                        size={16}
                                        className="animate-spin"
                                    />
                                    در حال دریافت...
                                </>
                            ) : (
                                "نمایش سفارش‌های بیشتر"
                            )}
                        </Button>
                    )}

                    <p className="text-xs text-text-soft">
                        نمایش {orders.length.toLocaleString("fa-IR")} از{" "}
                        {total.toLocaleString("fa-IR")} سفارش
                    </p>

                    {!hasNextPage && (
                        <span className="text-xs text-text-soft">
                            همه سفارش‌ها نمایش داده شدند.
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
