
"use client";

import { memo, useState } from "react";
import {
    keepPreviousData,
    useInfiniteQuery,
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";
import {
    Check,
    Eye,
    LoaderCircle,
    MessageSquareText,
    Star,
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

import { reviewStatus } from "@/lib/constants";

const SearchFilter = memo(BaseSearchFilter);

const filterOptions = [
    { value: "all", label: "همه وضعیت‌ها" },
    { value: "pending", label: "در انتظار بررسی" },
    { value: "approved", label: "تأییدشده" },
    { value: "rejected", label: "ردشده" },
];

async function getReviews({ pageParam, search, status }) {
    const params = new URLSearchParams({
        page: String(pageParam),
        limit: "10",
        search,
        status,
    });

    const response = await fetch(`/api/admin/reviews?${params}`);
    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.error?.message || "دریافت نظرات ناموفق بود."
        );
    }

    return result.data;
}

async function updateReviewStatus({ id, status }) {
    const response = await fetch(`/api/admin/reviews/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.error?.message || "تغییر وضعیت نظر ناموفق بود."
        );
    }

    return result.data.review;
}

function Rating({ value, size = 15 }) {
    return (
        <div className="inline-flex items-center gap-1.5 whitespace-nowrap text-yellow">
            <Star size={size} fill="currentColor" />

            <span className="text-sm text-text">
                {Number(value || 0).toLocaleString("fa-IR")}
                {" از ۵"}
            </span>
        </div>
    );
}

function ReviewInfo({ label, children }) {
    return (
        <div className="flex flex-col gap-1.5">
            <span className="text-xs text-text-soft">{label}</span>
            <div className="text-sm text-text">{children}</div>
        </div>
    );
}

export default function ReviewsTable() {
    const queryClient = useQueryClient();

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");
    const [selectedReview, setSelectedReview] = useState(null);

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
            "reviews",
            debouncedSearch,
            status,
        ],

        queryFn: ({ pageParam }) =>
            getReviews({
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

    const statusMutation = useMutation({
        mutationFn: updateReviewStatus,

        onSuccess: async (review) => {
            toast.success(
                review.status === "approved"
                    ? "نظر با موفقیت تأیید شد."
                    : review.status === "rejected"
                      ? "نظر رد شد."
                      : "وضعیت نظر تغییر کرد."
            );

            setSelectedReview(null);

            await queryClient.invalidateQueries({
                queryKey: ["admin", "reviews"],
            });
        },

        onError: (error) => {
            toast.error(error.message);
        },
    });

    const reviews =
        data?.pages.flatMap((page) => page.reviews) || [];

    const total = data?.pages[0]?.pagination.total || 0;
    const stats = data?.pages[0]?.stats;

    const handleStatusChange = (newStatus) => {
        if (!selectedReview || statusMutation.isPending) return;

        if (selectedReview.status === newStatus) return;

        statusMutation.mutate({
            id: selectedReview.id,
            status: newStatus,
        });
    };

    const columns = [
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
            key: "product",
            label: "محصول",
            render: (row) => (
                <span className="block min-w-28 max-w-40 text-sm">
                    {row.product}
                </span>
            ),
        },
        {
            key: "rating",
            label: "امتیاز",
            render: (row) => <Rating value={row.rating} />,
        },
        {
            key: "comment",
            label: "متن نظر",
            render: (row) => {
                const comment = row.comment || "";

                const preview =
                    comment.length > 75
                        ? `${comment.slice(0, 75)}...`
                        : comment;

                return (
                    <div className="min-w-40 max-w-64">
                        <p className="line-clamp-2 text-sm leading-6 text-text-soft">
                            {preview || "بدون متن"}
                        </p>
                    </div>
                );
            },
        },
        {
            key: "date",
            label: "تاریخ ثبت",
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
                    map={reviewStatus}
                />
            ),
        },
        {
            key: "actions",
            label: "عملیات",
            render: (row) => (
                <Button
                    variant="secondary"
                    className="whitespace-nowrap px-3 py-2"
                    onClick={() => setSelectedReview(row)}
                >
                    <Eye size={15} />
                    بررسی
                </Button>
            ),
        },
    ];

    return (
        <>
            <div className="space-y-5">
                {stats && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard
                            title="کل نظرات"
                            value={stats.total.toLocaleString("fa-IR")}
                            icon={MessageSquareText}
                            tone="gold"
                            note="تمام نظرات ثبت‌شده"
                        />

                        <StatCard
                            title="در انتظار بررسی"
                            value={stats.pending.toLocaleString("fa-IR")}
                            icon={MessageSquareText}
                            tone="orange"
                            note="نیازمند تصمیم مدیر"
                        />

                        <StatCard
                            title="تأییدشده"
                            value={stats.approved.toLocaleString("fa-IR")}
                            icon={MessageSquareText}
                            tone="green"
                            note="نظرات منتشرشده"
                        />

                        <StatCard
                            title="ردشده"
                            value={stats.rejected.toLocaleString("fa-IR")}
                            icon={MessageSquareText}
                            tone="red"
                            note="نظرات منتشرنشده"
                        />
                    </div>
                )}

                <SearchFilter
                    search={search}
                    setSearch={setSearch}
                    placeholder="جست‌وجو بر اساس مشتری، محصول یا متن نظر..."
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
                            rows={reviews}
                            empty="نظری با این مشخصات پیدا نشد."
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
                                    "نمایش نظرات بیشتر"
                                )}
                            </Button>
                        )}

                        <p className="text-xs text-text-soft">
                            نمایش{" "}
                            {reviews.length.toLocaleString("fa-IR")}
                            {" از "}
                            {total.toLocaleString("fa-IR")}
                            {" نظر"}
                        </p>

                        {!hasNextPage && (
                            <span className="text-xs text-text-soft">
                                همه نظرات نمایش داده شدند.
                            </span>
                        )}
                    </div>
                )}
            </div>

            {selectedReview && (
                <Modal
                    title="جزئیات نظر مشتری"
                    onClose={() => {
                        if (!statusMutation.isPending) {
                            setSelectedReview(null);
                        }
                    }}
                >
                    <div className="space-y-5">
                        <div className="grid grid-cols-2 gap-4 rounded-xl border border-border bg-bg-soft p-4">
                            <ReviewInfo label="نام مشتری">
                                {selectedReview.customer}
                            </ReviewInfo>

                            <ReviewInfo label="شماره تماس">
                                {selectedReview.phone || "—"}
                            </ReviewInfo>

                            <ReviewInfo label="محصول">
                                {selectedReview.product}
                            </ReviewInfo>

                            <ReviewInfo label="تاریخ ثبت">
                                {selectedReview.date}
                            </ReviewInfo>

                            <ReviewInfo label="امتیاز مشتری">
                                <Rating value={selectedReview.rating} />
                            </ReviewInfo>

                            <ReviewInfo label="وضعیت فعلی">
                                <Status
                                    value={selectedReview.status}
                                    map={reviewStatus}
                                />
                            </ReviewInfo>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-text">
                                    متن کامل نظر
                                </span>

                                <span className="text-xs text-text-soft">
                                    {selectedReview.comment.length.toLocaleString("fa-IR")}
                                    {" کاراکتر"}
                                </span>
                            </div>

                            <div className="max-h-64 overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-border bg-bg-soft p-4 text-sm leading-8 text-text">
                                {selectedReview.comment || "بدون متن"}
                            </div>
                        </div>

                        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                            <Button
                                variant="secondary"
                                disabled={statusMutation.isPending}
                                onClick={() => setSelectedReview(null)}
                            >
                                <X size={16} />
                                بستن
                            </Button>

                            <Button
                                variant="danger"
                                disabled={
                                    statusMutation.isPending ||
                                    selectedReview.status === "rejected"
                                }
                                onClick={() => handleStatusChange("rejected")}
                            >
                                {statusMutation.isPending &&
                                statusMutation.variables?.status === "rejected" ? (
                                    <LoaderCircle
                                        size={16}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <X size={16} />
                                )}
                                رد نظر
                            </Button>

                            <Button
                                disabled={
                                    statusMutation.isPending ||
                                    selectedReview.status === "approved"
                                }
                                onClick={() => handleStatusChange("approved")}
                            >
                                {statusMutation.isPending &&
                                statusMutation.variables?.status === "approved" ? (
                                    <LoaderCircle
                                        size={16}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Check size={16} />
                                )}
                                تأیید نظر
                            </Button>
                        </div>
                    </div>
                </Modal>
            )}
        </>
    );
}
