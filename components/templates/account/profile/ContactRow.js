export default function ContactRow({ icon: Icon, label, value, isVerified }) {
    return (
        <div className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-bg-soft">
                    <Icon size={16} className="text-text-soft" />
                </div>

                <div className="min-w-0">
                    <div className="text-xs text-text-soft">{label}</div>

                    {value ? (
                        <div
                            dir="ltr"
                            className="text-sm font-bold truncate text-text text-right"
                        >
                            {value}
                        </div>
                    ) : (
                        <div className="text-sm text-text-soft">
                            ثبت نشده
                        </div>
                    )}
                </div>
            </div>

            {value && isVerified && (
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 bg-gold-soft-light text-on-gold-soft">
                    تأیید‌شده
                </span>
            )}
        </div>
    );
}
