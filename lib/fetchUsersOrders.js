export async function fetchUserOrders({pageParam, queryKey, signal}) {
    const [, status] = queryKey;

    const params = new URLSearchParams();

    params.set("status", status);

    if (pageParam) {
        params.set("cursor", pageParam);
    }

    const response = await fetch(
        `/api/order?${params.toString()}`,
        {
            method: "GET",
            cache: "no-store",
            signal,
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.error?.message ||
            "دریافت سفارش‌ها با خطا مواجه شد."
        );
    }

    return result.data;
}
