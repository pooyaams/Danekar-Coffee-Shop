"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
    Button,
    Field,
    Modal,
} from "@/components/templates/admin-panel/components";

const inputClassName =
    "w-full rounded-xl border border-border bg-bg px-3 py-2.5 text-sm text-text outline-none transition-colors placeholder:text-text-soft focus:border-gold";

function createInitialForm(category) {
    return {
        name: category?.name || "",
        slug: category?.slug || "",
        description: category?.description || "",
        productType: category?.productType || "coffee",
        requiresGrind:
            category?.requiresGrind ?? category?.productType !== "equipment",
        sortOrder: String(category?.sortOrder ?? 0),
    };
}

async function saveCategory({ id, form }) {
    const isEditing = Boolean(id);

    const response = await fetch(
        isEditing ? `/api/admin/categories/${id}` : "/api/admin/categories",
        {
            method: isEditing ? "PATCH" : "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                ...form,
                name: form.name.trim(),
                slug: form.slug.trim().toLowerCase(),
                description: form.description.trim(),
                sortOrder: Number(form.sortOrder),
            }),
        },
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(result.error?.message || "ذخیره دسته‌بندی ناموفق بود.");
    }

    return result.data.category;
}

export default function CategoryFormModal({ category, onClose }) {
    const queryClient = useQueryClient();

    const isEditing = Boolean(category);

    const [form, setForm] = useState(() => createInitialForm(category));

    const mutation = useMutation({
        mutationFn: saveCategory,

        onSuccess: async () => {
            toast.success(
                isEditing ? "دسته‌بندی ویرایش شد." : "دسته‌بندی ایجاد شد.",
            );

            await queryClient.invalidateQueries({
                queryKey: ["admin", "categories"],
            });

            onClose();
        },

        onError: (error) => {
            toast.error(error.message);
        },
    });

    function handleChange(event) {
        const { name, value, type, checked } = event.target;

        setForm((current) => {
            if (name === "productType") {
                return {
                    ...current,
                    productType: value,
                    requiresGrind: value === "coffee",
                };
            }

            return {
                ...current,
                [name]: type === "checkbox" ? checked : value,
            };
        });
    }

    function handleSubmit(event) {
        event.preventDefault();

        if (!form.name.trim() || !form.slug.trim()) {
            toast.error("نام و شناسه دسته‌بندی الزامی هستند.");
            return;
        }

        mutation.mutate({
            id: category?.id,
            form,
        });
    }

    return (
        <Modal
            title={isEditing ? "ویرایش دسته‌بندی" : "ایجاد دسته‌بندی جدید"}
            onClose={() => {
                if (!mutation.isPending) onClose();
            }}
        >
            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field label="نام دسته‌بندی">
                        <input
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            maxLength={100}
                            placeholder="مثلاً اسپرسو"
                            className={inputClassName}
                            required
                        />
                    </Field>

                    <Field
                        label="شناسه دسته‌بندی"
                        hint="فقط حروف انگلیسی کوچک، عدد و خط تیره"
                    >
                        <input
                            name="slug"
                            value={form.slug}
                            onChange={handleChange}
                            maxLength={100}
                            dir="ltr"
                            placeholder="espresso"
                            className={inputClassName}
                            required
                        />
                    </Field>

                    <Field label="نوع محصول">
                        <select
                            name="productType"
                            value={form.productType}
                            onChange={handleChange}
                            className={inputClassName}
                        >
                            <option value="coffee">قهوه</option>
                            <option value="equipment">تجهیزات</option>
                        </select>
                    </Field>

                    <Field
                        label="ترتیب نمایش"
                        hint="عدد کمتر، نمایش در اولویت بالاتر"
                    >
                        <input
                            name="sortOrder"
                            type="number"
                            min="0"
                            step="1"
                            value={form.sortOrder}
                            onChange={handleChange}
                            className={inputClassName}
                            required
                        />
                    </Field>
                </div>

                <Field label="توضیحات">
                    <textarea
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        maxLength={500}
                        rows={3}
                        placeholder="توضیح کوتاهی درباره این دسته‌بندی..."
                        className={`${inputClassName} resize-y`}
                    />
                </Field>

                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-bg-soft p-3">
                    <input
                        type="checkbox"
                        name="requiresGrind"
                        checked={form.requiresGrind}
                        onChange={handleChange}
                        className="size-4 accent-gold"
                    />

                    <span className="text-sm text-text">
                        محصولات این دسته به انتخاب درجه آسیاب نیاز دارند.
                    </span>
                </label>

                <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={onClose}
                        disabled={mutation.isPending}
                    >
                        انصراف
                    </Button>

                    <Button type="submit" disabled={mutation.isPending}>
                        {mutation.isPending
                            ? "در حال ذخیره..."
                            : isEditing
                              ? "ذخیره تغییرات"
                              : "ایجاد دسته‌بندی"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
