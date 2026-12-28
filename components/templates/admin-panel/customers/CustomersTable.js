"use client";

import { memo, useState } from "react";
import {
    keepPreviousData,
    useInfiniteQuery,
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";
import {
    LoaderCircle,
    ShieldCheck,
    ShieldOff,
    Users,
    UserRound,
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

import { userRole } from "@/lib/constants";
import { number } from "@/lib/admin/utils";
import { toToman } from "@/lib/utils";

const SearchFilter = memo(BaseSearchFilter);

const filterOptions = [
    { value: "all", label: "همه کاربران" },
    { value: "user", label: "مشتریان" },
    { value: "admin", label: "مدیران" },
];

async function getCustomers({ pageParam, search, role }) {
    const params = new URLSearchParams({
        page: String(pageParam),
        limit: "10",
        search,
        role,
    });

    const response = await fetch(
        `/api/admin/customers?${params}`
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.error?.message || "دریافت مشتریان ناموفق بود."
        );
    }

    return result.data;
}

async function updateUserRole({ id, role }) {
    const response = await fetch(`/api/admin/customers/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ role }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.error?.message || "تغییر دسترسی کاربر ناموفق بود."
        );
    }

    return result.data.user;
}

function CustomerIdentity({ customer }) {
    return (
        <div className="flex min-w-36 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gold/10 text-sm text-gold">
                {customer.name?.trim()?.charAt(0) || (
                    <UserRound size={18} />
                )}
            </div>

            <div className="min-w-0">
                <p className="truncate text-sm text-text">
                    {customer.name}
                </p>

                {customer.phone && (
                    <p
                        dir="ltr"
                        className="mt-1 text-right text-xs text-text-soft"
                    >
                        {customer.phone}
                    </p>
                )}
            </div>
        </div>
    );
}

export default function CustomersTable() {
    const queryClient = useQueryClient();

    const [search, setSearch] = useState("");
    const [role, setRole] = useState("all");
    const [selectedUser, setSelectedUser] = useState(null);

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
            "customers",
            debouncedSearch,
            role,
        ],

        queryFn: ({ pageParam }) =>
            getCustomers({
                pageParam,
                search: debouncedSearch,
                role,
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

    const customers =
        data?.pages.flatMap((page) => page.customers) || [];

    const total = data?.pages[0]?.pagination.total || 0;
    const stats = data?.pages[0]?.stats;

    const roleMutation = useMutation({
        mutationFn: updateUserRole,

        onSuccess: async (updatedUser) => {
            toast.success(
                updatedUser.role === "admin"
                    ? "دسترسی مدیریت فعال شد."
                    : "دسترسی مدیریت لغو شد."
            );

            setSelectedUser(null);

            await queryClient.invalidateQueries({
                queryKey: ["admin", "customers"],
            });
        },

        onError: (error) => {
            toast.error(error.message);
        },
    });

    const columns = [
        {
            key: "name",
            label: "مشتری",
            render: (row) => (
                <CustomerIdentity customer={row} />
            ),
        },
        {
            key: "email",
            label: "ایمیل",
            render: (row) => (
                <span className="block min-w-36 text-sm text-text-soft">
                    {row.email || "—"}
                </span>
            ),
        },
        {
            key: "orders",
            label: "سفارش‌های پرداخت‌شده",
            render: (row) => (
                <span className="whitespace-nowrap text-sm">
                    {number(row.orders)}
                </span>
            ),
        },
        {
            key: "spent",
            label: "مجموع خرید",
            render: (row) => (
                <span className="whitespace-nowrap text-sm text-text">
                    {toToman(row.spent)}
                </span>
            ),
        },
        {
            key: "joined",
            label: "تاریخ عضویت",
            render: (row) => (
                <span className="whitespace-nowrap text-xs text-text-soft">
                    {row.joined}
                </span>
            ),
        },
        {
            key: "role",
            label: "نقش",
            render: (row) => (
                <Status
                    value={row.role}
                    map={userRole}
                />
            ),
        },
        {
            key: "actions",
            label: "مدیریت دسترسی",
            render: (row) => (
                <Button
                    variant={
                        row.role === "admin"
                            ? "danger"
                            : "secondary"
                    }
                    className="whitespace-nowrap px-3 py-2"
                    onClick={() => setSelectedUser(row)}
                >
                    {row.role === "admin" ? (
                        <>
                            <ShieldOff size={15} />
                            لغو مدیریت
                        </>
                    ) : (
                        <>
                            <ShieldCheck size={15} />
                            مدیر کردن
                        </>
                    )}
                </Button>
            ),
        },
    ];

    const handleRoleChange = () => {
        if (!selectedUser || roleMutation.isPending) return;

        roleMutation.mutate({
            id: selectedUser.id,
            role:
                selectedUser.role === "admin"
                    ? "user"
                    : "admin",
        });
    };

    return (
        <>
            <div className="space-y-5">
                {stats && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        <StatCard
                            title="کل حساب‌ها"
                            value={number(stats.total)}
                            icon={Users}
                            tone="gold"
                            note="تمام کاربران ثبت‌نام‌شده"
                        />

                        <StatCard
                            title="مشتریان"
                            value={number(stats.customers)}
                            icon={UserRound}
                            tone="blue"
                            note="حساب‌های عادی فروشگاه"
                        />

                        <StatCard
                            title="مدیران"
                            value={number(stats.admins)}
                            icon={ShieldCheck}
                            tone="green"
                            note="دارای دسترسی پنل مدیریت"
                        />
                    </div>
                )}

                <SearchFilter
                    search={search}
                    setSearch={setSearch}
                    placeholder="جست‌وجو بر اساس نام، شماره تماس یا ایمیل..."
                    filters={role}
                    setFilter={setRole}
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
                            rows={customers}
                            empty="کاربری با این مشخصات پیدا نشد."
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
                                    "نمایش کاربران بیشتر"
                                )}
                            </Button>
                        )}

                        <p className="text-xs text-text-soft">
                            نمایش{" "}
                            {number(customers.length)}
                            {" از "}
                            {number(total)}
                            {" کاربر"}
                        </p>

                        {!hasNextPage && (
                            <span className="text-xs text-text-soft">
                                همه کاربران نمایش داده شدند.
                            </span>
                        )}
                    </div>
                )}
            </div>

            {selectedUser && (
                <Modal
                    title={
                        selectedUser.role === "admin"
                            ? "لغو دسترسی مدیریت"
                            : "اعطای دسترسی مدیریت"
                    }
                    onClose={() => {
                        if (!roleMutation.isPending) {
                            setSelectedUser(null);
                        }
                    }}
                >
                    <div className="space-y-5">
                        <div className="rounded-xl border border-border bg-bg-soft p-4">
                            <CustomerIdentity customer={selectedUser} />

                            <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4">
                                <span className="text-sm text-text-soft">
                                    نقش فعلی
                                </span>

                                <Status
                                    value={selectedUser.role}
                                    map={userRole}
                                />
                            </div>
                        </div>

                        {selectedUser.role === "admin" ? (
                            <p className="text-sm leading-7 text-text-soft">
                                با این عملیات، دسترسی این کاربر به پنل مدیریت لغو می‌شود
                                و حساب او به حساب مشتری عادی تبدیل خواهد شد.
                            </p>
                        ) : (
                            <p className="text-sm leading-7 text-text-soft">
                                با این عملیات، این کاربر به پنل مدیریت فروشگاه دسترسی
                                پیدا می‌کند و می‌تواند بخش‌های مدیریتی را مشاهده و
                                مدیریت کند.
                            </p>
                        )}

                        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                            <Button
                                variant="secondary"
                                disabled={roleMutation.isPending}
                                onClick={() => setSelectedUser(null)}
                            >
                                <X size={16} />
                                انصراف
                            </Button>

                            <Button
                                variant={
                                    selectedUser.role === "admin"
                                        ? "danger"
                                        : "primary"
                                }
                                disabled={roleMutation.isPending}
                                onClick={handleRoleChange}
                            >
                                {roleMutation.isPending ? (
                                    <>
                                        <LoaderCircle
                                            size={16}
                                            className="animate-spin"
                                        />
                                        در حال ثبت...
                                    </>
                                ) : selectedUser.role === "admin" ? (
                                    <>
                                        <ShieldOff size={16} />
                                        لغو دسترسی مدیریت
                                    </>
                                ) : (
                                    <>
                                        <ShieldCheck size={16} />
                                        تأیید و اعطای مدیریت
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