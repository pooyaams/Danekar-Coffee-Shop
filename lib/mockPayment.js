export async function createMockPayment({ attemptId, baseUrl }) {
    if (
        process.env.NODE_ENV === "production" ||
        process.env.MOCK_PAYMENTS_ENABLED !== "true"
    ) {
        throw new Error("Mock payment is disabled.");
    }

    if (!attemptId || !baseUrl) {
        throw new Error("attemptId and baseUrl are required.");
    }

    const paymentUrl = new URL(
        `/mock-payment/${encodeURIComponent(attemptId)}`,
        baseUrl
    ).toString();

    return {
        paymentUrl,
        authority: `MOCK-${attemptId}`,
    };
}
