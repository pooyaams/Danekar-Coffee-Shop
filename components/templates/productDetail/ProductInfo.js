import React from 'react';

const LABELS = {
    origin: "خاستگاه",
    roast: "درجه برشته‌کاری",
    process: "روش فرآوری",
    altitude: "ارتفاع کشت (متر)",
    tastingNotes: "نت‌های طعمی",

    material: "جنس بدنه",
    capacity: "ظرفیت",
    color: "رنگ",
};

function ProductInfo({details}) {

    const spec = Object.entries(details);

    return (
        <div className="py-8 max-w-2xl">
            <table className="w-full text-sm">
                <tbody>
                {
                    spec.map(([key, value], i) => (
                        <tr key={key} className={i < spec.length - 1 ? "border-b border-border" : ""}>
                            <td className="py-3 text-text-soft">{LABELS[key]}</td>
                            <td className="py-3 font-bold text-text">{ Array.isArray(value) ? value.join(" , ") : value }</td>
                        </tr>
                    ))
                }
                </tbody>
            </table>
        </div>
    );
}

export default ProductInfo;