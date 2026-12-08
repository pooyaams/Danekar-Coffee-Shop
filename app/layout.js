import "./globals.css";
import {ThemeProvider} from "@/context/ThemeContext";
import {Toaster} from "sonner";
import AuthProvider from "@/context/AuthContext";
import QueryProvider from "@/context/QueryProvider";

export default function RootLayout({children}) {
    return (
        <html
            lang="fa-IR"
            dir={"rtl"}
            className={"dark"}
        >
        <body className="bg-bg text-text min-h-screen transition-colors duration-300">
            <QueryProvider>
                <AuthProvider>
                    <ThemeProvider>
                        {children}
                    </ThemeProvider>
                </AuthProvider>
            </QueryProvider>

            <Toaster
                position="top-center"
                dir="rtl"
                toastOptions={{
                    classNames: {
                        toast: "!bg-surface !border !border-border !text-text !rounded-2xl",
                        title: "!text-text !font-bold",
                        description: "!text-text-soft",
                        success: "!border-green",
                        error: "!border-rust",
                    },
                }}
            />
        </body>
        </html>
    );
}

export const metadata = {
    // metadataBase: new URL("https://danehkar.ir"),

    title: {
        default: "دانه‌کار | فروشگاه تخصصی قهوه",
        template: "%s | دانه‌کار",
    },
    description:
        "خرید آنلاین قهوه تک‌مبدأ و ترکیبی، تازه‌برشته‌شده و ارسال سریع به سراسر ایران. دانه‌کار، فروشگاه تخصصی قهوه.",

    keywords: ["خرید قهوه", "قهوه تک‌مبدأ", "قهوه اسپرسو", "فروشگاه قهوه آنلاین", "دانه قهوه", "قهوه تازه رست"],

    authors: [{name: "پویا امیرصادقی"}],
    creator: "پویا امیرصادقی",
    publisher: "پویا امیرصادقی",

    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
        },
    },

    alternates: {
        canonical: "/",
        languages: {
            "fa-IR": "/",
        },
    },

    icons: {
        icon: [
            {url: "/images/favicon.ico", sizes: "any"},
            {url: "/images/icon.svg", type: "image/svg+xml"},
            {url: "/images/icon-32.png", sizes: "32x32", type: "image/png"},
            {url: "/images/icon-16.png", sizes: "16x16", type: "image/png"},
        ],
        apple: "/images/apple-touch-icon.png",
    },
    manifest: "/images/site.webmanifest",
};

export const viewport = {
    themeColor: [
        {media: "(prefers-color-scheme: light)", color: "#EEEAE0"},
        {media: "(prefers-color-scheme: dark)", color: "#161310"},
    ],
    width: "device-width",
    initialScale: 1,
};