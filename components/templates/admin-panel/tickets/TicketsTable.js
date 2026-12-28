"use client";

import { memo, useState } from "react";
import { useRouter } from "next/navigation";
import {
    keepPreviousData,
    useInfiniteQuery,
} from "@tanstack/react-query";
import {
    Headset,
    LoaderCircle,
    MessageSquare,
    MessageSquareText,
    Ticket,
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

import { ticketStatus } from "@/lib/constants";

const SearchFilter = memo(BaseSearchFilter);

const filterOptions = [
    { value: "all", label: "همه وضعیت‌ها" },
    { value: "open", label: "باز" },
    { value: "answered", label: "پاسخ داده‌شده" },
    { value: "closed", label: "بسته‌شده" },
];

async function getTickets({ pageParam, search, status }) {
    const params = new URLSearchParams({
        page: String(pageParam),
        limit: "10",
        search,
        status,
    });

    const response = await fetch(`/api/admin/tickets?${params}`);
    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.error?.message || "دریافت تیکت‌ها ناموفق بود."
        );
    }

    return result.data;
}

export default function TicketsTable() {
    const router = useRouter();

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
            "tickets",
            debouncedSearch,
            status,
        ],

        queryFn: ({ pageParam }) =>
            getTickets({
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

    const tickets =
        data?.pages.flatMap((page) => page.tickets) || [];

    const total = data?.pages[0]?.pagination.total || 0;
    const stats = data?.pages[0]?.stats;

    const columns = [
        {
            key: "ticketNumber",
            label: "شناسه پیگیری",
            render: (row) => (
                <span className="whitespace-nowrap text-sm font-semibold text-gold">
                    #{row.ticketNumber.toLocaleString("fa-IR")}
                </span>
            ),
        },
        {
            key: "customer",
            label: "مشتری",
            render: (row) => (
                <div className="min-w-28">
                    <p className="text-sm text-text">
                        {row.customer}
                    </p>

                    {row.phone && (
                        <p
                            dir="ltr"
                            className="mt-1 text-right text-xs text-text-soft"
                        >
                            {row.phone}
                        </p>
                    )}
                </div>
            ),
        },
        {
            key: "subject",
            label: "موضوع",
            render: (row) => (
                <span className="block min-w-36 max-w-56 text-sm leading-6">
                    {row.subject}
                </span>
            ),
        },
        {
            key: "department",
            label: "دپارتمان",
            render: (row) => (
                <span className="whitespace-nowrap text-xs text-text-soft">
                    {row.department}
                </span>
            ),
        },
        {
            key: "messageCount",
            label: "پیام‌ها",
            render: (row) => (
                <div className="flex items-center gap-1.5 whitespace-nowrap text-text-soft">
                    <MessageSquare size={15} />

                    <span className="text-sm">
                        {row.messageCount.toLocaleString("fa-IR")}
                    </span>
                </div>
            ),
        },
        {
            key: "date",
            label: "آخرین فعالیت",
            render: (row) => (
                <span className="whitespace-nowrap text-xs text-text-soft">
                    {row.date}
                </span>
            ),
        },
        {
            key: "status",
            label: "وضعیت",
            render: (row) => (
                <Status
                    value={row.status}
                    map={ticketStatus}
                />
            ),
        },
    ];

    return (
        <div className="space-y-5">
            {stats && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        title="کل تیکت‌ها"
                        value={stats.total.toLocaleString("fa-IR")}
                        icon={Ticket}
                        tone="gold"
                        note="تمام درخواست‌های ثبت‌شده"
                    />

                    <StatCard
                        title="تیکت‌های باز"
                        value={stats.open.toLocaleString("fa-IR")}
                        icon={MessageSquareText}
                        tone="orange"
                        note="نیازمند پاسخ پشتیبانی"
                    />

                    <StatCard
                        title="پاسخ داده‌شده"
                        value={stats.answered.toLocaleString("fa-IR")}
                        icon={Headset}
                        tone="green"
                        note="دارای پاسخ پشتیبانی"
                    />

                    <StatCard
                        title="تیکت‌های بسته"
                        value={stats.closed.toLocaleString("fa-IR")}
                        icon={MessageSquare}
                        tone="blue"
                        note="درخواست‌های خاتمه‌یافته"
                    />
                </div>
            )}

            <SearchFilter
                search={search}
                setSearch={setSearch}
                placeholder="جست‌وجو بر اساس شناسه، مشتری، شماره تماس یا متن پیام..."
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
                        rows={tickets}
                        empty="تیکتی با این مشخصات پیدا نشد."
                        onRowClick={(ticket) =>
                            router.push(`/admin-panel/tickets/${ticket.id}`)
                        }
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
                                "نمایش تیکت‌های بیشتر"
                            )}
                        </Button>
                    )}

                    <p className="text-xs text-text-soft">
                        نمایش{" "}
                        {tickets.length.toLocaleString("fa-IR")}
                        {" از "}
                        {total.toLocaleString("fa-IR")}
                        {" تیکت"}
                    </p>

                    {!hasNextPage && (
                        <span className="text-xs text-text-soft">
                            همه تیکت‌ها نمایش داده شدند.
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}