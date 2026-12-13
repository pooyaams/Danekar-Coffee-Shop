import {connectToDB} from "@/lib/mongodb";
import ArticlesContent from "@/components/templates/articles/ArticlesContent";
import Article from "@/models/article";
import ArticlesFeaturedCard from "@/components/templates/articles/ArticlesFeaturedCard";

export default async function ArticlesPage() {

    let featured = {};

    try {
        await connectToDB();

        featured = await Article.findOne({isFeatured: true, isPublished: true}).lean();

    } catch (err) {
        console.error("getting featured article error: ", err);
    }

    return (
        <div className="bg-bg text-text min-h-screen transition-colors duration-300">

            <div className="max-w-7xl mx-auto px-5 md:px-8 pt-8">
                <div className="text-xs text-text-soft flex items-center gap-1.5 mb-2">
                    <a href="#" className="hover:text-text">خانه</a><span>/</span><span
                    className="text-text">مقالات</span>
                </div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-text">مجله دانه‌کار</h1>
                <p className="text-sm text-text-soft mt-1">آموزش دم‌آوری، معرفی مبدأها و تازه‌های دنیای قهوه</p>
            </div>

            {featured && <ArticlesFeaturedCard article={featured} />}

            <ArticlesContent/>
        </div>
    );
}