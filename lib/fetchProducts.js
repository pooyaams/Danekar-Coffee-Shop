
import { MAX_PRICE } from "@/lib/constants";

export async function fetchProducts({ pageParam, queryKey }) {
    const [, filters, search] = queryKey;
    const params = new URLSearchParams();

    params.set("page", String(pageParam));

    if (search.length >= 3) {
        params.set("search", search);
    }

    if (filters.categories.length) {
        params.set("categories", filters.categories.join(","));
    }

    if (filters.roasts.length) {
        params.set("roasts", filters.roasts.join(","));
    }

    if (filters.processes.length) {
        params.set("processes", filters.processes.join(","));
    }

    if (filters.maxPrice < MAX_PRICE) {
        params.set("maxPrice", String(filters.maxPrice));
    }

    if (filters.minRating > 0) {
        params.set("minRating", String(filters.minRating));
    }

    const sort = filters.sort === "cheap" ? "cheapest" : filters.sort;
    params.set("sort", sort);

    const response = await fetch(`/api/product?${params.toString()}`);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "خطا در دریافت محصولات");
    }

    return data;
}
