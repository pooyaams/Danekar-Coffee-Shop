import { PageHeader } from "@/components/templates/admin-panel/components";
import OrdersTable from "@/components/templates/admin-panel/orders/OrdersTable";

export default function OrdersPage() {
    return (
        <div className="px-6 py-10">
            <PageHeader
                title="سفارش‌ها"
                description="مدیریت، بررسی و پیگیری سفارش‌های ثبت‌شده در فروشگاه."
            />

            <OrdersTable />
        </div>
    );
}