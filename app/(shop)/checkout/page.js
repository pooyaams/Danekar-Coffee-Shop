import CheckoutContent from "@/components/templates/checkout/CheckoutContent";
import {redirect} from "next/navigation";
import {getCart} from "@/lib/cart";
import {getCurrentUser} from "@/lib/auth";

export default async function CheckoutPage({ searchParams }) {

    const { items } = await getCart();

    const params = await searchParams;
    const couponCode = params?.coupon ?? "";

    if (!items.length) {
        redirect("/cart");
    }

    return (
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-8">
            <CheckoutContent
                initialCartItems={JSON.parse(JSON.stringify(items))}
                couponCode={couponCode}
            />
        </div>
    );
}