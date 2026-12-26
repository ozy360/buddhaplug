import type { Metadata } from "next";
import { adminGetSettings, adminListProducts } from "@/lib/data";
import { requireStaff } from "@/lib/session";
import { FreshForm } from "@/app/dashboard/fresh-form";
import { PageHeader } from "../ui";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Shop settings" };

export default async function SettingsPage() {
  await requireStaff();
  const [settings, products] = await Promise.all([adminGetSettings(), adminListProducts()]);
  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader title="Settings" note="Changes show on the site as soon as you save." />
      <FreshForm>
        {/* Keyed: starts again when the saved settings change. */}
        <SettingsForm key={JSON.stringify(settings)} settings={settings} products={products.map((p) => ({ id: p.id, name: p.name, hasMedia: p.media.length > 0, published: p.published }))} />
      </FreshForm>
    </div>
  );
}
