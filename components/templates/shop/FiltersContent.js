
import React from "react";
import {
    PROCESSES,
    RATING_OPTIONS,
    ROASTS,
    MIN_PRICE,
    MAX_PRICE,
} from "@/lib/constants";

function FilterGroup({ title, options, active, onToggle }) {
    return (
        <div>
            <h3 className="font-bold text-sm mb-3 text-text">
                {title}
            </h3>

            <div className="space-y-2 text-sm">
                {options.map((option) => (
                    <label
                        key={option}
                        className="flex items-center gap-2 cursor-pointer text-text"
                    >
                        <input
                            type="checkbox"
                            checked={active.has(option)}
                            onChange={() => onToggle(option)}
                            className="w-4 h-4 rounded accent-gold"
                        />

                        <span>{option}</span>
                    </label>
                ))}
            </div>
        </div>
    );
}

function CategoryFilterGroup({
    categories,
    active,
    onToggle,
    isLoading,
    isError,
}) {
    return (
        <div>
            <h3 className="font-bold text-sm mb-3 text-text">
                دسته‌بندی
            </h3>

            {isLoading ? (
                <p className="text-xs text-text-soft">
                    در حال دریافت دسته‌بندی‌ها...
                </p>
            ) : isError ? (
                <p className="text-xs text-rust">
                    دریافت دسته‌بندی‌ها ناموفق بود.
                </p>
            ) : categories.length === 0 ? (
                <p className="text-xs text-text-soft">
                    دسته‌بندی فعالی وجود ندارد.
                </p>
            ) : (
                <div className="space-y-2 text-sm">
                    {categories.map((category) => (
                        <label
                            key={category.id}
                            className="flex items-center gap-2 cursor-pointer text-text"
                        >
                            <input
                                type="checkbox"
                                checked={active.has(category.slug)}
                                onChange={() => onToggle(category.slug)}
                                className="w-4 h-4 rounded accent-gold"
                            />

                            <span>{category.name}</span>
                        </label>
                    ))}
                </div>
            )}
        </div>
    );
}

function RatingGroup({ name, minRating, onChange }) {
    return (
        <div>
            <h3 className="font-bold text-sm mb-3 text-text">
                حداقل امتیاز
            </h3>

            <div className="space-y-2 text-sm">
                {RATING_OPTIONS.map((rating) => (
                    <label
                        key={rating}
                        className="flex items-center gap-2 cursor-pointer text-text"
                    >
                        <input
                            type="radio"
                            name={name}
                            checked={minRating === rating}
                            onChange={() => onChange(rating)}
                            className="w-4 h-4 accent-gold"
                        />

                        <span>
                            {rating === 0
                                ? "همه"
                                : `${rating}★ و بالاتر`}
                        </span>
                    </label>
                ))}
            </div>
        </div>
    );
}

function PriceRange({ id, maxPrice, onChange }) {
    return (
        <div>
            <h3 className="font-bold text-sm mb-3 text-text">
                محدوده قیمت
            </h3>

            <input
                id={id}
                type="range"
                min={MIN_PRICE}
                max={MAX_PRICE}
                step={5000}
                value={maxPrice}
                onChange={(event) => onChange(Number(event.target.value))}
                className="w-full accent-gold"
            />

            <div className="flex items-center justify-between text-xs text-text-soft mt-2">
                <span>
                    {MIN_PRICE.toLocaleString("fa-IR")}
                </span>

                <span className="font-bold text-text">
                    تا {maxPrice.toLocaleString("fa-IR")} تومان
                </span>
            </div>
        </div>
    );
}

function FiltersContent({
    idPrefix,
    categories,
    categoriesLoading,
    categoriesError,
    cats,
    roasts,
    processes,
    maxPrice,
    minRating,
    onToggleCategory,
    onToggleRoast,
    onToggleProcess,
    onMaxPriceChange,
    onMinRatingChange,
}) {
    return (
        <div className="space-y-7">
            <CategoryFilterGroup
                categories={categories}
                active={cats}
                onToggle={onToggleCategory}
                isLoading={categoriesLoading}
                isError={categoriesError}
            />

            <div className="border-t border-border pt-6">
                <FilterGroup
                    title="سطح رست"
                    options={ROASTS}
                    active={roasts}
                    onToggle={onToggleRoast}
                />
            </div>

            <div className="border-t border-border pt-6">
                <FilterGroup
                    title="فرآوری"
                    options={PROCESSES}
                    active={processes}
                    onToggle={onToggleProcess}
                />
            </div>

            <div className="border-t border-border pt-6">
                <PriceRange
                    id={`${idPrefix}-price`}
                    maxPrice={maxPrice}
                    onChange={onMaxPriceChange}
                />
            </div>

            <div className="border-t border-border pt-6">
                <RatingGroup
                    name={`${idPrefix}-rating`}
                    minRating={minRating}
                    onChange={onMinRatingChange}
                />
            </div>
        </div>
    );
}

export default FiltersContent;
