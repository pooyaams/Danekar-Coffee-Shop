import AccountSidebar from "@/components/modules/AccountSidebar";

export default function AccountLayout({children}) {

    return (
        <div className="max-w-7xl mx-auto min-h-screen px-5 md:px-8 py-8 grid md:grid-cols-[260px_1fr] gap-6 md:gap-8 items-start">
            <AccountSidebar/>

            <section className="min-w-0">{children}</section>
        </div>
    );
}
