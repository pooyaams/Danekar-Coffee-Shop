export const fetchWishlist = async ({ pageParam, signal }) => {
    const params = new URLSearchParams();

    if (pageParam) {
        params.set("page", String(pageParam));
    }

    const response = await fetch(`/api/wish?${params}`, {
        signal,
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "خطا در دریافت علاقه‌مندی‌ها");
    }

    return data;
};
