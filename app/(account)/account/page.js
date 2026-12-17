import DashboardContent from "@/components/templates/account/dashboard/DashboardContent";
import {connectToDB} from "@/lib/mongodb";
import Order from "@/models/order";
import {getCurrentUser} from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {

    let lastOrders;

    try {
        const user = await getCurrentUser();

        await connectToDB();

        lastOrders = await Order.find({user: user?.userId}).sort({createdAt: -1}).limit(3).lean();

    }catch (error) {
        console.log("Get last orders error: ", error)
    }

    return (
        <DashboardContent lastOrders={JSON.parse(JSON.stringify(lastOrders ?? []))}/>
    );
}
