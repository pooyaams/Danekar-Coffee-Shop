import { Boxes, ShoppingBag, Users, Wallet } from "lucide-react";

import { StatCard } from "@/components/templates/admin-panel/components";
import { number } from "@/lib/admin/utils";
import { toToman } from "@/lib/utils";

export default function DashboardStats({ stats }) {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
                title="فروش ثبت‌شده"
                value={toToman(stats.revenue)}
                icon={Wallet}
                note="مجموع سفارش‌های پرداخت‌شده"
            />

            <StatCard
                title="سفارش‌های فعال"
                value={number(stats.activeOrders)}
                icon={ShoppingBag}
                tone="blue"
                note="در انتظار پرداخت یا پردازش"
            />

            <StatCard
                title="مشتریان"
                value={number(stats.customers)}
                icon={Users}
                tone="green"
                note="تعداد مشتریان ثبت‌شده"
            />

            <StatCard
                title="گونه‌های کم‌موجودی"
                value={number(stats.lowStock)}
                icon={Boxes}
                tone="orange"
                note="موجودی ۵ عدد یا کمتر"
            />
        </div>
    );
}