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