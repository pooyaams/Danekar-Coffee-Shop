
import ProductDetail from "@/components/templates/productDetail/ProductDetail";
import RelatedProducts from "@/components/templates/productDetail/RelatedProducts";
import ProductDetailTabs from "@/components/templates/productDetail/ProductDetailTabs";
import Breadcrumb from "@/components/modules/BreadCrumb";
import Product from "@/models/product";
import { getProductsWithUserStats } from "@/lib/products";
import { connectToDB } from "@/lib/mongodb";

export default async function ProductDetailPage({ params }) {
    const { slug } = await params;

    await connectToDB();

    let product = await Product.findOne({ slug })
        .populate({
            path: "categoryRef",
            select: "name slug productType requiresGrind isActive sortOrder",
        })
        .lean();

    if (!product) {
        return null;
    }

    product = JSON.parse(JSON.stringify(product));

    product = (await getProductsWithUserStats([product]))[0];

    const categoryName = product.categoryRef?.name || product.category;
    const categorySlug = product.categoryRef?.slug || product.category;

    return (
        <div className="min-h-screen bg-bg text-text transition-colors duration-300">
            <Breadcrumb
                items={[
                    { label: "فروشگاه", href: "/shop" },
                    {
                        label: categoryName,
                        href: `/shop?category=${encodeURIComponent(categorySlug)}`,
                    },
                    { label: product.name, href: "#" },
                ]}
            />

            <ProductDetail product={product} />

            <ProductDetailTabs product={product} />

            <RelatedProducts />
        </div>
    );
}
