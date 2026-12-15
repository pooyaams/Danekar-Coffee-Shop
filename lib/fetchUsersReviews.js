export const fetchUsersReviews = async ({ pageParam, signal }) => {
    const response = await fetch(
        `/api/reviews/account?page=${pageParam}`,
        { signal }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "خطا در دریافت نظرات");
    }

    return data;
};