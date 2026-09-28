"use client";

import {createContext, useContext, useEffect, useLayoutEffect, useState} from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState("dark");

    useLayoutEffect(() => {
        const savedTheme = localStorage.getItem("theme") || "dark";

        setTheme(savedTheme);

        document.documentElement.classList.toggle(
            "dark",
            savedTheme === "dark"
        );

        localStorage.setItem("theme", savedTheme);
    }, []);

    const toggleTheme = () => {
        setTheme((currentTheme) => {
            const newTheme = currentTheme === "dark" ? "light" : "dark";

            document.documentElement.classList.toggle(
                "dark",
                newTheme === "dark"
            );

            localStorage.setItem("theme", newTheme);

            return newTheme;
        });
    };

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    return useContext(ThemeContext);
}