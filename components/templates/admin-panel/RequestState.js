import { AlertCircle, LoaderCircle } from "lucide-react";

export default function RequestState({
    type = "loading",
    message,
    onRetry,
}) {
    const isLoading = type === "loading";

    return (
        <div className="flex min-h-48 flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-surface p-8 text-center">
            {isLoading ? (
                <LoaderCircle
                    size={32}
                    className="animate-spin text-gold"
                />
            ) : (
                <AlertCircle
                    size={32}
                    className="text-rust"
                />
            )}

            <p className="text-sm text-text-soft">
                {message ||
                    (isLoading
                        ? "در حال دریافت اطلاعات..."
                        : "دریافت اطلاعات با خطا مواجه شد.")}
            </p>

            {!isLoading && onRetry && (
                <button
                    type="button"
                    onClick={onRetry}
                    className="rounded-xl border border-border bg-bg-soft px-4 py-2 text-sm text-text transition-colors hover:border-gold hover:bg-gold/10"
                >
                    تلاش مجدد
                </button>
            )}
        </div>
    );
}