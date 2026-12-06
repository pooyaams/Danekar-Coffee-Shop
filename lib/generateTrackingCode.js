import { randomInt } from "crypto";

export function generateTrackingCode() {
    return randomInt(0, 100_000_000)
        .toString()
        .padStart(8, "0");
}