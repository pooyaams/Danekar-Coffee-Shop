export default function Spinner({ size = "md", className = "" }) {
    const sizes = {
        sm: "w-4 h-4 border-2",
        md: "w-5 h-5 border-2",
        lg: "w-8 h-8 border-[3px]",
    };

    return (
        <span
            role="status"
            aria-label="در حال بارگذاری"
            className={`inline-block rounded-full animate-spin border-current border-t-transparent ${sizes[size]} ${className}`}
        />
    );
}