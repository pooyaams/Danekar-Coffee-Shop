import Product from "@/models/product";
import {connectToDB} from "@/lib/mongodb";
import Wishlist from "@/models/wishlist";
import {getCurrentUser} from "@/lib/auth";

export async function getLastProducts(limit = 6) {
    await connectToDB();

    const products = await Product.find({isFeatured: false}).sort({createdAt: -1}).limit(limit).lean()

    return products || [];
}

export async function getProductsWithUserStats(products) {

    let user;

    try {
        user = await getCurrentUser();
        if (!user) return products;
    } catch (err) {
        console.log(err);
        return products;
    }

    const wishlist = await Wishlist.find({user: user.userId}).lean();

    return products.map((product) => {
        const productId = product._id.toString();

        const isWished = wishlist?.some(
            (id) => id.toString() === productId
        ) ?? false;

        return {
            ...product,
            isWished,
        };
    });
}