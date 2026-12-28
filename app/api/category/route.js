
import { connectToDB } from "@/lib/mongodb";
import Category from "@/models/category";

export async function GET() {
    try {
        await connectToDB();

        const categories = await Category.find({ isActive: true })
            .select("name slug productType requiresGrind sortOrder")
            .sort({ sortOrder: 1, name: 1 })
            .lean();

        return Response.json({
            success: true,
            data: {
                categories: categories.map((category) => ({
                    id: category._id.toString(),
                    name: category.name,
                    slug: category.slug,
                    productType: category.productType,
                    requiresGrind: category.requiresGrind,
                })),
            },
        });
    } catch (error) {
        console.error("GET /api/categories error:", error);

        return Response.json(
            {
                success: false,
                message: "خطا در دریافت دسته‌بندی‌ها.",
            },
            { status: 500 }
        );
    }
}
