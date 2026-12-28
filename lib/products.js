
import Product from "@/models/product";
import Category from "@/models/category";
import { connectToDB } from "@/lib/mongodb";
import Wishlist from "@/models/wishlist";
import { getCurrentUser } from "@/lib/auth";
import { MAX_PRICE } from "@/lib/constants";

export async function getLastProducts(limit = 6) {
    await connectToDB();

    const products = await Product.find({
        isFeatured: false,
    })
        .populate({
            path: "categoryRef",
            model: Category,
            select: "name slug productType requiresGrind isActive",
        })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();

    return products || [];
}

export async function getProductsWithUserStats(products) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return products.map((product) => ({
                ...product,
                isWished: false,
            }));
        }

        const wishlist = await Wishlist.findOne({
            user: user.userId,
        })
            .select("products")
            .lean();

        const wishlistIds = new Set(
            wishlist?.products.map((id) => id.toString()) || []
        );

        return products.map((product) => ({
            ...product,
            isWished: wishlistIds.has(product._id.toString()),
        }));

    } catch (error) {
        console.error("getProductsWithUserStats error:", error);

        return products.map((product) => ({
            ...product,
            isWished: false,
        }));
    }
}
