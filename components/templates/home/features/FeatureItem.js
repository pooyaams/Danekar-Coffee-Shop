import React from 'react';

function FeatureItem({icon: Icon, title, desc}) {
    return (
        <div key={title} className="flex flex-col items-start gap-3">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-gold-soft-light">
                <Icon size={19} className="text-on-gold-soft"/>
            </div>
            <h4 className="font-bold text-sm md:text-base text-text">{title}</h4>
            <p className="text-xs md:text-sm text-text-soft">{desc}</p>
        </div>
    );
}

export default FeatureItem;