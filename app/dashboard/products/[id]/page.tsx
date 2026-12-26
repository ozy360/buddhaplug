import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { adminGetProduct } from "@/lib/data";
import { requireStaff } from "@/lib/session";
import { FreshForm } from "@/app/dashboard/fresh-form";
import { hasUploads } from "@/lib/uploads";
import { PageHeader } from "../../ui";
import { ProductForm } from "../product-form";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: PageProps<"/dashboard/products/[id]">) {
  await requireStaff();
  const { id } = await params;
  const product = await adminGetProduct(id);
  if (!product) notFound();
  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader title={product.name} crumb={{ href: "/dashboard/products", label: "Products", current: "Edit" }} />
      <FreshForm>
        {/* Keyed: starts again when the saved details change, e.g. stock changed from the list. */}
        <ProductForm key={JSON.stringify(product)} product={product} uploadsReady={hasUploads} />
      </FreshForm>
    </div>
  );
}
