"use client";

import { memo, useState } from "react";
import {
    keepPreviousData,
    useInfiniteQuery,
} from "@tanstack/react-query";
import Link from "next/link";
import {
    CircleCheck,
    CircleHelp,
    CircleX,
    Clock3,
    CreditCard,
    Eye,
    LoaderCircle,
} from "lucide-react";

import {
    Button,
    DataTable,
    SearchFilter as BaseSearchFilter,
    StatCard,
    Status,
} from "@/components/templates/admin-panel/components";

import RequestState from "@/components/templates/admin-panel/RequestState";
import useDebounce from "@/hooks/useDebounce";

import {
    paymentAttemptStatus,
    paymentProviders,
} from "@/lib/constants";

import { toToman } from "@/lib/utils";

const SearchFilter = memo(BaseSearchFilter);

const filterOptions = [
    { value: "all", label: "همه وضعیت‌ها" },
    ...Object.entries(paymentAttemptStatus).map(([value, item]) => ({
        value,
        label: item.label,
    })),
];

async function getPaymentAttempts({ pageParam, search, status }) {
    const params = new URLSearchParams({
        page: String(pageParam),
        limit: "10",
        search,
        status,
    });

    const response = await fetch(
        `/api/admin/payment-attempts?${params}`
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.error?.message ||
                "دریافت تلاش‌های پرداخت ناموفق بود."
        );
    }

    return result.data;
}

export default function PaymentAttemptsTable() {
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
        queryKey: [
            "admin",
            "payment-attempts",
            debouncedSearch,
            status,
        ],
        queryFn: ({ pageParam }) =>
            getPaymentAttempts({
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

    const attempts =
        data?.pages.flatMap((page) => page.attempts) || [];

    const total = data?.pages[0]?.pagination.total || 0;
    const stats = data?.pages[0]?.stats;

    const columns = [
        {
            key: "id",
            label: "شناسه تلاش",
            render: (row) => (
                <span
                    dir="ltr"
                    className="whitespace-nowrap text-xs text-text-soft"
                    title={row.id}
                >
                    {row.id.slice(-8)}
                </span>
            ),
        },
        {
            key: "orderId",
            label: "شماره سفارش",
            render: (row) => (
                <span className="whitespace-nowrap">
                    {row.orderId || "—"}
                </span>
            ),
        },
        {
            key: "customer",
            label: "مشتری",
            render: (row) => (
                <div className="flex min-w-32 flex-col gap-1">
                    <span>{row.customer}</span>
                    <span
                        dir="ltr"
                        className="text-right text-xs text-text-soft"
                    >
                        {row.phone}
                    </span>
                </div>
            ),
        },
        {
            key: "provider",
            label: "درگاه",
            render: (row) => (
                <span className="whitespace-nowrap">
                    {paymentProviders[row.provider] || row.provider || "—"}
                </span>
            ),
        },
        {
            key: "amount",
            label: "مبلغ",
            render: (row) => (
                <span className="whitespace-nowrap">
                    {toToman(row.amount)}
                </span>
            ),
        },
        {
            key: "status",
            label: "وضعیت",
            render: (row) => (
                <Status
                    value={row.status}
                    map={paymentAttemptStatus}
                />
            ),
        },
        {
            key: "date",
            label: "تاریخ ثبت",
            render: (row) => (
                <span className="whitespace-nowrap">
                    {row.date || "—"}
                </span>
            ),
        },
        {
            key: "actions",
            label: "سفارش",
            render: (row) =>
                row.orderObjectId ? (
                    <Link
                        href={`/admin-panel/orders/${row.orderObjectId}`}
                        title="مشاهده سفارش"
                        className="inline-flex items-center justify-center rounded-lg p-2 text-text-soft transition-colors hover:bg-bg-soft hover:text-gold"
                    >
                        <Eye size={17} />
                    </Link>
                ) : (
                    <span className="text-text-soft">—</span>
                ),
        },
    ];

    return (
        <div className="space-y-5">
            {stats && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                    <StatCard
                        title="کل تلاش‌ها"
                        value={stats.total.toLocaleString("fa-IR")}
                        icon={CreditCard}
                        tone="gold"
                        note="تمام تلاش‌های پرداخت"
                    />

                    <StatCard
                        title="پرداخت موفق"
                        value={stats.successful.toLocaleString("fa-IR")}
                        icon={CircleCheck}
                        tone="green"
                        note="تراکنش‌های موفق"
                    />

                    <StatCard
                        title="پرداخت ناموفق"
                        value={stats.failed.toLocaleString("fa-IR")}
                        icon={CircleX}
                        tone="red"
                        note="تراکنش‌های ناموفق"
                    />

                    <StatCard
                        title="در انتظار"
                        value={stats.pending.toLocaleString("fa-IR")}
                        icon={Clock3}
                        tone="orange"
                        note="تراکنش‌های در انتظار"
                    />

                    <StatCard
                        title="نامشخص"
                        value={stats.unknown.toLocaleString("fa-IR")}
                        icon={CircleHelp}
                        tone="blue"
                        note="نیازمند بررسی وضعیت"
                    />
                </div>
            )}

            <SearchFilter
                search={search}
                setSearch={setSearch}
                placeholder="جست‌وجو بر اساس شناسه، سفارش، مشتری یا موبایل..."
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
                        rows={attempts}
                        empty="تلاش پرداختی با این مشخصات پیدا نشد."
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
                                "نمایش تلاش‌های بیشتر"
                            )}
                        </Button>
                    )}

                    <p className="text-xs text-text-soft">
                        نمایش{" "}
                        {attempts.length.toLocaleString("fa-IR")} از{" "}
                        {total.toLocaleString("fa-IR")} تلاش پرداخت
                    </p>

                    {!hasNextPage && (
                        <span className="text-xs text-text-soft">
                            همه تلاش‌های پرداخت نمایش داده شدند.
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}