"use client";

import { useState } from "react";

import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";

export default function AdminNavigation() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const openSidebar = () => {
        setIsSidebarOpen(true);
    };

    const closeSidebar = () => {
        setIsSidebarOpen(false);
    };

    return (
        <>
            <AdminHeader onOpenSidebar={openSidebar} />

            <AdminSidebar
                isOpen={isSidebarOpen}
                onClose={closeSidebar}
            />
        </>
    );
}
