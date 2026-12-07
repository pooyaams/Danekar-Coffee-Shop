
import { redirect } from "next/navigation";

import CheckoutContent from "@/components/templates/checkout/CheckoutContent";
import { getCart } from "@/lib/cart";

export default async function CheckoutPage({ searchParams }) {
    const { items } = await getCart();

    const validItems = items.filter((item) => item.isValid);

    if (validItems.length === 0) {
        redirect("/cart");
    }

    const params = await searchParams;
    const couponCode = params?.coupon ?? "";

    return (
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-8">
            <CheckoutContent
                initialCartItems={JSON.parse(JSON.stringify(items))}
                couponCode={couponCode}
            />
        </div>
    );
}
