import Link from "next/link";
import {
    ArrowLeft,
    Boxes,
    Clock3,
    Coffee,
    CreditCard,
    ShoppingBag,
} from "lucide-react";

import { number } from "@/lib/admin/utils";

export default function AttentionPanel({ attention }) {
    return (
        <section className="min-w-0 rounded-2xl border border-border bg-surface p-5 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h2 className="text-text">نیازمند رسیدگی</h2>
                    <p className="mt-1 text-sm text-text-soft">
                        مواردی که بهتر است بررسی شوند
                    </p>
                </div>

                <Clock3 size={18} className="text-text-soft" />
            </div>

            <div className="flex flex-col">
                <Link
                    href="/admin-panel/orders"
                    className="group flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-bg-soft"
                >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-yellow/15 text-yellow">
                        <ShoppingBag size={17} />
                    </span>

                    <span className="min-w-0 flex-1">
                        <b className="block text-sm text-text">
                            {number(attention.pendingOrders)} سفارش فعال
                        </b>
                        <small className="mt-1 block text-xs text-text-soft">
                            پردازش یا تعیین وضعیت
                        </small>
                    </span>

                    <ArrowLeft
                        size={15}
                        className="shrink-0 text-text-soft transition-transform group-hover:-translate-x-1"
                    />
                </Link>

                <Link
                    href="/admin-panel/products"
                    className="group flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-bg-soft"
                >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rust/10 text-rust">
                        <Boxes size={17} />
                    </span>

                    <span className="min-w-0 flex-1">
                        <b className="block text-sm text-text">
                            {number(attention.lowStock)} گونه کم‌موجودی
                        </b>
                        <small className="mt-1 block text-xs text-text-soft">
                            نیازمند بررسی موجودی
                        </small>
                    </span>

                    <ArrowLeft
                        size={15}
                        className="shrink-0 text-text-soft transition-transform group-hover:-translate-x-1"
                    />
                </Link>

                <Link
                    href="/admin-panel/reviews"
                    className="group flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-bg-soft"
                >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-gold">
                        <Coffee size={17} />
                    </span>

                    <span className="min-w-0 flex-1">
                        <b className="block text-sm text-text">
                            {number(attention.pendingReviews)} نظر در انتظار
                        </b>
                        <small className="mt-1 block text-xs text-text-soft">
                            بررسی و انتشار نظرها
                        </small>
                    </span>

                    <ArrowLeft
                        size={15}
                        className="shrink-0 text-text-soft transition-transform group-hover:-translate-x-1"
                    />
                </Link>

                <Link
                    href="/admin-panel/tickets"
                    className="group flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-bg-soft"
                >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-green/15 text-green">
                        <CreditCard size={17} />
                    </span>

                    <span className="min-w-0 flex-1">
                        <b className="block text-sm text-text">
                            {number(attention.openTickets)} تیکت باز
                        </b>
                        <small className="mt-1 block text-xs text-text-soft">
                            پاسخ به مشتریان
                        </small>
                    </span>

                    <ArrowLeft
                        size={15}
                        className="shrink-0 text-text-soft transition-transform group-hover:-translate-x-1"
                    />
                </Link>
            </div>
        </section>
    );
}
