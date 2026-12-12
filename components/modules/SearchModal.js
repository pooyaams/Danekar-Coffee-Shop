"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
    Search,
    X,
    Clock,
    TrendingUp,
    FileText,
} from "lucide-react";

import {
    RECENT_KEY,
    MAX_RECENT,
    MIN_SEARCH_LENGTH,
    POPULAR,
} from "@/lib/constants";

import { toToman } from "@/lib/utils";
import useDebounce from "@/hooks/useDebounce";

const EMPTY_RESULTS = {
    products: [],
    articles: [],
};

export default function SearchModal({ open, onClose }) {
    const [mounted, setMounted] = useState(false);
    const [query, setQuery] = useState("");
    const [recent, setRecent] = useState([]);

    const [results, setResults] = useState(EMPTY_RESULTS);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    const inputRef = useRef(null);

    const term = query.trim();
    const canSearch = term.length >= MIN_SEARCH_LENGTH;

    const debouncedTerm = useDebounce(term, 300);

    // بررسی آماده بودن کامپوننت برای استفاده از Portal
    useEffect(() => {
        setMounted(true);
    }, []);

    // مدیریت باز و بسته شدن مودال
    useEffect(() => {
        if (!open) {
            setQuery("");
            setResults(EMPTY_RESULTS);
            setError("");
            setLoading(false);
            return;
        }

        try {
            const stored = JSON.parse(
                localStorage.getItem(RECENT_KEY) || "[]"
            );

            setRecent(Array.isArray(stored) ? stored : []);
        } catch {
            setRecent([]);
        }

        document.body.classList.add("overflow-hidden");

        const focusTimer = setTimeout(
            () => inputRef.current?.focus(),
            50
        );

        function handleKeyDown(event) {
            if (event.key === "Escape") {
                onClose();
            }
        }

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            clearTimeout(focusTimer);
            document.body.classList.remove("overflow-hidden");
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open, onClose]);

    // دریافت نتایج جستجو از API
    useEffect(() => {
        if (!open || !canSearch) {
            setResults(EMPTY_RESULTS);
            setLoading(false);
            setError("");
            return;
        }

        // تا پایان Debounce درخواست ارسال نمی‌شود.
        if (term !== debouncedTerm) {
            setResults(EMPTY_RESULTS);
            setLoading(true);
            setError("");
            return;
        }

        const controller = new AbortController();

        async function fetchResults() {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(
                    `/api/search?q=${encodeURIComponent(debouncedTerm)}`,
                    {
                        signal: controller.signal,
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "خطا در دریافت نتایج جستجو."
                    );
                }

                setResults({
                    products: Array.isArray(data.products)
                        ? data.products
                        : [],
                    articles: Array.isArray(data.articles)
                        ? data.articles
                        : [],
                });
            } catch (error) {
                if (error.name === "AbortError") return;

                setError(
                    error.message || "خطا در ارتباط با سرور."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchResults();

        return () => {
            controller.abort();
        };
    }, [
        open,
        canSearch,
        term,
        debouncedTerm,
        retryCount,
    ]);

    // ذخیره عبارت در تاریخچه جستجو
    function saveRecent(term) {
        const next = [
            term,
            ...recent.filter((item) => item !== term),
        ].slice(0, MAX_RECENT);

        setRecent(next);

        try {
            localStorage.setItem(
                RECENT_KEY,
                JSON.stringify(next)
            );
        } catch {
            // ذخیره تاریخچه اختیاری است.
        }
    }

    // پاک کردن تاریخچه
    function clearRecent() {
        setRecent([]);

        try {
            localStorage.removeItem(RECENT_KEY);
        } catch {
            // نادیده گرفته می‌شود.
        }
    }

    // ثبت جستجو با Enter
    function handleSubmit(event) {
        event.preventDefault();

        if (!canSearch) return;

        saveRecent(term);
    }

    // تلاش مجدد برای دریافت نتایج
    function handleRetry() {
        setRetryCount((count) => count + 1);
    }

    if (!open || !mounted) return null;

    const hasResults =
        results.products.length > 0 ||
        results.articles.length > 0;

    return createPortal(
        <div
            className="fixed inset-0 z-100"
            role="dialog"
            aria-modal="true"
            aria-label="جستجو"
        >
            {/* پس‌زمینه */}
            <div
                onClick={onClose}
                className="absolute inset-0 bg-espresso/50 backdrop-blur-sm"
            />

            {/* بدنه مودال */}
            <div className="relative flex h-full flex-col overflow-hidden bg-bg sm:mx-auto sm:mt-[10vh] sm:h-auto sm:max-h-[78vh] sm:max-w-2xl sm:rounded-3xl sm:border sm:border-border sm:bg-surface sm:shadow-2xl">

                {/* نوار جستجو */}
                <form
                    onSubmit={handleSubmit}
                    className="flex h-16 shrink-0 items-center gap-3 border-b border-border px-4 sm:px-5"
                >
                    <Search
                        size={19}
                        className="shrink-0 text-text-soft"
                    />

                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(event) =>
                            setQuery(event.target.value)
                        }
                        placeholder="جستجوی قهوه، تجهیزات و مقاله‌ها..."
                        className="min-w-0 flex-1 bg-transparent text-base text-text outline-none placeholder:text-text-soft"
                    />

                    {query && (
                        <button
                            type="button"
                            onClick={() => {
                                setQuery("");
                                inputRef.current?.focus();
                            }}
                            aria-label="پاک کردن عبارت"
                            className="rounded-full p-1 text-text-soft hover:text-text"
                        >
                            <X size={17} />
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={onClose}
                        className="shrink-0 rounded-lg border border-border bg-bg-soft px-3 py-1.5 text-xs font-bold text-text-soft hover:text-text"
                    >
                        بستن
                    </button>
                </form>

                {/* محتوای مودال */}
                <div className="flex-1 space-y-6 overflow-y-auto p-4 sm:p-5">

                    {/* حالت اولیه */}
                    {!term ? (
                        <>
                            {/* جستجوهای اخیر */}
                            {recent.length > 0 && (
                                <section>
                                    <div className="mb-3 flex items-center justify-between">
                                        <h3 className="text-xs font-bold text-text-soft">
                                            جستجوهای اخیر
                                        </h3>

                                        <button
                                            type="button"
                                            onClick={clearRecent}
                                            className="text-xs font-semibold text-text-soft hover:text-text"
                                        >
                                            پاک کردن
                                        </button>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        {recent.map((item) => (
                                            <button
                                                key={item}
                                                type="button"
                                                onClick={() => setQuery(item)}
                                                className="flex items-center gap-1.5 rounded-full border border-border bg-bg-soft px-3.5 py-1.5 text-xs font-semibold text-text transition hover:bg-gold-soft-light hover:text-on-gold-soft"
                                            >
                                                <Clock size={13} />
                                                {item}
                                            </button>
                                        ))}
                                    </div>
                                </section>
                            )}

                            {/* جستجوهای پرطرفدار */}
                            <section>
                                <h3 className="mb-3 text-xs font-bold text-text-soft">
                                    پرطرفدارها
                                </h3>

                                <div className="flex flex-wrap gap-2">
                                    {POPULAR.map((item) => (
                                        <button
                                            key={item}
                                            type="button"
                                            onClick={() => setQuery(item)}
                                            className="flex items-center gap-1.5 rounded-full border border-border bg-bg-soft px-3.5 py-1.5 text-xs font-semibold text-text transition hover:bg-gold-soft-light hover:text-on-gold-soft"
                                        >
                                            <TrendingUp size={13} />
                                            {item}
                                        </button>
                                    ))}
                                </div>
                            </section>
                        </>
                    ) : !canSearch ? (
                        /* کمتر از حداقل کاراکتر */
                        <div className="py-10 text-center">
                            <p className="text-sm text-text-soft">
                                برای جستجو حداقل ۳ کاراکتر وارد کنید.
                            </p>
                        </div>
                    ) : loading ? (
                        /* وضعیت بارگذاری */
                        <div className="py-10 text-center">
                            <p className="text-sm text-text-soft">
                                در حال جستجو...
                            </p>
                        </div>
                    ) : error ? (
                        /* خطا */
                        <div className="py-10 text-center">
                            <p className="text-sm text-red-500">
                                {error}
                            </p>

                            <button
                                type="button"
                                onClick={handleRetry}
                                className="mt-4 rounded-full border border-border px-5 py-2 text-xs font-bold text-text"
                            >
                                تلاش مجدد
                            </button>
                        </div>
                    ) : hasResults ? (
                        <>
                            {/* نتایج محصولات */}
                            {results.products.length > 0 && (
                                <section>
                                    <h3 className="mb-3 text-xs font-bold text-text-soft">
                                        محصولات
                                    </h3>

                                    <div className="space-y-1">
                                        {results.products.map((product) => (
                                            <Link
                                                key={product.slug}
                                                href={`/product/${product.slug}`}
                                                onClick={() => {
                                                    saveRecent(term);
                                                    onClose();
                                                }}
                                                className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-bg-soft"
                                            >
                                                {product.image ? (
                                                    <Image
                                                        src={product.image}
                                                        alt={product.name}
                                                        width={48}
                                                        height={48}
                                                        className="h-12 w-12 shrink-0 rounded-xl object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-bg-soft">
                                                        <Search
                                                            size={18}
                                                            className="text-text-soft"
                                                        />
                                                    </div>
                                                )}

                                                <div className="min-w-0 flex-1">
                                                    <div className="truncate text-sm font-bold text-text">
                                                        {product.name}
                                                    </div>

                                                    <div className="mt-0.5 text-xs text-text-soft">
                                                        {product.category}
                                                    </div>
                                                </div>

                                                <span className="shrink-0 text-xs font-bold text-text">
                                                    {product.price != null
                                                        ? toToman(product.price)
                                                        : "نامشخص"}
                                                </span>
                                            </Link>
                                        ))}
                                    </div>

                                    <Link
                                        href={`/shop?search=${encodeURIComponent(term)}`}
                                        onClick={() => {
                                            saveRecent(term);
                                            onClose();
                                        }}
                                        className="mt-3 block rounded-xl border border-border px-4 py-3 text-center text-xs font-bold text-text transition hover:bg-bg-soft"
                                    >
                                        مشاهده همه محصولات
                                    </Link>
                                </section>
                            )}

                            {/* نتایج مقاله‌ها */}
                            {results.articles.length > 0 && (
                                <section>
                                    <h3 className="mb-3 text-xs font-bold text-text-soft">
                                        مقاله‌ها
                                    </h3>

                                    <div className="space-y-1">
                                        {results.articles.map((article) => (
                                            <Link
                                                key={article.slug}
                                                href={`/articles/${article.slug}`}
                                                onClick={() => {
                                                    saveRecent(term);
                                                    onClose();
                                                }}
                                                className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-bg-soft"
                                            >
                                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gold-soft-light">
                                                    <FileText
                                                        size={18}
                                                        className="text-on-gold-soft"
                                                    />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <div className="truncate text-sm font-bold text-text">
                                                        {article.title}
                                                    </div>

                                                    <div className="mt-0.5 text-xs text-text-soft">
                                                        {article.category}
                                                    </div>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                </section>
                            )}
                        </>
                    ) : (
                        /* بدون نتیجه */
                        <div className="flex flex-col items-center py-10 text-center">
                            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gold-soft-light">
                                <Search
                                    size={20}
                                    className="text-on-gold-soft"
                                />
                            </div>

                            <h3 className="text-sm font-bold text-text">
                                نتیجه‌ای برای «{term}» پیدا نشد
                            </h3>

                            <p className="mt-1.5 max-w-xs text-xs leading-6 text-text-soft">
                                املای عبارت را بررسی کنید یا از
                                جستجوهای پرطرفدار استفاده کنید.
                            </p>

                            <button
                                type="button"
                                onClick={() => setQuery("")}
                                className="mt-5 rounded-full border border-border px-5 py-2 text-xs font-bold text-text"
                            >
                                پاک کردن جستجو
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>,
        document.body
    );
}
