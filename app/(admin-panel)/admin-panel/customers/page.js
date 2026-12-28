import { PageHeader } from "@/components/templates/admin-panel/components";
import CustomersTable from "@/components/templates/admin-panel/customers/CustomersTable";

export default function CustomersPage() {
    return (
        <div className="px-6 py-10">
            <PageHeader
                title="مشتریان"
                description="مدیریت حساب کاربران، بررسی سفارش‌ها و کنترل دسترسی مدیران."
            />

            <CustomersTable />
        </div>
    );
}