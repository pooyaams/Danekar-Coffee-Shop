"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import {
    Button,
    PageHeader,
} from "@/components/templates/admin-panel/components";

import CouponsTable from "@/components/templates/admin-panel/coupons/CouponsTable";
import CreateCouponModal from "@/components/templates/admin-panel/coupons/CreateCouponModal";

export default function CouponsPage() {
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    return (
        <div className="px-6 py-10">
            <PageHeader
                title="کدهای تخفیف"
                description="مدیریت کدهای تخفیف، بررسی میزان استفاده و کنترل کمپین‌های فروش."
                action={
                    <Button onClick={() => setIsCreateOpen(true)}>
                        <Plus size={17} />
                        کد تخفیف جدید
                    </Button>
                }
            />

            <CouponsTable />

            {isCreateOpen && (
                <CreateCouponModal
                    onClose={() => setIsCreateOpen(false)}
                />
            )}
        </div>
    );
}