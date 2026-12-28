"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
    Button,
    Field,
    Modal,
} from "@/components/templates/admin-panel/components";

const initialForm = {
    code: "",
    discountPercentage: "",
    usageLimit: "",
    validityDays: "30",
    minimumPurchase: "0",
    maximumDiscount: "",
};

const inputClassName =
    "w-full rounded-xl border border-border bg-bg px-3 py-2.5 text-sm text-text outline-none transition-colors placeholder:text-text-soft focus:border-gold";

async function createCoupon(form) {
    const response = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            code: form.code.trim().toUpperCase(),
            discountPercentage: Number(form.discountPercentage),
            usageLimit: Number(form.usageLimit),
            validityDays: Number(form.validityDays),
            minimumPurchase: Number(form.minimumPurchase),
            maximumDiscount:
                form.maximumDiscount.trim() === ""
                    ? null
                    : Number(form.maximumDiscount),
        }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.error?.message || "ایجاد کد تخفیف ناموفق بود."
        );
    }

    return result.data.coupon;
}

export default function CreateCouponModal({ onClose }) {
    const queryClient = useQueryClient();

    const [form, setForm] = useState(initialForm);

    const mutation = useMutation({
        mutationFn: createCoupon,

        onSuccess: async () => {
            toast.success("کد تخفیف با موفقیت ایجاد شد.");

            await queryClient.invalidateQueries({
                queryKey: ["admin", "coupons"],
            });

            onClose();
        },

        onError: (error) => {
            toast.error(error.message);
        },
    });

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((current) => ({
            ...current,
            [name]: value,
        }));
    }

    function handleSubmit(event) {
        event.preventDefault();

        if (!form.code.trim()) {
            toast.error("وارد کردن کد تخفیف الزامی است.");
            return;
        }

        mutation.mutate(form);
    }

    return (
        <Modal title="ایجاد کد تخفیف جدید" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field
                        label="کد تخفیف"
                        hint="فقط حروف انگلیسی، عدد، خط تیره و زیرخط"
                    >
                        <input
                            name="code"
                            value={form.code}
                            onChange={handleChange}
                            maxLength={30}
                            minLength={3}
                            dir="ltr"
                            placeholder="مثلاً WINTER20"
                            className={inputClassName}
                            autoComplete="off"
                            required
                        />
                    </Field>

                    <Field label="درصد تخفیف">
                        <input
                            name="discountPercentage"
                            type="number"
                            value={form.discountPercentage}
                            onChange={handleChange}
                            min="1"
                            max="100"
                            step="1"
                            placeholder="مثلاً ۲۰"
                            className={inputClassName}
                            required
                        />
                    </Field>

                    <Field label="ظرفیت استفاده">
                        <input
                            name="usageLimit"
                            type="number"
                            value={form.usageLimit}
                            onChange={handleChange}
                            min="1"
                            step="1"
                            placeholder="مثلاً ۱۰۰"
                            className={inputClassName}
                            required
                        />
                    </Field>

                    <Field
                        label="مدت اعتبار (روز)"
                        hint="تاریخ انقضا از زمان ایجاد محاسبه می‌شود."
                    >
                        <input
                            name="validityDays"
                            type="number"
                            value={form.validityDays}
                            onChange={handleChange}
                            min="1"
                            max="3650"
                            step="1"
                            className={inputClassName}
                            required
                        />
                    </Field>

                    <Field label="حداقل مبلغ خرید (تومان)">
                        <input
                            name="minimumPurchase"
                            type="number"
                            value={form.minimumPurchase}
                            onChange={handleChange}
                            min="0"
                            step="1"
                            className={inputClassName}
                            required
                        />
                    </Field>

                    <Field
                        label="سقف مبلغ تخفیف (تومان)"
                        hint="خالی بماند، محدودیتی اعمال نمی‌شود."
                    >
                        <input
                            name="maximumDiscount"
                            type="number"
                            value={form.maximumDiscount}
                            onChange={handleChange}
                            min="0"
                            step="1"
                            placeholder="بدون سقف"
                            className={inputClassName}
                        />
                    </Field>
                </div>

                <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={onClose}
                        disabled={mutation.isPending}
                    >
                        انصراف
                    </Button>

                    <Button
                        type="submit"
                        disabled={mutation.isPending}
                    >
                        {mutation.isPending
                            ? "در حال ایجاد..."
                            : "ایجاد کد تخفیف"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}