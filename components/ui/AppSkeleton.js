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
            baseColor={theme === "dark" ? "#252525" : "#EAE7E1"}
            highlightColor={theme === "dark" ? "#383838" : "#F7F5F0"}
        />
    );
}