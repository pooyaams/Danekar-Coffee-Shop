import CartBody from "@/components/templates/cart/CartBody";
import {getCurrentUser} from "@/lib/auth";
import {getCart} from "@/lib/cart";
import {connectToDB} from "@/lib/mongodb";
import Product from "@/models/product";
import {toToman} from "@/lib/utils";
import CartHeader from "@/components/templates/cart/CartHeader";

export default async function CartPage() {

    const userId = (await getCurrentUser())?.userId;
    const cart = await getCart(userId);

    await connectToDB();
    const suggestProducts = await Product.find().limit(4).lean();

    return (
        <div className="bg-bg text-text min-h-screen transition-colors duration-300">

            <CartHeader/>

            <CartBody cart={JSON.parse(JSON.stringify(cart))}/>

            {/* ================= پیشنهاد محصولات ================= */}
            <section className="max-w-7xl mx-auto px-5 md:px-8 pb-20">
                <h2 className="text-xl md:text-2xl font-extrabold mb-6 text-text">شاید به این محصولات علاقه داشته باشید</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                     {suggestProducts.map((product) => {
                         return (
                             <div key={product.id} className="rounded-2xl overflow-hidden bg-surface border border-border">
                                 <img src={product.img} alt={product.name} width={400} height={300} className="w-full h-32 md:h-40 object-cover" />
                                 <div className="p-3">
                                     <div className="text-sm font-bold leading-snug text-text">{product.name}</div>
                                     <div className="text-sm font-extrabold mt-1.5 text-text">{toToman(product.minPrice)}</div>
                                 </div>
                             </div>
                         );
                     })}
                </div>
            </section>
        </div>
    );
}

// export const metadata = {
//     title: "سبد خرید"
// }