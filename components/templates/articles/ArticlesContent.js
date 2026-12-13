"use client"

import {useState} from "react";
import {ARTICLE_CATEGORIES} from "@/lib/constants";
import ArticleCard from "@/components/templates/articles/ArticleCard";
import {useInfiniteQuery} from "@tanstack/react-query";
import {fetchArticles} from "@/lib/articles";
import {useRouter, useSearchParams} from "next/navigation";
import {X} from "lucide-react";

function ArticlesContent() {
    const [activeCategory, setActiveCategory] = useState("همه");

    const router = useRouter();
    const searchParams = useSearchParams();

    const search = searchParams.get("search")?.trim() || "";

    function clearSearch() {
        router.replace("/articles", { scroll: false });
    }

    function selectCategory(cat) {
        setActiveCategory(cat);
    }

    const filters = {
        category: activeCategory ===  "همه" ? "" : activeCategory,
    }

    const {
        data,
        isPending,
        isError,
        error,
        refetch,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useInfiniteQuery({
        queryKey: ["articles", filters, search],
        queryFn: fetchArticles,
        initialPageParam: 1,
        getNextPageParam: (lastPage) =>
            lastPage.pagination.hasMore
                ? lastPage.pagination.page + 1
                : undefined,
    });

    const items = data?.pages.flatMap((page) => page.articles) || [];

    return (
        <section className="max-w-7xl mx-auto px-5 md:px-8 pt-10">
            <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-1">
                {ARTICLE_CATEGORIES.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => selectCategory(cat)}
                        className={
                            cat === activeCategory
                                ? "whitespace-nowrap text-sm font-semibold px-4 py-2 rounded-full transition bg-text text-bg"
                                : "whitespace-nowrap text-sm font-semibold px-4 py-2 rounded-full transition bg-bg-soft text-text-soft border border-border"
                        }
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {search.length >= 3 && (
                <div className="flex items-center justify-between gap-3 mb-5 rounded-xl border border-border bg-surface px-4 py-3">
                    <p className="text-sm text-text-soft">
                        نتایج جست‌وجو برای:
                        <span className="font-bold text-text mr-1">
                                    {search}
                                </span>
                    </p>

                    <button
                        type="button"
                        onClick={clearSearch}
                        className="flex items-center gap-1 text-xs font-bold text-text-soft hover:text-text"
                    >
                        <X size={14} />
                    </button>
                </div>
            )}

            {isPending ? (
                <div className="text-center py-20 text-sm text-text-soft">
                    در حال دریافت مقالات...
                </div>
            ) : isError ? (
                <div className="text-center py-20">
                    <p className="text-sm text-text-soft">
                        {error.message}
                    </p>

                    <button
                        type="button"
                        onClick={() => refetch()}
                        className="mt-3 text-xs font-bold underline text-text"
                    >
                        تلاش مجدد
                    </button>
                </div>
            ) : (
                <>

                    {items.length === 0 ? (
                        <div className="text-center py-20">
                            <p className="text-sm text-text-soft">مقاله‌ای در این دسته‌بندی پیدا نشد.</p>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-3 gap-6 mb-8">
                            {items.map((article) => (
                                <ArticleCard key={article._id} article={article}/>
                            ))}
                        </div>
                    )}

                    {hasNextPage && (
                        <div className="flex justify-center mb-8">
                            <button
                                type="button"
                                onClick={() => fetchNextPage()}
                                disabled={isFetchingNextPage}
                                className="px-6 py-3 rounded-full bg-surface border border-border text-sm font-bold text-text disabled:opacity-50"
                            >
                                {isFetchingNextPage
                                    ? "در حال دریافت..."
                                    : "نمایش مقالات بیشتر"}
                            </button>
                        </div>
                    )}
                </>
            )}
        </section>
    );
}

export default ArticlesContent;