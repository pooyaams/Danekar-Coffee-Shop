"use client";

import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useTheme } from "@/context/ThemeContext";

export default function AppSkeleton({width, height, count = 1, circle = false, className = ""}) {
    const { theme } = useTheme();

    return (
        <Skeleton
            width={width}
            height={height}
            count={count}
            circle={circle}
            className={className}
            baseColor={theme === "dark" ? "#334155" : "#e2e8f0"}
            highlightColor={theme === "dark" ? "#475569" : "#f8fafc"}
        />
    );
}