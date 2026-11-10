import {connectToDB} from "@/lib/mongodb";
import Product from "@/models/product";
import User from "@/models/user";

export async function getHeroData() {
    await connectToDB();

    const [featured, customerCount, ratingStats, origins] = await Promise.all([
        Product.findOne({isActive: true, isFeatured: true}).lean(),
        User.countDocuments(),
        Product.aggregate([
            { $match: { isActive: true, ratingCount: { $gt: 0 } } },
            {
                $group: {
                    _id: null,
                    totalScore: { $sum: { $multiply: ["$ratingAverage", "$ratingCount"] } },
                    totalCount: { $sum: "$ratingCount" },
                },
            },
        ]),
        Product.distinct("details.origin", {isActive: true})
    ]);

    const product = featured || (await Product.find({isActive: true}).sort({soldCount: -1}).lean());

    const [rating] = ratingStats;
    const averageRating = rating ? Math.round((rating.totalScore / rating.totalCount) * 10) / 10 : 0;

    const countries = new Set(origins);

    return {
        product,
        stats: [
            {value: `${customerCount.toLocaleString("fa-IR")}+`, label: "مشتری راضی"},
            {value: `${averageRating.toLocaleString("fa-IR")}+`, label: "میانگین امتیاز"},
            {value: `${countries.size.toLocaleString("fa-IR")}+`, label: "مبدأ دان قهوه"},
        ]
    }
}