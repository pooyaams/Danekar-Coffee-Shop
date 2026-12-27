"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
    ArrowDown,
    ArrowUp,
    ChevronDown,
    ChevronLeft,
    Download,
    Search,
    SlidersHorizontal,
    X,
} from "lucide-react";

export function PageHeader({ title, description, action, eyebrow }) {
    return (
        <div className="mb-6 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="min-w-0">
                <div className="mb-2 text-xs font-semibold tracking-wide text-gold">
                    {eyebrow || "مدیریت فروشگاه"}
                </div>

                <h1 className="text-2xl font-bold text-text sm:text-3xl">
                    {title}
                </h1>

                <p className="mt-2 text-sm leading-7 text-text-soft">
                    {description}
                </p>
            </div>

            {action && (
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {action}
                </div>
            )}
        </div>
    );
}

export function Button({
    children,
    variant = "primary",
    className = "",
    ...props
}) {
    const variants = {
        primary: "bg-gold text-on-gold hover:bg-gold/90",
        secondary: "border border-border bg-surface text-text hover:bg-bg-soft",
        danger: "bg-rust text-white hover:bg-rust/90",
        ghost: "bg-transparent text-text-soft hover:bg-bg-soft hover:text-text",
    };

    return (
        <button
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:pointer-events-none disabled:opacity-50 ${variants[variant] || variants.primary} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}

export function StatCard({
    title,
    value,
    change,
    icon: Icon,
    tone = "gold",
    note,
}) {
    const iconTones = {
        gold: "bg-gold/15 text-gold",
        blue: "bg-blue-500/10 text-blue-500",
        green: "bg-green/15 text-green",
        orange: "bg-yellow/15 text-yellow",
        red: "bg-rust/10 text-rust",
    };

    const isNegative = String(change).startsWith("-");

    return (
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-text-soft">
                    {title}
                </span>

                <div
                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${iconTones[tone] || iconTones.gold}`}
                >
                    {Icon && <Icon size={19} />}
                </div>
            </div>

            <div className="mt-5 break-words text-2xl font-bold text-text">
                {value}
            </div>

            <div className="mt-4 flex min-h-5 flex-wrap items-center gap-2">
                {change && (
                    <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${isNegative ? "text-rust" : "text-green"}`}
                    >
                        {isNegative ? (
                            <ArrowDown size={13} />
                        ) : (
                            <ArrowUp size={13} />
                        )}
                        {change}
                    </span>
                )}

                {note && (
                    <small className="text-xs text-text-soft">{note}</small>
                )}
            </div>
        </div>
    );
}

export function Status({ value, map = {} }) {
    const fallback = map[value] || {
        label: value,
        tone: "gray",
    };

    const tones = {
        warning: "bg-yellow/15 text-yellow",
        info: "bg-blue-500/10 text-blue-500",
        purple: "bg-purple-500/10 text-purple-500",
        success: "bg-green/15 text-green",
        danger: "bg-rust/10 text-rust",
        gray: "bg-bg-soft text-text-soft",
    };

    return (
        <span
            className={`inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${tones[fallback.tone] || tones.gray}`}
        >
            {fallback.label}
        </span>
    );
}

