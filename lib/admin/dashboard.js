export function getSevenDaysRange() {
    const now = new Date();

    const tehranDate = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Tehran",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(now);

    const dateParts = Object.fromEntries(
        tehranDate
            .filter((part) => part.type !== "literal")
            .map((part) => [part.type, Number(part.value)])
    );

    const todayStart = new Date(
        Date.UTC(
            dateParts.year,
            dateParts.month - 1,
            dateParts.day,
            -3,
            -30
        )
    );

    const startDate = new Date(
        todayStart.getTime() - 6 * 24 * 60 * 60 * 1000
    );

    return { startDate, now };
}

export function formatPersianDate(date) {
    if (!date) return "—";

    return new Intl.DateTimeFormat("fa-IR", {
        timeZone: "Asia/Tehran",
        calendar: "persian",
        year: "numeric",
        month: "long",
        day: "numeric",
    }).format(new Date(date));
}

export function formatPersianChartDate(date) {
    if (!date) return "—";

    return new Intl.DateTimeFormat("fa-IR", {
        timeZone: "Asia/Tehran",
        calendar: "persian",
        month: "long",
        day: "numeric",
    }).format(new Date(date));
}