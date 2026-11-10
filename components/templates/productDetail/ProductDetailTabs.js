"use client"

import React, {useState} from 'react';
import ProductDescription from "@/components/templates/productDetail/ProductDescription";
import ProductInfo from "@/components/templates/productDetail/ProductInfo";
import ProductReviews from "@/components/templates/productDetail/ProductReviews";

function ProductDetailTabs({product}) {
    const [activeTab, setActiveTab] = useState("desc");

    const TABS = [
        { id: "desc", label: "توضیحات" },
        { id: "specs", label: "مشخصات فنی" },
        { id: "reviews", label: `نظرات (${(product.ratingCount).toLocaleString("fa-IR")})` },
    ];
    return (
        <section className="max-w-7xl mx-auto px-5 md:px-8 pb-16">
            <div className="flex items-center gap-6 border-b border-border overflow-x-auto">
                {TABS.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`whitespace-nowrap pb-3 text-sm font-bold border-b-2 ${
                            activeTab === tab.id ? "border-gold text-text" : "border-transparent text-text-soft"
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* توضیحات */}
            {activeTab === "desc" && (
                <ProductDescription description={product.description}/>
            )}

            {/* مشخصات */}
            {activeTab === "specs" && (
                <ProductInfo details={product.details} />
            )}

            {/* نظرات */}
            {activeTab === "reviews" && (
                <ProductReviews product={product}/>
            )}
        </section>
    );
}

export default ProductDetailTabs;