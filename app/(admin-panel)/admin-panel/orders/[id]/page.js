
import { notFound } from "next/navigation";

import { getOrderById } from "@/lib/admin/orders";
import OrderDetail from "@/components/templates/admin-panel/orders/OrderDetail";

export default async function OrderDetailPage({ params }) {
    const { id } = await params;

    const order = await getOrderById(id);

    if (!order) {
        notFound();
    }

    return <OrderDetail order={order} />;
}
