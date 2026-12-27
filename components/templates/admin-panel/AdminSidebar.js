"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Coffee,
    LayoutDashboard,
    Package,
    ShoppingBag,
    Tags,
    TicketPercent,
    Users,
    Star,
    Headset,
    Inbox,
    ChartNoAxesCombined,
    Settings,
    LogOut,
    X,
} from "lucide-react";

const groups = [
    {
        title: "نمای کلی",
        links: [
            {
                href: "/admin-panel",
                label: "داشبورد",
                icon: LayoutDashboard,
            },
        ],
    },
    {
        title: "مدیریت فروشگاه",
        links: [
            { href: "/admin-panel/products", label: "محصولات", icon: Package },
            {
                href: "/admin-panel/orders",
                label: "سفارش‌ها",
                icon: ShoppingBag,
            },
            {
                href: "/admin-panel/payment-attempts",
                label: "تلاش‌های پرداخت",
                icon: ShoppingBag,
            },
            {
                href: "/admin-panel/categories",
                label: "دسته‌بندی‌ها",
                icon: Tags,
            },
            {
                href: "/admin-panel/coupons",
                label: "کدهای تخفیف",
                icon: TicketPercent,
            },
        ],
    },
    {
        title: "مشتریان و ارتباطات",
        links: [
            { href: "/admin-panel/customers", label: "مشتریان", icon: Users },
            { href: "/admin-panel/reviews", label: "نظرات", icon: Star },
            {
                href: "/admin-panel/tickets",
                label: "تیکت‌های پشتیبانی",
                icon: Headset,
            },
            {
                href: "/admin-panel/messages",
                label: "پیام‌های تماس",
                icon: Inbox,
            },
        ],
    },
    {
        title: "تحلیل و تنظیمات",
        links: [
            {
                href: "/admin-panel/reports",
                label: "گزارش‌ها",
                icon: ChartNoAxesCombined,
            },
            { href: "/admin-panel/settings", label: "تنظیمات", icon: Settings },
        ],
    },
];

export default function AdminSidebar({ isOpen, onClose }) {
    const pathname = usePathname();

    const sidebarContent = (
        <>
            {/* Brand */}
            <div className="flex items-center gap-3 border-b border-border px-6 py-6">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gold text-on-gold shadow-sm">
                    <Coffee size={23} strokeWidth={2} />
                </div>

                <div className="min-w-0">
                    <h2 className="text-lg font-extrabold tracking-tight text-text">
                        دانه‌کار
                    </h2>
                    <p className="mt-0.5 text-xs font-medium text-text-soft">
                        مدیریت فروشگاه
                    </p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-6 scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent hover:scrollbar-thumb-gold">
                {groups.map((group) => (
                    <section key={group.title}>
                        <h3 className="mb-3 px-3 text-[11px] font-bold tracking-wide text-text-soft">
                            {group.title}
                        </h3>

                        <div className="space-y-1">
                            {group.links.map(({ href, label, icon: Icon }) => {
                                const active =
                                    href === "/admin-panel"
                                        ? pathname === href
                                        : pathname === href ||
                                          pathname.startsWith(`${href}/`);

                                return (
                                    <Link
                                        key={href}
                                        href={href}
                                        onClick={onClose}
                                        className={`
                                        group relative flex items-center gap-3
                                        rounded-xl px-3.5 py-3
                                        text-[13px] font-medium
                                        transition-all duration-200
                                        ${
                                            active
                                                ? "bg-gold-soft-light text-on-gold-soft shadow-sm dark:bg-gold-soft-dark dark:text-gold"
                                                : "text-text-soft hover:bg-bg-soft hover:text-text"
                                        }
                                    `}
                                    >
                                        {active && (
                                            <span className="absolute inset-y-2 right-0 w-1 rounded-l-full bg-gold" />
                                        )}

                                        <Icon
                                            size={18}
                                            strokeWidth={active ? 2.3 : 1.8}
                                            className={
                                                active
                                                    ? "text-gold"
                                                    : "text-text-soft transition-colors group-hover:text-gold"
                                            }
                                        />

                                        <span className="flex-1">{label}</span>

                                        {active && (
                                            <span className="size-1.5 rounded-full bg-gold" />
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    </section>
                ))}
            </nav>

            {/* Footer */}
            <div className="border-t border-border p-4">
                <Link
                    href="/"
                    onClick={onClose}
                    className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-text-soft transition-colors hover:bg-bg-soft hover:text-rust"
                >
                    <LogOut size={18} />
                    <span>بازگشت به فروشگاه</span>
                </Link>

                <div className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-bg-soft px-3 py-2.5 text-[11px] text-text-soft">
                    <span className="size-1.5 rounded-full bg-green" />
                    <span>پنل مدیریت دانه‌کار</span>
                </div>
            </div>
        </>
    );

    return (
        <>
            {/* Desktop sidebar */}
            <aside className="fixed inset-y-0 right-0 z-30 hidden w-72 border-l border-border bg-surface lg:block">
                <div className="flex h-full flex-col overflow-hidden">
                    {sidebarContent}
                </div>
            </aside>

            {/* Mobile sidebar */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] lg:hidden"
                    onClick={onClose}
                >
                    <aside
                        className="absolute inset-y-0 right-0 flex w-[min(19rem,88vw)] flex-col border-l border-border bg-surface shadow-2xl animate-in slide-in-from-right duration-200"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="بستن منو"
                            className="absolute left-3 top-4 z-10 flex size-9 items-center justify-center rounded-xl text-text-soft transition-colors hover:bg-bg-soft hover:text-text"
                        >
                            <X size={19} />
                        </button>

                        <div className="flex h-full flex-col overflow-hidden">
                            {sidebarContent}
                        </div>
                    </aside>
                </div>
            )}
        </>
    );
}
