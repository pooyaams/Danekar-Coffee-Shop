import Link from "next/link";
import { ArrowLeft, ArrowUpLeft } from "lucide-react";

import {
    DataTable,
    Status,
} from "@/components/templates/admin-panel/components";

import { toToman } from "@/lib/utils";

const orderStatus = {
    pending: { label: "در انتظار پرداخت", tone: "warning" },
    processing: { label: "در حال پردازش", tone: "info" },
    review_required: { label: "نیازمند بررسی", tone: "danger" },
    shipped: { label: "ارسال‌شده", tone: "purple" },
    delivered: { label: "تحویل‌شده", tone: "success" },
    cancelled: { label: "لغوشده", tone: "danger" },
};

export default function LatestOrders({ orders }) {
    return (
        <section className="mt-6 min-w-0 overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
            <div className="flex items-center justify-between gap-3 p-5">
                <div>
                    <h2 className="text-text">آخرین سفارش‌ها</h2>
                    <p className="mt-1 text-sm text-text-soft">
                        آخرین فعالیت‌های ثبت‌شده در فروشگاه
                    </p>
                </div>

                <Link
                    href="/admin-panel/orders"
                    className="flex shrink-0 items-center gap-2 text-sm text-gold transition-colors hover:text-on-gold-soft"
                >
                    همه سفارش‌ها
                    <ArrowLeft size={15} />
                </Link>
            </div>

            <div className="overflow-x-auto">
                <DataTable
                    rows={orders}
                    columns={[
                        {
                            key: "trackingCode",
                            label: "شماره سفارش",
                            render: (row) => (
                                <b className="text-sm text-text">
                                    {row.trackingCode}
                                </b>
                            ),
                        },
                        {
                            key: "customer",
                            label: "مشتری",
                        },
                        {
                            key: "createdAt",
                            label: "تاریخ",
                        },
                        {
                            key: "totalPrice",
                            label: "مبلغ",
                            render: (row) => <b>{toToman(row.totalPrice)}</b>,
                        },
                        {
                            key: "status",
                            label: "وضعیت",
                            render: (row) => (
                                <Status value={row.status} map={orderStatus} />
                            ),
                        },
                        {
                            key: "open",
                            label: "جزئیات",
                            render: (row) => (
                                <Link
                                    className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-bg-soft text-text-soft transition-colors hover:border-gold hover:bg-gold/10 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                                    href={`/admin-panel/orders/${row.id}`}
                                    aria-label="مشاهده جزئیات سفارش"
                                >
                                    <ArrowUpLeft size={16} />
                                </Link>
                            ),
                        },
                    ]}
                />
            </div>
        </section>
    );
}
