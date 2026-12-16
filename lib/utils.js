export function toToman(p) {
    return p?.toLocaleString("fa-IR") + " تومان";
}

export function getPasswordScore(value) {
    let score = 0;
    if (value.length >= 8) score++;
    if (/[A-Z]/.test(value) && /[0-9]/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;
    return score;
}

export function formatRelativeDate(date) {
    const targetDate = new Date(date);

    if (Number.isNaN(targetDate.getTime())) {
        return "تاریخ نامعتبر";
    }

    const today = new Date();

    const target = new Date(
        targetDate.getFullYear(),
        targetDate.getMonth(),
        targetDate.getDate()
    );

    const current = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
    );

    const diffDays = Math.round(
        (current.getTime() - target.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays < 0) {
        return "در آینده";
    }

    if (diffDays === 0) return "امروز";
    if (diffDays === 1) return "دیروز";

    if (diffDays < 7) {
        return `${diffDays} روز قبل`;
    }

    const weeks = Math.floor(diffDays / 7);

    if (weeks < 5) {
        return `${weeks} هفته قبل`;
    }

    const months =
        (current.getFullYear() - target.getFullYear()) * 12 +
        current.getMonth() -
        target.getMonth();

    if (months < 12) {
        return `${months} ماه قبل`;
    }

    const years = Math.floor(months / 12);

    return `${years} سال قبل`;
}

export function normalizeQuery(value) {
    return value
        .trim()
        .replace(/ي/g, "ی")
        .replace(/ك/g, "ک")
        .replace(/\s+/g, " ");
}

export function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function normalizeDigits(value) {
    return value
        .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
        .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

export async function generateTicketNumber() {
    return Math.floor(100000 + Math.random() * 900000);
}