"use client";

import { memo, useState } from "react";
import {
    keepPreviousData,
    useInfiniteQuery,
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";
import {
    CalendarDays,
    Eye,
    LoaderCircle,
    Mail,
    MessageSquareText,
    Phone,
    X,
} from "lucide-react";
import { toast } from "sonner";

import {
    Button,
    DataTable,
    Modal,
    SearchFilter as BaseSearchFilter,
    StatCard,
    Status,
} from "@/components/templates/admin-panel/components";

import RequestState from "@/components/templates/admin-panel/RequestState";
import useDebounce from "@/hooks/useDebounce";

import {
    contactMessageStatus,
} from "@/lib/constants";

const SearchFilter = memo(BaseSearchFilter);

const filterOptions = [
    { value: "all", label: "همه پیام‌ها" },
    { value: "unread", label: "خوانده‌نشده" },
    { value: "read", label: "خوانده‌شده" },
];

async function getMessages({ pageParam, search, status }) {
    const params = new URLSearchParams({
        page: String(pageParam),
        limit: "10",
        search,
        status,
    });

    const response = await fetch(`/api/admin/messages?${params}`);
    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.error?.message || "دریافت پیام‌ها ناموفق بود."
        );
    }

    return result.data;
}

async function updateMessageStatus({ id, status }) {
    const response = await fetch(`/api/admin/messages/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.error?.message || "تغییر وضعیت پیام ناموفق بود."
        );
    }

    return result.data.message;
}

function MessageInfo({ label, children }) {
    return (
        <div className="flex min-w-0 flex-col gap-1.5">
            <span className="text-xs text-text-soft">
                {label}
            </span>

            <div className="break-words text-sm text-text">
                {children}
            </div>
        </div>
    );
}

export default function MessagesTable() {
    const queryClient = useQueryClient();

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");
    const [selectedMessage, setSelectedMessage] = useState(null);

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
            "messages",
            debouncedSearch,
            status,
        ],

        queryFn: ({ pageParam }) =>
            getMessages({
                pageParam,
                search: debouncedSearch,
                status,
            }),

        initialPageParam: 1,

        getNextPageParam: (lastPage) => {
            const { page, totalPages } = lastPage.pagination;

            return page < totalPages
                ? page + 1
                : undefined;
        },

        placeholderData: keepPreviousData,
    });

    const messages =
        data?.pages.flatMap((page) => page.messages) || [];

    const total = data?.pages[0]?.pagination.total || 0;
    const stats = data?.pages[0]?.stats;

    const statusMutation = useMutation({
        mutationFn: updateMessageStatus,

        onSuccess: async (updatedMessage) => {
            setSelectedMessage((current) =>
                current?.id === updatedMessage.id
                    ? {
                        ...current,
                        status: updatedMessage.status,
                    }
                    : current
            );

            await queryClient.invalidateQueries({
                queryKey: ["admin", "messages"],
            });
        },

        onError: (error) => {
            toast.error(error.message);
        },
    });

    const handleOpenMessage = (message) => {
        setSelectedMessage(message);

        if (message.status === "unread") {
            statusMutation.mutate({
                id: message.id,
                status: "read",
            });
        }
    };

    const columns = [
        {
            key: "name",
            label: "فرستنده",
            render: (row) => (
                <div className="min-w-28">
                    <p className="text-sm text-text">
                        {row.name}
                    </p>

                    <p
                        dir="ltr"
                        className="mt-1 text-right text-xs text-text-soft"
                    >
                        {row.phone}
                    </p>
                </div>
            ),
        },
        {
            key: "subjectLabel",
            label: "موضوع",
            render: (row) => (
                <span className="whitespace-nowrap text-sm">
                    {row.subjectLabel}
                </span>
            ),
        },
        {
            key: "message",
            label: "متن پیام",
            render: (row) => {
                const preview =
                    row.message.length > 65
                        ? `${row.message.slice(0, 65)}...`
                        : row.message;

                return (
                    <p className="line-clamp-2 min-w-40 max-w-72 text-sm leading-6 text-text-soft">
                        {preview}
                    </p>
                );
            },
        },
        {
            key: "date",
            label: "تاریخ دریافت",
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
                    map={contactMessageStatus}
                />
            ),
        },
        {
            key: "actions",
            label: "جزئیات",
            render: (row) => (
                <Button
                    variant="secondary"
                    className="whitespace-nowrap px-3 py-2"
                    onClick={() => handleOpenMessage(row)}
                >
                    <Eye size={15} />
                    مشاهده
                </Button>
            ),
        },
    ];

    return (
        <>
            <div className="space-y-5">
                {stats && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        <StatCard
                            title="کل پیام‌ها"
                            value={stats.total.toLocaleString("fa-IR")}
                            icon={MessageSquareText}
                            tone="gold"
                            note="تمام پیام‌های دریافتی"
                        />

                        <StatCard
                            title="خوانده‌نشده"
                            value={stats.unread.toLocaleString("fa-IR")}
                            icon={Mail}
                            tone="orange"
                            note="پیام‌های نیازمند بررسی"
                        />

                        <StatCard
                            title="خوانده‌شده"
                            value={stats.read.toLocaleString("fa-IR")}
                            icon={Mail}
                            tone="green"
                            note="پیام‌های بررسی‌شده"
                        />
                    </div>
                )}

                <SearchFilter
                    search={search}
                    setSearch={setSearch}
                    placeholder="جست‌وجو بر اساس نام، شماره تماس یا متن پیام..."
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
                            rows={messages}
                            empty="پیامی با این مشخصات پیدا نشد."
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
                                    "نمایش پیام‌های بیشتر"
                                )}
                            </Button>
                        )}

                        <p className="text-xs text-text-soft">
                            نمایش{" "}
                            {messages.length.toLocaleString("fa-IR")}
                            {" از "}
                            {total.toLocaleString("fa-IR")}
                            {" پیام"}
                        </p>

                        {!hasNextPage && (
                            <span className="text-xs text-text-soft">
                                همه پیام‌ها نمایش داده شدند.
                            </span>
                        )}
                    </div>
                )}
            </div>

            {selectedMessage && (
                <Modal
                    title="جزئیات پیام تماس"
                    onClose={() => setSelectedMessage(null)}
                >
                    <div className="space-y-5">
                        <div className="grid grid-cols-2 gap-4 rounded-xl border border-border bg-bg-soft p-4">
                            <MessageInfo label="نام فرستنده">
                                {selectedMessage.name}
                            </MessageInfo>

                            <MessageInfo label="شماره تماس">
                                <a
                                    dir="ltr"
                                    href={`tel:${selectedMessage.phone}`}
                                    className="inline-flex items-center gap-2 hover:text-gold"
                                >
                                    <Phone size={14} />
                                    {selectedMessage.phone}
                                </a>
                            </MessageInfo>

                            <MessageInfo label="موضوع پیام">
                                {selectedMessage.subjectLabel}
                            </MessageInfo>

                            <MessageInfo label="تاریخ دریافت">
                                <span className="inline-flex items-center gap-2">
                                    <CalendarDays size={14} />
                                    {selectedMessage.date}
                                </span>
                            </MessageInfo>

                            <MessageInfo label="وضعیت">
                                <Status
                                    value={selectedMessage.status}
                                    map={contactMessageStatus}
                                />
                            </MessageInfo>
                        </div>

                        <div className="space-y-2">
                            <span className="text-sm text-text">
                                متن کامل پیام
                            </span>

                            <div className="max-h-80 overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-border bg-bg-soft p-4 text-sm leading-8 text-text">
                                {selectedMessage.message}
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <Button
                                variant="secondary"
                                onClick={() => setSelectedMessage(null)}
                            >
                                <X size={16} />
                                بستن
                            </Button>
                        </div>
                    </div>
                </Modal>
            )}
        </>
    );
}