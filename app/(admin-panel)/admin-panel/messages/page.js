import { PageHeader } from "@/components/templates/admin-panel/components";
import MessagesTable from "@/components/templates/admin-panel/messages/MessagesTable";

export default function MessagesPage() {
    return (
        <div className="px-6 py-10">
            <PageHeader
                title="پیام‌های تماس"
                description="مشاهده و بررسی پیام‌های ارسال‌شده از فرم تماس فروشگاه."
            />

            <MessagesTable />
        </div>
    );
}