"use client"
import React, {createContext, useCallback, useContext, useEffect, useState} from 'react';
import {toast} from "sonner";
import {useRouter} from "next/navigation";

export const AuthContext = createContext(null);

function AuthProvider({children}) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const router = useRouter();

    const fetchUser = useCallback(async () => {
        try {
            const res = await fetch("/api/auth/me", {cache: "no-store"});

            if (!res.ok) {
                setUser(null);
                return null;
            }

            const data = await res.json();

            setUser(data.user);
            return data.user;
        } catch (err) {
            console.error("Get current user error:", err);
            setUser(null);
            return null;
        }
    }, []);

    useEffect(() => {
        async function initializeAuth() {
            try {
                await fetchUser();
            } finally {
                setIsLoading(false);
            }
        }

        initializeAuth();
    }, [fetchUser]);

    const logout = useCallback(async () => {
        const res = await fetch("/api/auth/logout", {method: "POST", cache: "no-store"});

        if (res.ok) {
            toast.success("با موفقیت از حساب خود خارج شدید.")
            setUser(null);
            return router.push("/");
        }else {
            toast.error("خطا رد خروج از حساب کاربری");
            return false;
        }
    }, [])

    const isAuthenticated = Boolean(user);

    return (
        <AuthContext.Provider value={{user, isLoading, isAuthenticated, fetchUser, logout}}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used within AuthProvider");
    }

    return context;
}

export default AuthProvider;