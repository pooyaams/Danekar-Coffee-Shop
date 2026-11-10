import Link from "next/link";

export default function Breadcrumb({ items = [] }) {
    return (
        <nav
            aria-label="مسیر صفحه"
            className="max-w-7xl mx-auto px-5 md:px-8 pt-6 text-xs text-text-soft"
        >
            <ol className="flex items-center gap-1.5 flex-wrap">
                <li>
                    <Link href="/" className="hover:text-text transition-colors">
                        خانه
                    </Link>
                </li>

                {items.map((item, index) => {
                    const isLast = index === items.length - 1;

                    return (
                        <li
                            key={item.href ?? item.label}
                            className="flex items-center gap-1.5"
                        >
                            <span aria-hidden="true">/</span>

                            {isLast || !item.href ? (
                                <span
                                    className={
                                        isLast
                                            ? "text-text font-semibold"
                                            : ""
                                    }
                                    aria-current={isLast ? "page" : undefined}
                                >
                                    {item.label}
                                </span>
                            ) : (
                                <Link
                                    href={item.href}
                                    className="hover:text-text transition-colors"
                                >
                                    {item.label}
                                </Link>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}
