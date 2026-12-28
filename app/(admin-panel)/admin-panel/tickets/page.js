import { PageHeader } from "@/components/templates/admin-panel/components";
import TicketsTable from "@/components/templates/admin-panel/tickets/TicketsTable";

export default function TicketsPage() {
    return (
        <div className="px-6 py-10">
            <PageHeader
                title="تیکت‌های پشتیبانی"
                description="مشاهده، پیگیری و مدیریت درخواست‌های پشتیبانی مشتریان."
            />

            <TicketsTable />
        </div>
    );
}