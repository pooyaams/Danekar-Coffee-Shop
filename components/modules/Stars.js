import {Star} from "lucide-react";

export default function Stars({ rating, size = 13 }) {
    return (
        <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} size={size} className={rating >= i - 0.4 ? "fill-yellow text-yellow" : "text-yellow"} />
            ))}
        </div>
    );
}