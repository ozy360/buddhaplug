import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { adminGetSettings, adminListProducts } from "@/lib/data";
import { requireStaff } from "@/lib/session";
import { PageHeader } from "../ui";
import { ProductList } from "./list";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage({ searchParams }: PageProps<"/dashboard/products">) {
  await requireStaff();
  const [products, settings, sp] = await Promise.all([adminListProducts(), adminGetSettings(), searchParams]);
  const filter = typeof sp.filter === "string" ? sp.filter : "all";
  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader title="Products">
        <Button asChild>
          <Link href="/dashboard/products/new">
            <Plus /> Add product
          </Link>
        </Button>
      </PageHeader>
      {/* Keyed: a number tapped on the overview must open its own list, even if this page was open before. */}
      <ProductList key={filter} products={products} currency={settings.currency} initialFilter={filter} />
    </div>
  );
}
