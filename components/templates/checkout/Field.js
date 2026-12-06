export default function Field({ label, required, error, children }) {
    return (
        <div>
            <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-text-soft">
                    {label}
                    {required && <span className="text-rust"> *</span>}
                </label>
            </div>
            {children}
            {error && (
                <p role="alert" className="inline-block mt-1.5 rounded-lg px-3 py-1.5 text-[11px] bg-rust text-white">
                    {error}
                </p>
            )}
        </div>
    );
}