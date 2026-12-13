import React from 'react';
import Link from "next/link";
import Image from "next/image";

function ArticlesFeaturedCard({article}) {
    return (
        <article className="max-w-7xl mx-auto px-5 md:px-8 pt-8">
            <div
               className="grid md:grid-cols-2 gap-6 rounded-3xl overflow-hidden bg-surface border border-border">

                <Link href={`/articles/${article.slug}`}>
                    <Image
                        src={article.image}
                        alt={article.title}
                        width={800}
                        height={500}
                        className="w-full h-56 md:h-full object-cover"
                    />
                </Link>

                <div className="p-6 md:p-8 flex flex-col justify-center">
                    <span
                        className="inline-flex w-fit text-[11px] font-bold px-2.5 py-1 rounded-full mb-4 bg-gold-soft-light text-on-gold-soft">
                                {article.category}
                    </span>
                    <h2 className="text-xl md:text-2xl font-extrabold leading-snug text-text">
                        <Link href={`/articles/${article.slug}`}>{article.title}</Link>
                    </h2>
                    <p className="text-sm text-text-soft mt-3 leading-7">{article.excerpt}</p>
                    <div className="flex items-center gap-3 text-xs text-text-soft mt-5">
                        <span>{article.author.name}</span>
                        <span>·</span>
                        <span>{(new Date(article.publishedAt)).toLocaleDateString("fa-IR")}</span>
                        <span>·</span>
                        <span>{article.readingTime} دقیقه مطالعه</span>
                    </div>
                </div>
            </div>
        </article>

    );
}

export default ArticlesFeaturedCard;