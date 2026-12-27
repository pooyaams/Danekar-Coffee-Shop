"use client";

import { useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    CalendarDays,
    CreditCard,
    MapPin,
    Package,
    ReceiptText,
    UserRound,
} from "lucide-react";

import {
    Button,
    DataTable,
    PageHeader,
    Status,
} from "@/components/templates/admin-panel/components";

import { orderStatus, paymentStatus } from "@/lib/constants";
import { toToman } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";

function InfoItem({ label, value }) {
    return (
        <div className="min-w-0">
            <p className="text-xs text-text-soft">{label}</p>
            <p className="mt-1 break-words text-sm text-text">{value || "—"}</p>
        </div>
    );
}

function Section({ title, icon: Icon, children, className = "" }) {
    return (
        <section
            className={`rounded-2xl border border-border bg-surface p-5 ${className}`}
        >
            <div className="mb-5 flex items-center gap-2">
                <Icon size={18} className="text-gold" />

                <h2 className="text-base font-semibold text-text">{title}</h2>
            </div>

            {children}
        </section>
    );
}

export default function OrderDetail({ order }) {
    const [currentStatus, setCurrentStatus] = useState(order.status);
    const [isUpdating, setIsUpdating] = useState(false);

    const queryClient = useQueryClient();

    async function handleStatusChange(event) {
        const status = event.target.value;

        setIsUpdating(true);

        try {
            const response = await fetch(`/api/admin/orders/${order.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ status }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.error?.message || "تغییر وضعیت سفارش ناموفق بود.",
                );
            }

            setCurrentStatus(result.data.status);

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ["admin", "orders"],
                }),
                queryClient.invalidateQueries({
                    queryKey: ["admin", "dashboard"],
                }),
            ]);
            
        } catch (error) {
            alert(error.message);
        } finally {
            setIsUpdating(false);
        }
    }

    const itemColumns = [
        {
            key: "name",
            label: "محصول",
            render: (item) => (
                <div className="min-w-0">
                    <p className="font-medium text-text">{item.name}</p>

                    <p className="mt-1 text-xs text-text-soft">
                        {item.variant || "—"}
                    </p>
                </div>
            ),
        },
        {
            key: "grind",
            label: "نوع آسیاب",
            render: (item) => item.grind || "—",
        },
        {
            key: "quantity",
            label: "تعداد",
        },
        {
            key: "unitPrice",
            label: "قیمت واحد",
            render: (item) => toToman(item.unitPrice),
        },
        {
            key: "totalPrice",
            label: "قیمت کل",
            render: (item) => (
                <span className="font-semibold">
                    {toToman(item.totalPrice)}
                </span>
            ),
        },
    ];

    const paymentAttemptColumns = [
        {
            key: "provider",
            label: "درگاه",
            render: (attempt) =>
                attempt.provider === "zarinpal" ? "زرین‌پال" : "پرداخت آزمایشی",
        },
        {
            key: "status",
            label: "وضعیت",
            render: (attempt) => {
                const labels = {
                    pending: "در انتظار",
                    successful: "موفق",
                    failed: "ناموفق",
                    unknown: "نامشخص",
                };

                return labels[attempt.status] || attempt.status || "—";
            },
        },
        {
            key: "amount",
            label: "مبلغ",
            render: (attempt) => toToman(attempt.amount),
        },
        {
            key: "referenceId",
            label: "شناسه پرداخت",
            render: (attempt) => attempt.referenceId || "—",
        },
        {
            key: "createdAt",
            label: "تاریخ ایجاد",
            render: (attempt) =>
                attempt.createdAt
                    ? new Date(attempt.createdAt).toLocaleString("fa-IR")
                    : "—",
        },
    ];

    return (
        <div className="space-y-6 px-6 py-10">
            <PageHeader
                eyebrow="مدیریت سفارش‌ها"
                title={`سفارش ${order.trackingCode || ""}`}
                description="مشاهده جزئیات، اقلام و اطلاعات پرداخت سفارش"
                action={
                    <Link href="/admin-panel/orders">
                        <Button variant="secondary">
                            <ArrowRight size={16} />
                            بازگشت به سفارش‌ها
                        </Button>
                    </Link>
                }
            />

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                <div className="space-y-5 xl:col-span-2">
                    <Section title="اقلام سفارش" icon={Package}>
                        <DataTable
                            columns={itemColumns}
                            rows={order.items || []}
                            empty="این سفارش محصولی ندارد."
                            rowKey="variantId"
                        />
                    </Section>

                    <Section title="اطلاعات ارسال" icon={MapPin}>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <InfoItem
                                label="استان"
                                value={order.shipping?.province}
                            />

                            <InfoItem
                                label="شهر"
                                value={order.shipping?.city}
                            />

                            <InfoItem
                                label="نشانی"
                                value={order.shipping?.address}
                            />

                            <InfoItem
                                label="کد پستی"
                                value={order.shipping?.postalCode}
                            />

                            <InfoItem
                                label="پلاک"
                                value={order.shipping?.plaque}
                            />

                            <InfoItem
                                label="واحد"
                                value={order.shipping?.unit}
                            />
                        </div>
                    </Section>

                    <Section title="تاریخچه پرداخت" icon={CreditCard}>
                        <DataTable
                            columns={paymentAttemptColumns}
                            rows={order.paymentAttempts || []}
                            empty="تراکنشی برای این سفارش ثبت نشده است."
                        />
                    </Section>

                    {(order.reviewReason || order.reviewNote) && (
                        <Section title="اطلاعات بررسی سفارش" icon={ReceiptText}>
                            <div className="space-y-4">
                                <InfoItem
                                    label="دلیل نیاز به بررسی"
                                    value={order.reviewReason}
                                />

                                <InfoItem
                                    label="یادداشت بررسی"
                                    value={order.reviewNote}
                                />

                                <InfoItem
                                    label="تاریخ بررسی"
                                    value={
                                        order.reviewedAt
                                            ? new Date(
                                                  order.reviewedAt,
                                              ).toLocaleString("fa-IR")
                                            : null
                                    }
                                />
                            </div>
                        </Section>
                    )}
                </div>

                <div className="space-y-5">
                    <Section title="وضعیت سفارش" icon={Package}>
                        <div className="space-y-4">
                            <div>
                                <p className="mb-2 text-xs text-text-soft">
                                    وضعیت سفارش
                                </p>

                                <select
                                    value={currentStatus}
                                    onChange={handleStatusChange}
                                    disabled={isUpdating}
                                    className="w-full rounded-xl border border-border bg-bg-soft px-3 py-3 text-sm text-text outline-none transition-colors focus:border-gold disabled:cursor-wait disabled:opacity-60"
                                >
                                    {Object.entries(orderStatus).map(
                                        ([value, item]) => (
                                            <option
                                                key={value}
                                                value={value}
                                                className="bg-surface text-text"
                                            >
                                                {item.label}
                                            </option>
                                        ),
                                    )}
                                </select>

                                {isUpdating && (
                                    <p className="mt-2 text-xs text-text-soft">
                                        در حال ذخیره تغییرات...
                                    </p>
                                )}
                            </div>

                            <div className="border-t border-border pt-4">
                                <p className="mb-2 text-xs text-text-soft">
                                    وضعیت پرداخت
                                </p>

                                <Status
                                    value={order.paymentStatus}
                                    map={paymentStatus}
                                />
                            </div>

                            <div className="border-t border-border pt-4">
                                <InfoItem
                                    label="کد رهگیری سفارش"
                                    value={order.trackingCode}
                                />
                            </div>
                        </div>
                    </Section>

                    <Section title="اطلاعات مشتری" icon={UserRound}>
                        <div className="space-y-4">
                            <InfoItem
                                label="نام و نام خانوادگی"
                                value={order.customer?.fullName}
                            />

                            <InfoItem
                                label="شماره موبایل"
                                value={order.customer?.phone}
                            />

                            <InfoItem
                                label="ایمیل"
                                value={order.customer?.email}
                            />
                        </div>
                    </Section>

                    <Section title="خلاصه مالی" icon={ReceiptText}>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between gap-3 text-sm">
                                <span className="text-text-soft">
                                    جمع محصولات
                                </span>

                                <span className="text-text">
                                    {toToman(order.subtotal)}
                                </span>
                            </div>

                            <div className="flex items-center justify-between gap-3 text-sm">
                                <span className="text-text-soft">تخفیف</span>

                                <span className="text-green">
                                    {toToman(order.discountAmount)}
                                </span>
                            </div>

                            <div className="flex items-center justify-between gap-3 text-sm">
                                <span className="text-text-soft">
                                    هزینه ارسال
                                </span>

                                <span className="text-text">
                                    {toToman(order.shippingFee)}
                                </span>
                            </div>

                            {order.couponCode && (
                                <div className="flex items-center justify-between gap-3 text-sm">
                                    <span className="text-text-soft">
                                        کد تخفیف
                                    </span>

                                    <span className="text-text">
                                        {order.couponCode}
                                    </span>
                                </div>
                            )}

                            <div className="border-t border-border pt-4">
                                <div className="flex items-center justify-between gap-3">
                                    <span className="font-semibold text-text">
                                        مبلغ نهایی
                                    </span>

                                    <span className="text-lg font-bold text-gold">
                                        {toToman(order.totalPrice)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </Section>

                    <Section title="زمان ثبت سفارش" icon={CalendarDays}>
                        <InfoItem label="تاریخ ثبت" value={order.date} />
                    </Section>

                    {order.note && (
                        <Section title="یادداشت مشتری" icon={ReceiptText}>
                            <p className="text-sm leading-7 text-text-soft">
                                {order.note}
                            </p>
                        </Section>
                    )}
                </div>
            </div>
        </div>
    );
}
