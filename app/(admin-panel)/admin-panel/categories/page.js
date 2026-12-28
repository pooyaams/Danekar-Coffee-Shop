import { PageHeader } from "@/components/templates/admin-panel/components";

import CategoriesTable from "@/components/templates/admin-panel/categories/CategoriesTable";

export default function CategoriesPage() {
    return (
        <div className="px-6 py-10">
            <PageHeader
                title="دسته‌بندی‌ها"
                description="ساختار دسته‌بندی فروشگاه را مدیریت کنید."
            />

            <CategoriesTable />
        </div>
    );
}
