import {getCurrentUser} from "@/lib/auth";
import Order from "@/models/order";
import Wishlist from "@/models/wishlist";
import Reviews from "@/models/wishlist";
import Tickets from "@/models/wishlist";

export async function GET(req) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return Response.json("لطفا ابتدا وارد حساب کاربری خود شوید.", {status: 401});
        }

        const [ordersCount, usersWishs, reviewsCount, ticketsCount] = await Promise.all([
            Order.countDocuments({user: user.userId}),
            Wishlist.findOne({user: user.userId}),
            Reviews.countDocuments({user: user.userId}),
            Tickets.countDocuments({user: user.userId})
        ]);

        return Response.json({
            ordersCount,
            wishedCount: usersWishs.products.length,
            reviewsCount,
            ticketsCount
        },{status: 200});

    } catch (e) {
        console.error("get dashboard overview error: ", e);
        Response.json("خط در دریافت خلاصه فعالیت های کاربر", {status: 500})
    }
}