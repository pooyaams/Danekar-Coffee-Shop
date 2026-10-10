import ShopHeader from "@/components/modules/ShopHeader";
import Footer from "@/components/modules/Footer";

export default function ShopLayout({children}) {
    return (
        <div>
            <ShopHeader />

            {children}

            <Footer />
        </div>
    );
}
