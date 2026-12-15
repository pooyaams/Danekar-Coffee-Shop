import ReviewsContent from "@/components/templates/account/reviews/reviewsContent";

export default function ReviewsPage() {

    return (
        <div>
            <h1 className="text-xl md:text-2xl font-extrabold text-text">نظرهای من</h1>
            <p className="text-sm text-text-soft mt-1">نظرهایی که برای محصولات ثبت کرده‌اید</p>

            <ReviewsContent/>
        </div>
    );
}
