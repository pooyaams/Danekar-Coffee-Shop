import React from 'react';
import {
    ArrowLeft
} from "lucide-react";
import ProductCard from "@/components/modules/ProductCard";
import {connectToDB} from "@/lib/mongodb";
import Product from "@/models/product";
import {getLastProducts, getProductsWithUserStats} from "@/lib/products";

async function Products() {

    const lastProducts = await getLastProducts();

    const showingProducts = await getProductsWithUserStats(lastProducts);

    return (
        <section id="shop" className="max-w-7xl mx-auto px-5 md:px-8 py-10">
            <div className="flex items-end justify-between mb-6 flex-wrap gap-3">
                <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-gold">فروشگاه</span>
                    <h2 className="text-2xl md:text-3xl font-extrabold mt-1 text-text">محصولات پیشنهادی</h2>
                </div>
                <a href="#" className="text-sm font-semibold flex items-center gap-1 text-text-soft">
                    مشاهده همه
                    <ArrowLeft size={14}/>
                </a>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                {showingProducts.map((product) => {
                    return (<ProductCard product={product} key={product._id} />);
                })}
            </div>
        </section>
    );
}

export default Products;