export function LoadMore({
    shown,
    total,
    onClick,
    label = "نمایش موارد بیشتر",
}) {
    if (shown >= total) {
        return (
            <div className="py-6 text-center text-sm text-text-soft">
                همه موارد نمایش داده شدند
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center gap-3 py-6">
            <Button variant="secondary" onClick={onClick}>
                {label}
                <ChevronDown size={16} />
            </Button>

            <small className="text-xs text-text-soft">
                {shown.toLocaleString("fa-IR")} مورد از{" "}
                {total.toLocaleString("fa-IR")} مورد
            </small>
        </div>
    );
}

export function DataTable({
    columns,
    rows,
    rowKey = "id",
    empty = "موردی برای نمایش وجود ندارد",
    onRowClick,
}) {
    return (
        <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[650px] border-collapse text-right text-sm">
                <thead>
                    <tr className="border-y border-border bg-bg-soft">
                        {columns.map((column) => (
                            <th
                                key={column.key}
                                className={`whitespace-nowrap px-4 py-3 font-semibold text-text-soft ${column.align === "left" ? "text-left" : "text-right"}`}
                            >
                                {column.label}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody className="divide-y divide-border">
                    {rows.length ? (
                        rows.map((row, index) => (
                            <tr
                                key={row[rowKey] || index}
                                onClick={() => onRowClick?.(row)}
                                className={`transition-colors hover:bg-bg-soft/70 ${onRowClick ? "cursor-pointer" : ""}`}
                            >
                                {columns.map((column) => (
                                    <td
                                        key={column.key}
                                        className="px-4 py-4 text-text"
                                    >
                                        {column.render
                                            ? column.render(row)
                                            : (row[column.key] ?? "—")}
                                    </td>
                                ))}
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td
                                colSpan={columns.length}
                                className="px-4 py-12 text-center text-text-soft"
                            >
                                {empty}
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}

export function SearchFilter({
    search,
    setSearch,
    placeholder = "جست‌وجو...",
    filters,
    setFilter,
    filterOptions = [],
}) {
    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2.5 focus-within:border-gold">
                <Search size={17} className="shrink-0 text-text-soft" />

                <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={placeholder}
                    className="min-w-0 flex-1 bg-transparent text-sm text-text outline-none placeholder:text-text-soft"
                />

                {search && (
                    <button
                        type="button"
                        onClick={() => setSearch("")}
                        className="text-text-soft hover:text-text"
                        aria-label="پاک کردن جست‌وجو"
                    >
                        <X size={14} />
                    </button>
                )}
            </div>

            {filterOptions.length > 0 && (
                <div className="relative flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2.5">
                    <SlidersHorizontal
                        size={15}
                        className="shrink-0 text-text-soft"
                    />

                    <select
                        value={filters}
                        onChange={(event) => setFilter(event.target.value)}
                        className="w-full appearance-none bg-transparent pl-6 text-sm text-text outline-none"
                    >
                        {filterOptions.map((option) => (
                            <option key={option.value} value={option.value} className="bg-surface text-text px-1">
                                {option.label}
                            </option>
                        ))}
                    </select>

                    <ChevronDown
                        size={14}
                        className="pointer-events-none absolute left-3 text-text-soft"
                    />
                </div>
            )}
        </div>
    );
}

export function Modal({ title, children, onClose }) {
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                className="my-auto w-full max-w-lg rounded-2xl border border-border bg-surface p-5 shadow-xl"
            >
                <div className="mb-5 flex items-center justify-between gap-3 border-b border-border pb-4">
                    <h3 className="font-bold text-text">{title}</h3>

                    <button
                        type="button"
                        className="flex size-9 items-center justify-center rounded-lg text-text-soft transition-colors hover:bg-bg-soft hover:text-text"
                        onClick={onClose}
                        aria-label="بستن"
                    >
                        <X size={18} />
                    </button>
                </div>

                {children}
            </div>
        </div>
    );
}

export function Field({ label, children, hint }) {
    return (
        <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-text">{label}</span>

            {children}

            {hint && <small className="text-xs text-text-soft">{hint}</small>}
        </label>
    );
}

export function PaginationList({ items, pageSize = 8, children }) {
    const [shown, setShown] = useState(pageSize);

    const visible = useMemo(() => items.slice(0, shown), [items, shown]);

    return (
        <>
            {children(visible)}

            <LoadMore
                shown={visible.length}
                total={items.length}
                onClick={() => setShown((current) => current + pageSize)}
            />
        </>
    );
}

export function ActionLink({ href, children }) {
    return (
        <Link
            href={href}
            className="inline-flex items-center gap-1 text-sm font-medium text-gold transition-colors hover:text-on-gold-soft"
        >
            {children}
            <ChevronLeft size={14} />
        </Link>
    );
}

export function EmptyState({ title, description }) {
    return (
        <div className="flex flex-col items-center justify-center gap-3 px-5 py-12 text-center">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-bg-soft text-3xl text-text-soft">
                ∅
            </div>

            <b className="text-base text-text">{title}</b>

            <p className="max-w-sm text-sm leading-7 text-text-soft">
                {description}
            </p>
        </div>
    );
}
