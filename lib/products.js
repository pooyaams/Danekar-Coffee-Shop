import Product from "@/models/product";
import {connectToDB} from "@/lib/mongodb";
import Wishlist from "@/models/wishlist";
import {getCurrentUser} from "@/lib/auth";
import {MAX_PRICE} from "@/lib/constants";

export async function getLastProducts(limit = 6) {
    await connectToDB();

    const products = await Product.find({isFeatured: false}).sort({createdAt: -1}).limit(limit).lean()

    return products || [];
}

export async function getProductsWithUserStats(products) {

    let user;

    try {
        user = await getCurrentUser();
        if (!user) return products;
    } catch (err) {
        console.log(err);
        return products;
    }

    const wishlist = await Wishlist.find({user: user.userId}).lean();

    return products.map((product) => {
        const productId = product._id.toString();

        const isWished = wishlist?.some(
            (id) => id.toString() === productId
        ) ?? false;

        return {
            ...product,
            isWished,
        };
    });
}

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
