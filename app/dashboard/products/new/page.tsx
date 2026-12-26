import type { Metadata } from "next";
import { requireStaff } from "@/lib/session";
import { FreshForm } from "@/app/dashboard/fresh-form";
import { hasUploads } from "@/lib/uploads";
import { PageHeader } from "../../ui";
import { ProductForm } from "../product-form";

export const metadata: Metadata = { title: "Add product" };

export default async function NewProductPage() {
  await requireStaff();
  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader title="Add product" crumb={{ href: "/dashboard/products", label: "Products", current: "New" }} />
      <FreshForm>
        <ProductForm uploadsReady={hasUploads} />
      </FreshForm>
    </div>
  );
}
