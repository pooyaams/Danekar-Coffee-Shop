
"use client";

import { memo, useState } from "react";
import {
    keepPreviousData,
    useInfiniteQuery,
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";
import {
    AlertTriangle,
    LoaderCircle,
    TicketPercent,
    Trash2,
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

import { couponStatus } from "@/lib/constants";
import { toToman } from "@/lib/utils";
import { formatPersianDate } from "@/lib/admin/dashboard";

const SearchFilter = memo(BaseSearchFilter);

const filterOptions = [
    { value: "all", label: "همه وضعیت‌ها" },
    { value: "active", label: "فعال" },
    { value: "inactive", label: "غیرفعال" },
    { value: "expired", label: "منقضی‌شده" },
];

async function getCoupons({ pageParam, search, status }) {
    const params = new URLSearchParams({
        page: String(pageParam),
        limit: "10",
        search,
        status,
    });

    const response = await fetch(`/api/admin/coupons?${params}`);
    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.error?.message || "دریافت کوپن‌ها ناموفق بود."
        );
    }

    return result.data;
}

async function updateCouponStatus({ id, isActive }) {
    const response = await fetch(`/api/admin/coupons/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ isActive }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.error?.message || "تغییر وضعیت کوپن ناموفق بود."
        );
    }

    return result.data.coupon;
}

async function deleteCoupon(id) {
    const response = await fetch(`/api/admin/coupons/${id}`, {
        method: "DELETE",
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.error?.message || "حذف کوپن ناموفق بود."
        );
    }

    return result;
}

function formatPercentage(value) {
    return `${Number(value || 0).toLocaleString("fa-IR")}٪`;
}

export default function CouponsTable() {
    const queryClient = useQueryClient();

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");
    const [selectedCoupon, setSelectedCoupon] = useState(null);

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
            "coupons",
            debouncedSearch,
            status,
        ],
        queryFn: ({ pageParam }) =>
            getCoupons({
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
        mutationFn: updateCouponStatus,

        onSuccess: async (coupon) => {
            toast.success(
                coupon.isActive
                    ? "کوپن فعال شد."
                    : "کوپن غیرفعال شد."
            );

            await queryClient.invalidateQueries({
                queryKey: ["admin", "coupons"],
            });
        },

        onError: (error) => {
            toast.error(error.message);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: deleteCoupon,

        onSuccess: async () => {
            toast.success("کوپن با موفقیت حذف شد.");
            setSelectedCoupon(null);

            await queryClient.invalidateQueries({
                queryKey: ["admin", "coupons"],
            });
        },

        onError: (error) => {
            toast.error(error.message);
        },
    });

    const coupons =
        data?.pages.flatMap((page) => page.coupons) || [];

    const total = data?.pages[0]?.pagination.total || 0;
    const stats = data?.pages[0]?.stats;

    const handleDelete = () => {
        if (!selectedCoupon || deleteMutation.isPending) return;

        deleteMutation.mutate(selectedCoupon.id);
    };

    const columns = [
        {
            key: "code",
            label: "کد تخفیف",
            render: (row) => (
                <span
                    dir="ltr"
                    className="inline-flex whitespace-nowrap rounded-lg bg-bg-soft px-3 py-1.5 text-sm tracking-wider text-text"
                >
                    {row.code}
                </span>
            ),
        },
        {
            key: "discountPercentage",
            label: "درصد تخفیف",
            render: (row) => (
                <span className="whitespace-nowrap">
                    {formatPercentage(row.discountPercentage)}
                </span>
            ),
        },
        {
            key: "usage",
            label: "میزان استفاده",
            render: (row) => {
                const usedCount = Number(row.usedCount ?? 0);
                const reservedCount = Number(row.reservedCount ?? 0);
                const usageLimit = Number(row.usageLimit ?? 0);

                const used = usedCount + reservedCount;

                const percentage = usageLimit
                    ? Math.min(
                          100,
                          Math.round((used / usageLimit) * 100)
                      )
                    : 0;

                return (
                    <div className="min-w-36 space-y-2">
                        <div className="flex items-center justify-between gap-3 text-xs">
                            <span className="whitespace-nowrap text-text-soft">
                                {used.toLocaleString("fa-IR")} از{" "}
                                {usageLimit.toLocaleString("fa-IR")}
                            </span>

                            <span className="text-text">
                                {percentage.toLocaleString("fa-IR")}٪
                            </span>
                        </div>

                        <div className="h-1.5 overflow-hidden rounded-full bg-bg-soft">
                            <div
                                className="h-full rounded-full bg-gold transition-all"
                                style={{ width: `${percentage}%` }}
                            />
                        </div>

                        {reservedCount > 0 && (
                            <p className="text-[11px] text-text-soft">
                                {reservedCount.toLocaleString("fa-IR")} رزروشده
                            </p>
                        )}
                    </div>
                );
            },
        },
        {
            key: "minimumPurchase",
            label: "حداقل خرید",
            render: (row) => (
                <span className="whitespace-nowrap">
                    {toToman(row.minimumPurchase)}
                </span>
            ),
        },
        {
            key: "maximumDiscount",
            label: "سقف تخفیف",
            render: (row) => (
                <span className="whitespace-nowrap">
                    {row.maximumDiscount != null
                        ? toToman(row.maximumDiscount)
                        : "بدون سقف"}
                </span>
            ),
        },
        {
            key: "expiresAt",
            label: "تاریخ انقضا",
            render: (row) => (
                <span className="whitespace-nowrap">
                    {formatPersianDate(row.expiresAt)}
                </span>
            ),
        },
        {
            key: "status",
            label: "وضعیت",
            render: (row) => (
                <Status
                    value={row.status}
                    map={couponStatus}
                />
            ),
        },
        {
            key: "actions",
            label: "عملیات",
            render: (row) => {
                const isUpdating =
                    statusMutation.isPending &&
                    statusMutation.variables?.id === row.id;

                const isDeleting =
                    deleteMutation.isPending &&
                    deleteMutation.variables === row.id;

                const usedCount = Number(row.usedCount ?? 0);
                const reservedCount = Number(row.reservedCount ?? 0);

                const cannotActivate =
                    !row.isActive &&
                    (
                        new Date(row.expiresAt) <= new Date() ||
                        usedCount + reservedCount >= row.usageLimit
                    );

                return (
                    <div className="flex items-center gap-2">
                        <Button
                            variant={row.isActive ? "danger" : "secondary"}
                            className="whitespace-nowrap px-3 py-2"
                            disabled={
                                isUpdating ||
                                isDeleting ||
                                cannotActivate
                            }
                            title={
                                cannotActivate
                                    ? "این کوپن منقضی شده یا ظرفیت آن تکمیل است."
                                    : undefined
                            }
                            onClick={() =>
                                statusMutation.mutate({
                                    id: row.id,
                                    isActive: !row.isActive,
                                })
                            }
                        >
                            {isUpdating ? (
                                <LoaderCircle
                                    size={15}
                                    className="animate-spin"
                                />
                            ) : row.isActive ? (
                                "غیرفعال‌کردن"
                            ) : (
                                "فعال‌کردن"
                            )}
                        </Button>

                        <Button
                            variant="danger"
                            className="px-3 py-2"
                            disabled={isUpdating || isDeleting}
                            title="حذف کوپن"
                            onClick={() => setSelectedCoupon(row)}
                        >
                            {isDeleting ? (
                                <LoaderCircle
                                    size={15}
                                    className="animate-spin"
                                />
                            ) : (
                                <Trash2 size={15} />
                            )}
                        </Button>
                    </div>
                );
            },
        },
    ];

    return (
        <>
            <div className="space-y-5">
                {stats && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                        <StatCard
                            title="کل کوپن‌ها"
                            value={stats.total.toLocaleString("fa-IR")}
                            icon={TicketPercent}
                            tone="gold"
                            note="تمام کوپن‌های ثبت‌شده"
                        />

                        <StatCard
                            title="فعال در پنل"
                            value={stats.active.toLocaleString("fa-IR")}
                            icon={TicketPercent}
                            tone="green"
                            note="فعال و دارای اعتبار زمانی"
                        />

                        <StatCard
                            title="غیرفعال"
                            value={stats.inactive.toLocaleString("fa-IR")}
                            icon={TicketPercent}
                            tone="blue"
                            note="غیرفعال‌شده توسط مدیر"
                        />

                        <StatCard
                            title="منقضی‌شده"
                            value={stats.expired.toLocaleString("fa-IR")}
                            icon={TicketPercent}
                            tone="red"
                            note="گذشته از تاریخ انقضا"
                        />

                        <StatCard
                            title="ظرفیت تکمیل"
                            value={stats.exhausted.toLocaleString("fa-IR")}
                            icon={TicketPercent}
                            tone="orange"
                            note="ظرفیت مصرف و رزرو تکمیل شده"
                        />
                    </div>
                )}

                <SearchFilter
                    search={search}
                    setSearch={setSearch}
                    placeholder="جست‌وجو بر اساس کد تخفیف..."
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
                            rows={coupons}
                            empty="کوپنی با این مشخصات پیدا نشد."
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
                                    "نمایش کوپن‌های بیشتر"
                                )}
                            </Button>
                        )}

                        <p className="text-xs text-text-soft">
                            نمایش{" "}
                            {coupons.length.toLocaleString("fa-IR")} از{" "}
                            {total.toLocaleString("fa-IR")} کوپن
                        </p>

                        {!hasNextPage && (
                            <span className="text-xs text-text-soft">
                                همه کوپن‌ها نمایش داده شدند.
                            </span>
                        )}
                    </div>
                )}
            </div>

            {selectedCoupon && (
                <Modal
                    title="تأیید حذف کوپن"
                    onClose={() => {
                        if (!deleteMutation.isPending) {
                            setSelectedCoupon(null);
                        }
                    }}
                >
                    <div className="space-y-5">
                        <div className="flex flex-col items-center text-center">
                            <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-rust/10 text-rust">
                                <Trash2 size={28} />
                            </div>

                            <h3 className="text-lg text-text">
                                از حذف این کوپن مطمئنی؟
                            </h3>

                            <p className="mt-2 text-sm leading-7 text-text-soft">
                                کد تخفیف زیر برای همیشه حذف خواهد شد و این
                                عملیات قابل بازگشت نیست.
                            </p>
                        </div>

                        <div className="rounded-xl border border-border bg-bg-soft p-4">
                            <div className="flex items-center justify-between gap-3">
                                <span className="text-sm text-text-soft">
                                    کد تخفیف
                                </span>

                                <span
                                    dir="ltr"
                                    className="rounded-lg bg-surface px-3 py-1.5 text-sm tracking-wider text-text"
                                >
                                    {selectedCoupon.code}
                                </span>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-3">
                                <span className="text-sm text-text-soft">
                                    درصد تخفیف
                                </span>

                                <span className="text-sm text-text">
                                    {formatPercentage(
                                        selectedCoupon.discountPercentage
                                    )}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-start gap-3 rounded-xl border border-rust/20 bg-rust/5 p-3">
                            <AlertTriangle
                                size={19}
                                className="mt-0.5 shrink-0 text-rust"
                            />

                            <p className="text-xs leading-6 text-text-soft">
                                اگر این کوپن سابقه مصرف، سفارش یا رزرو داشته
                                باشد، سرور اجازه حذف آن را نخواهد داد.
                            </p>
                        </div>

                        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                            <Button
                                variant="secondary"
                                disabled={deleteMutation.isPending}
                                onClick={() => setSelectedCoupon(null)}
                            >
                                <X size={16} />
                                انصراف
                            </Button>

                            <Button
                                variant="danger"
                                disabled={deleteMutation.isPending}
                                onClick={handleDelete}
                            >
                                {deleteMutation.isPending ? (
                                    <>
                                        <LoaderCircle
                                            size={16}
                                            className="animate-spin"
                                        />
                                        در حال حذف...
                                    </>
                                ) : (
                                    <>
                                        <Trash2 size={16} />
                                        حذف کوپن
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </Modal>
            )}
        </>
    );
}
