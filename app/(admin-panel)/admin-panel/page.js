"use client";

import Link from "next/link";
import {
    ArrowLeft,
    ArrowUpLeft,
    Boxes,
    Clock3,
    Coffee,
    CreditCard,
    ShoppingBag,
    Users,
    Wallet,
} from "lucide-react";

import { useQuery } from "@tanstack/react-query";

import {
    PageHeader,
    StatCard,
    Status,
    DataTable,
} from "@/components/templates/admin-panel/components";

import RequestState from "@/components/templates/admin-panel/RequestState";
import DashboardStats from "@/components/templates/admin-panel/dashboard/DashboardStats";
import AttentionPanel from "@/components/templates/admin-panel/dashboard/AttentionPanel";
import LatestOrders from "@/components/templates/admin-panel/dashboard/LatestOrders";
import SalesChart from "@/components/templates/admin-panel/dashboard/SalesChart";

import { number } from "@/lib/admin/utils";
import { toToman } from "@/lib/utils";

const orderStatus = {
    pending: { label: "در انتظار پرداخت", tone: "warning" },
    processing: { label: "در حال پردازش", tone: "info" },
    review_required: { label: "نیازمند بررسی", tone: "danger" },
    shipped: { label: "ارسال‌شده", tone: "purple" },
    delivered: { label: "تحویل‌شده", tone: "success" },
    cancelled: { label: "لغوشده", tone: "danger" },
};

async function getDashboardData() {
    const response = await fetch("/api/admin/dashboard");
    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.error?.message || "دریافت اطلاعات داشبورد ناموفق بود.",
        );
    }

    return result.data;
}

export default function DashboardPage() {
    const { data, isPending, isError, error, refetch } = useQuery({
        queryKey: ["admin", "dashboard"],
        queryFn: getDashboardData,
    });

    if (isPending) {
    return <RequestState type="loading" />;
}

if (isError) {
    return (
        <RequestState
            type="error"
            message={error.message}
            onRetry={refetch}
        />
    );
}

    const { stats, attention, sales, latestOrders } = data;

    const maxSales = Math.max(...sales.map((item) => item.total), 0);
    const chartMax = maxSales || 1;

    const highestSalesIndex = sales.reduce(
        (highestIndex, item, index) =>
            item.total > sales[highestIndex].total ? index : highestIndex,
        0,
    );

    const chartRows = sales.map((item, index) => ({
        ...item,
        height: item.total > 0 ? Math.max((item.total / chartMax) * 100, 4) : 0,
        isHighest: index === highestSalesIndex && maxSales > 0,
    }));

    return (
        <div className="px-6 py-10">
            <PageHeader
                title="داشبورد"
                description="نمای کلی عملکرد فروشگاه دانه‌کار و مواردی که نیاز به رسیدگی دارند."
                eyebrow="خوش آمدید، مدیر فروشگاه"
                action={
                    <Link
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-bg-soft px-4 py-2.5 text-sm text-text transition-colors hover:border-gold hover:bg-gold/10 hover:text-gold"
                        href="/admin-panel/reports"
                    >
                        مشاهده گزارش‌ها
                        <ArrowLeft size={16} />
                    </Link>
                }
            />

            <DashboardStats stats={data.stats} />

            <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)]">
                <SalesChart sales={data.sales} />

                <AttentionPanel attention={data.attention} />
            </div>

            <LatestOrders orders={data.latestOrders} />
        </div>
    );
}
