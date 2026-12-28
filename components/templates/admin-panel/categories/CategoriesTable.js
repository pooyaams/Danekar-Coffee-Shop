
"use client";

import { useState } from "react";
import {
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";
import {
    FolderTree,
    LoaderCircle,
    Package,
    Plus,
    Trash2,
    Pencil,
    Power,
} from "lucide-react";
import { toast } from "sonner";

import {
    Button,
    DataTable,
    Modal,
    SearchFilter,
    StatCard,
    Status,
} from "@/components/templates/admin-panel/components";

import RequestState from "@/components/templates/admin-panel/RequestState";
import CategoryFormModal from "./CategoryFormModal";
import useDebounce from "@/hooks/useDebounce";

const filterOptions = [
    { value: "all", label: "همه وضعیت‌ها" },
    { value: "active", label: "فعال" },
    { value: "inactive", label: "غیرفعال" },
];

const categoryStatus = {
    active: { label: "فعال", tone: "success" },
    inactive: { label: "غیرفعال", tone: "gray" },
};

async function getCategories({ search, status }) {
    const params = new URLSearchParams({
        search,
        status,
    });

    const response = await fetch(
        `/api/admin/categories?${params}`
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.error?.message || "دریافت دسته‌بندی‌ها ناموفق بود."
        );
    }

    return result.data;
}

