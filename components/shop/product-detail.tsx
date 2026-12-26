import Link from "next/link";
import { ProductView } from "@/components/shop/product-buy";
import { formatMoney } from "@/lib/format";
import type { Product, Settings } from "@/lib/types";

/** Photos, buying column and the folded details. Shared by the product page and the slide-up panel. */
export function ProductDetail({ product: p, settings, panel = false }: { product: Product; settings: Settings; panel?: boolean }) {
  const money = (n: number) => formatMoney(n, settings.currency);
  const preOwned = p.condition === "pre-owned";
  const warranty = preOwned && settings.warrantyMonths > 0;

  return (
    <ProductView product={p} panel={panel}>
      <Fold title="Details" open>
        <Row label="Condition">{preOwned ? "Pre-owned" : "New, sealed in the box"}</Row>
        {p.grade && <Row label={`Grade ${p.grade}`}>{p.grade === "A" ? "Close to new, you'd have to hunt for a mark" : "Light wear on frame or back, screen is clean"}</Row>}
        {p.specs && <Row label="Specs">{p.specs}</Row>}
        {preOwned && <Row label="Checked">Signed out of iCloud / Google, not blacklisted, not on finance, unlocked, wiped</Row>}
        {warranty && <Row label="Warranty">{settings.warrantyMonths} months, for faults that happen on their own</Row>}
      </Fold>

      <Fold title="Delivery and payment">
        {settings.delivery.map((d) => (
          <Row key={d.id} label={d.label} note={d.note}>
            {d.price ? money(d.price) : "Free"}
          </Row>
        ))}
        <Row label="Payment">When you collect, or by transfer before we send it</Row>
        <Row label="Returns">
          If it&apos;s faulty or not as described.{" "}
          <Link href="/returns" className="text-foreground underline underline-offset-4 hover:no-underline">
            Returns policy
          </Link>
        </Row>
      </Fold>
    </ProductView>
  );
}

/** A row that opens. Plain <details>, so it works before any script has loaded. */
function Fold({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="group/fold border-b">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 [&::-webkit-details-marker]:hidden">
        <h2 className="font-medium tracking-normal">{title}</h2>
        {/* Plus that turns into a minus. */}
        <span aria-hidden className="relative grid size-6 shrink-0 place-items-center">
          <span className="absolute h-px w-3.5 bg-current" />
          <span className="absolute h-3.5 w-px bg-current transition-transform duration-300 ease-out group-open/fold:scale-y-0" />
        </span>
      </summary>
      <dl className="space-y-4 pb-6">{children}</dl>
    </details>
  );
}

function Row({ label, note, children }: { label: string; note?: string; children: React.ReactNode }) {
  return (
    // The label is grey and the answer black, side by side so the eye never has to cross a gap.
    <div className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-x-4 text-sm sm:grid-cols-[11rem_minmax(0,1fr)]">
      <dt className="text-muted-foreground">
        {label}
        {note && <span className="block text-xs">{note}</span>}
      </dt>
      <dd className="max-w-[45ch] text-pretty tabular-nums">{children}</dd>
    </div>
  );
}
