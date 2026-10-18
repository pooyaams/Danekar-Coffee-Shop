import React from 'react';
import Link from "next/link";
import Image from "next/image";


function ArticleCard({image, title, category, publishedAt, excerpt, readTime}) {
    return (
        <Link href="#"
              className="rounded-2xl overflow-hidden block bg-surface border border-border">

            <Image src={image} alt={title} width={500} height={280} className="w-full h-40 object-cover"/>

            <div className="p-4">
                <span
                    className="text-[10px] font-bold px-2 py-1 rounded-full bg-gold-soft-light text-on-gold-soft">
                    {category}
                </span>
                <h3 className="font-bold text-sm md:text-base mt-3 leading-snug text-text">{title}</h3>
                <p className="text-xs mt-1.5 text-text-soft line-clamp-2">{excerpt}</p>
                <div className="flex items-center gap-2 text-[11px] text-text-soft mt-3">
                    <span>{new Date(publishedAt).toLocaleDateString("fa-IR")}</span>
                    <span>·</span>
                    <span>{readTime} مطالعه</span>
                </div>
            </div>
        </Link>
    );
}

export default ArticleCard;