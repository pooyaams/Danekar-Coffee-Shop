import { PageHeader } from "@/components/templates/admin-panel/components";
import ReviewsTable from "@/components/templates/admin-panel/reviews/ReviewsTable";

export default function ReviewsPage() {
    return (
        <div className="px-6 py-10">
            <PageHeader
                title="نظرات مشتریان"
                description="بررسی و مدیریت نظرات ثبت‌شده برای محصولات فروشگاه."
            />

            <ReviewsTable />
        </div>
    );
}
