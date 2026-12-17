import DashboardContent from "@/components/templates/account/dashboard/DashboardContent";
import {connectToDB} from "@/lib/mongodb";
import Order from "@/models/order";
import {getCurrentUser} from "@/lib/auth";
import Wishlist from "@/models/wishlist";
import Reviews from "@/models/wishlist";
import Tickets from "@/models/wishlist";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {

    let lastOrders;
    let accountStatus;

    try {
        const user = await getCurrentUser();

        await connectToDB();

        lastOrders = await Order.find({user: user?.userId}).sort({createdAt: -1}).limit(3).lean();

        const [ordersCount, usersWishs, reviewsCount, ticketsCount] = await Promise.all([
            Order.countDocuments({user: user.userId}),
            Wishlist.findOne({user: user.userId}),
            Reviews.countDocuments({user: user.userId}),
            Tickets.countDocuments({user: user.userId})
        ]);

        accountStatus = {
            ordersCount,
            wishedCount: usersWishs.products.length,
            reviewsCount,
            ticketsCount
        }

    }catch (error) {
        console.log("Get last orders error: ", error)
    }

    return (
        <DashboardContent lastOrders={JSON.parse(JSON.stringify(lastOrders ?? []))} accountStatus={accountStatus}/>
    );
}
