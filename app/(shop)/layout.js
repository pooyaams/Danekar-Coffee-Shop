import MainHeader from "@/components/modules/MainHeader";
import Footer from "@/components/modules/Footer";

export default function ShopLayout({children}) {
    return (
        <div>
            <MainHeader />

            {children}

            <Footer />
        </div>
    );
}
