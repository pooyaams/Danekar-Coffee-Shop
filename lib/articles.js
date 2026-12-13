
export async function fetchArticles({ pageParam, queryKey, signal }) {
    const [, filters, search] = queryKey;

    const params = new URLSearchParams();

    params.set("page", String(pageParam));

    if (search.length >= 3) {
        params.set("search", search);
    }

    if (filters.category) {
        params.set("category", filters.category);
    }

    const response = await fetch(
        `/api/article?${params.toString()}`,
        { signal }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "خطا در دریافت مقالات"
        );
    }

    return data;
}
