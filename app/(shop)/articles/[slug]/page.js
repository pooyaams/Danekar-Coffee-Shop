import Breadcrumb from "@/components/modules/BreadCrumb";
import {connectToDB} from "@/lib/mongodb";
import Article from "@/models/article";
import Image from "next/image";
import Link from "next/link";
import {notFound} from "next/navigation";

export default async function ArticleDetailPage({params}) {

    const {slug} = await params;

    let article, relatedArticles;

    try {
        await connectToDB();

        article = await Article.findOne({slug, isPublished: true}).lean();

        if (!article) notFound();

        relatedArticles = await Article.find(
            {category: article.category, isPublished: true, _id: { $ne: article._id }})
            .select("title image publishedAt slug")
            .limit(3)
            .lean();
    } catch (e) {
        console.error(e);
    }

    return (
        <div className="bg-bg text-text min-h-screen transition-colors duration-300">
            <Breadcrumb items={[
                {label: "مقالات", href: "/articles"},
                {label: article.category, href: `#`},
                {label: article.title, href: "#"},
            ]}/>

            {/* ================= هدر مقاله ================= */}
            <article className="max-w-3xl mx-auto px-5 md:px-8 pt-6">
                <span
                    className="inline-flex text-[11px] font-bold px-2.5 py-1 rounded-full mb-4 bg-gold-soft-light text-on-gold-soft">
                  {article.category}
                </span>
                <h1 className="text-2xl md:text-4xl font-extrabold leading-snug text-text">{article.title}</h1>

                <div className="flex items-center gap-3 text-xs text-text-soft mt-5">
                    <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold bg-gold-soft-light text-on-gold-soft">
                        {article.author.name.slice(0, 1)}
                    </div>
                    <span className="font-semibold text-text">{article.author.name}</span>
                    <span>·</span>
                    <span>{(new Date(article.publishedAt)).toLocaleDateString("fa-IR")}</span>
                    <span>·</span>
                    <span>{article.readingTime} دقیقه مطالعه</span>
                </div>
            </article>

            <div className="max-w-5xl mx-auto px-5 md:px-8 pt-8">
                <Image
                    src={article.image}
                    alt={article.title}
                    width={200}
                    height={640}
                    className="w-full h-64 md:h-104 object-cover rounded-3xl"
                />
            </div>

            <article className="max-w-3xl mx-auto px-5 md:px-8 py-10">
                <div
                    className="space-y-5"
                    dangerouslySetInnerHTML={{__html: article.content}}
                />

                <div className="flex flex-wrap items-center gap-2 mt-8">
                    {article.tags.map((tag) => (<span key={tag}
                                                      className="text-xs font-semibold px-3 py-1.5 rounded-full bg-bg-soft border border-border text-text-soft">
              #{tag}
            </span>))}
                </div>

                {/* باکس نویسنده */}
                <div className="flex items-center gap-4 mt-10 p-5 rounded-2xl bg-surface border border-border">
                    <div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold bg-gold-soft-light text-on-gold-soft shrink-0">
                        {article.author.name.slice(0, 1)}
                    </div>
                    <div>
                        <div className="font-bold text-sm text-text">{article.author.name}</div>
                        <p className="text-xs text-text-soft mt-1">{article.author.bio}</p>
                    </div>
                </div>
            </article>

            {relatedArticles.length !== 0 && <section className="max-w-5xl mx-auto px-5 md:px-8 pb-20">
                <h2 className="text-xl md:text-2xl font-extrabold mb-6 text-text">مقالات مرتبط</h2>
                <div className="grid md:grid-cols-3 gap-6">
                    {relatedArticles.map((item) => (
                        <Link key={item._id} href={`/articles/${slug}`}
                              className="rounded-2xl overflow-hidden block bg-surface border border-border">
                            <Image src={item.image} alt={item.title} width={500} height={280}
                                   className="w-full h-40 object-cover"/>
                            <div className="p-4">
                                <h3 className="font-bold text-sm md:text-base leading-snug text-text">{item.title}</h3>
                                <span
                                    className="text-[11px] text-text-soft mt-2 block">{(new Date(item.publishedAt).toLocaleDateString("fa-IR"))}</span>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>}
        </div>);
}