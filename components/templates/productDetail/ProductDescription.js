import React from 'react';

function ProductDescription({description}) {
    return (
        <div className="py-8 max-w-3xl">
            <p className="text-sm leading-8 text-text-soft">{description}</p>
        </div>
    );
}

export default ProductDescription;