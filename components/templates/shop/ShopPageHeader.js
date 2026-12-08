import React from 'react';

function ShopPageHeader() {
    return (
        <div className="max-w-7xl mx-auto px-5 md:px-8 pt-8">
            <div className="text-xs text-text-soft flex items-center gap-1.5 mb-2">
                <a href="#" className="hover:text-text">خانه</a><span>/</span><span className="text-text">فروشگاه</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-text">فروشگاه قهوه</h1>
            <p className="text-sm text-text-soft mt-1">مجموعه کامل دانه‌های تک‌مبدأ و ترکیبی دانه‌کار</p>
        </div>
    );
}

export default ShopPageHeader;