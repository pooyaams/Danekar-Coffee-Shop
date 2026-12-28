import { PageHeader } from "@/components/templates/admin-panel/components";
import PaymentAttemptsTable from "@/components/templates/admin-panel/payment-attempts/PaymentAttemptsTable";

export default function PaymentAttemptsPage() {
    return (
        <div className="px-6 py-10">
            <PageHeader
                title="تلاش‌های پرداخت"
                description="مشاهده و بررسی تراکنش‌ها و وضعیت تلاش‌های پرداخت مشتریان."
            />

            <PaymentAttemptsTable />
        </div>
    );
}