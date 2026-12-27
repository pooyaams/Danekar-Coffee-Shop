import AdminNavigation from "@/components/templates/admin-panel/AdminNavigation";

export default function AdminLayout({ children }) {
    return (
        <div className="min-h-screen bg-bg text-text">
            <AdminNavigation />

            <div className="lg:pr-72">
                <main>
                    {children}
                </main>
            </div>
        </div>
    );
}