async function updateCategory({ id, data }) {
    const response = await fetch(`/api/admin/categories/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.error?.message || "ویرایش دسته‌بندی ناموفق بود."
        );
    }

    return result.data.category;
}

async function deleteCategory(id) {
    const response = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.error?.message || "حذف دسته‌بندی ناموفق بود."
        );
    }

    return result;
}

export default function CategoriesTable() {
    const queryClient = useQueryClient();

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");
    const [editingCategory, setEditingCategory] = useState(null);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [deletingCategory, setDeletingCategory] = useState(null);

    const debouncedSearch = useDebounce(search.trim(), 500);

    const {
        data,
        isPending,
        isError,
        error,
        refetch,
    } = useQuery({
        queryKey: [
            "admin",
            "categories",
            debouncedSearch,
            status,
        ],
        queryFn: () =>
            getCategories({
                search: debouncedSearch,
                status,
            }),
    });

    const statusMutation = useMutation({
        mutationFn: updateCategory,

        onSuccess: async (category) => {
            toast.success(
                category.isActive
                    ? "دسته‌بندی فعال شد."
                    : "دسته‌بندی غیرفعال شد."
            );

            await queryClient.invalidateQueries({
                queryKey: ["admin", "categories"],
            });
        },

        onError: (error) => {
            toast.error(error.message);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: deleteCategory,

        onSuccess: async () => {
            toast.success("دسته‌بندی حذف شد.");
            setDeletingCategory(null);

            await queryClient.invalidateQueries({
                queryKey: ["admin", "categories"],
            });
        },

        onError: (error) => {
            toast.error(error.message);
        },
    });

    const categories = data?.categories || [];
    const stats = data?.stats;

    function handleStatusChange(category) {
        statusMutation.mutate({
            id: category.id,
            data: {
                isActive: !category.isActive,
            },
        });
    }

    function handleDelete() {
        if (!deletingCategory || deleteMutation.isPending) return;

        deleteMutation.mutate(deletingCategory.id);
    }

    const columns = [
        {
            key: "name",
            label: "نام دسته‌بندی",
            render: (row) => (
                <div className="flex min-w-36 flex-col gap-1">
                    <span className="font-semibold text-text">
                        {row.name}
                    </span>

                    {row.description && (
                        <span className="max-w-52 truncate text-xs text-text-soft">
                            {row.description}
                        </span>
                    )}
                </div>
            ),
        },
        {
            key: "slug",
            label: "شناسه",
            render: (row) => (
                <span
                    dir="ltr"
                    className="inline-flex whitespace-nowrap rounded-lg bg-bg-soft px-3 py-1.5 text-xs text-text"
                >
                    {row.slug}
                </span>
            ),
        },
        {
            key: "productType",
            label: "نوع محصول",
            render: (row) => (
                <span>
                    {row.productType === "coffee"
                        ? "قهوه"
                        : "تجهیزات"}
                </span>
            ),
        },
        {
            key: "count",
            label: "تعداد محصولات",
            render: (row) => (
                <span className="tabular-nums">
                    {Number(row.count || 0).toLocaleString("fa-IR")}
                </span>
            ),
        },
        {
            key: "sortOrder",
            label: "ترتیب نمایش",
            render: (row) => (
                <span className="tabular-nums">
                    {Number(row.sortOrder || 0).toLocaleString("fa-IR")}
                </span>
            ),
        },
        {
            key: "status",
            label: "وضعیت",
            render: (row) => (
                <Status
                    value={row.status}
                    map={categoryStatus}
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

                return (
                    <div className="flex items-center gap-2">
                        <Button
                            variant="secondary"
                            className="px-3 py-2"
                            title="ویرایش دسته‌بندی"
                            disabled={isUpdating || isDeleting}
                            onClick={() => setEditingCategory(row)}
                        >
                            <Pencil size={15} />
                        </Button>

                        <Button
                            variant={row.isActive ? "danger" : "secondary"}
                            className="whitespace-nowrap px-3 py-2"
                            disabled={isUpdating || isDeleting}
                            onClick={() => handleStatusChange(row)}
                        >
                            {isUpdating ? (
                                <LoaderCircle
                                    size={15}
                                    className="animate-spin"
                                />
                            ) : (
                                <>
                                    <Power size={14} />
                                    {row.isActive
                                        ? "غیرفعال‌کردن"
                                        : "فعال‌کردن"}
                                </>
                            )}
                        </Button>

                        <Button
                            variant="danger"
                            className="px-3 py-2"
                            title="حذف دسته‌بندی"
                            disabled={isUpdating || isDeleting}
                            onClick={() => setDeletingCategory(row)}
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
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        <StatCard
                            title="کل دسته‌بندی‌ها"
                            value={stats.total.toLocaleString("fa-IR")}
                            icon={FolderTree}
                            tone="gold"
                            note="تمام دسته‌های ثبت‌شده"
                        />

                        <StatCard
                            title="دسته‌بندی‌های فعال"
                            value={stats.active.toLocaleString("fa-IR")}
                            icon={Package}
                            tone="green"
                            note="قابل استفاده در فروشگاه"
                        />

                        <StatCard
                            title="دسته‌بندی‌های غیرفعال"
                            value={stats.inactive.toLocaleString("fa-IR")}
                            icon={FolderTree}
                            tone="blue"
                            note="غیرفعال‌شده توسط مدیر"
                        />
                    </div>
                )}

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex-1">
                        <SearchFilter
                            search={search}
                            setSearch={setSearch}
                            placeholder="جست‌وجو بر اساس نام یا شناسه..."
                            filters={status}
                            setFilter={setStatus}
                            filterOptions={filterOptions}
                        />
                    </div>

                    <Button
                        onClick={() => setIsCreateOpen(true)}
                    >
                        <Plus size={17} />
                        دسته‌بندی جدید
                    </Button>
                </div>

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
                            rows={categories}
                            empty="دسته‌بندی‌ای با این مشخصات پیدا نشد."
                        />
                    )}
                </div>

                {data && (
                    <p className="text-center text-xs text-text-soft">
                        نمایش{" "}
                        {categories.length.toLocaleString("fa-IR")}{" "}
                        دسته‌بندی
                    </p>
                )}
            </div>

            {isCreateOpen && (
                <CategoryFormModal
                    onClose={() => setIsCreateOpen(false)}
                />
            )}

            {editingCategory && (
                <CategoryFormModal
                    category={editingCategory}
                    onClose={() => setEditingCategory(null)}
                />
            )}

            {deletingCategory && (
                <Modal
                    title="تأیید حذف دسته‌بندی"
                    onClose={() => {
                        if (!deleteMutation.isPending) {
                            setDeletingCategory(null);
                        }
                    }}
                >
                    <div className="space-y-5">
                        <div className="flex flex-col items-center text-center">
                            <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-rust/10 text-rust">
                                <Trash2 size={28} />
                            </div>

                            <h3 className="text-base text-text">
                                از حذف این دسته‌بندی مطمئنی؟
                            </h3>

                            <p className="mt-2 text-sm text-text-soft">
                                دسته‌بندی «{deletingCategory.name}» حذف خواهد شد.
                            </p>

                            {deletingCategory.count > 0 && (
                                <p className="mt-3 rounded-xl bg-rust/10 px-3 py-2 text-xs text-rust">
                                    این دسته‌بندی {deletingCategory.count} محصول دارد و حذف آن امکان‌پذیر نیست.
                                    ابتدا باید غیرفعالش کنی.
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                            <Button
                                variant="secondary"
                                onClick={() => setDeletingCategory(null)}
                                disabled={deleteMutation.isPending}
                            >
                                انصراف
                            </Button>

                            <Button
                                variant="danger"
                                onClick={handleDelete}
                                disabled={
                                    deleteMutation.isPending ||
                                    deletingCategory.count > 0
                                }
                            >
                                {deleteMutation.isPending
                                    ? "در حال حذف..."
                                    : "حذف دسته‌بندی"}
                            </Button>
                        </div>
                    </div>
                </Modal>
            )}
        </>
    );
}
