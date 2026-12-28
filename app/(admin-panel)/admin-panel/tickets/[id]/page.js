import { PageHeader } from "@/components/templates/admin-panel/components";
import TicketConversation from "@/components/templates/admin-panel/tickets/TicketConversation";

export default async function TicketDetailPage({ params }) {
    const { id } = await params;

    return (
        <div className="px-6 py-10">
            <PageHeader
                title="گفت‌وگوی تیکت"
                description="مشاهده پیام‌های مشتری و مدیریت درخواست پشتیبانی."
            />

            <TicketConversation ticketId={id} />
        </div>
    );
}