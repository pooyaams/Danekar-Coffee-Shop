import MainHeader from "@/components/modules/MainHeader";
import Footer from "@/components/modules/Footer";
import { getCartItemsCount } from "@/lib/cart";
import { CartProvider } from "@/context/CartContext";

export default async function ShopLayout({ children }) {
    const cartCount = await getCartItemsCount();

    return (
        <CartProvider initialCartCount={cartCount}>
            <div>
                <MainHeader cartCount={cartCount} />

                {children}

                <Footer />
            </div>
        </CartProvider>
    );
}
