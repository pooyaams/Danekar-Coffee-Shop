import ProductDetail from "@/components/templates/productDetail/ProductDetail";
import RelatedProducts from "@/components/templates/productDetail/RelatedProducts";
import ProductDetailTabs from "@/components/templates/productDetail/ProductDetailTabs";
import Breadcrumb from "@/components/modules/BreadCrumb";
import Product from "@/models/product";
import {getProductsWithUserStats} from "@/lib/products";
import {connectToDB} from "@/lib/mongodb";

export default async function ProductDetailPage({params}) {

    const {slug} = await params;

    await connectToDB()

    let product = await Product.findOne({slug}).lean();

    product = JSON.parse(JSON.stringify(product));

    product = (await getProductsWithUserStats([product]))[0];

    return (
        <div className="bg-bg text-text min-h-screen transition-colors duration-300">

            <Breadcrumb items={[
                {label: "فروشگاه", href: "/shop"},
                {label: product.category, href: `/shop?category=${product.category}`},
                {label: product.name, href: "#"},
            ]}/>

            <ProductDetail product={product} />

            <ProductDetailTabs product={product} />

            <RelatedProducts/>
        </div>
    );
}