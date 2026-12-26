import type { Metadata } from "next";
import Link from "next/link";
import { PolicyPage, PolicySection } from "@/components/shop/policy";
import { getSettings } from "@/lib/data";
import { questionMessage, waLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Terms",
  description: "How ordering, paying, selling, swapping and repairs work.",
  alternates: { canonical: "/terms" },
};

export default async function TermsPage() {
  const settings = await getSettings();
  const chat = (
    <a href={waLink(settings.whatsapp, questionMessage(settings, "your terms"))} target="_blank" rel="noopener noreferrer">
      message us on WhatsApp
    </a>
  );
  return (
    <PolicyPage title="Terms" summary="Nothing is sold or charged on this website. You order on WhatsApp, and we agree everything with you there.">
      <PolicySection title="Orders">
        <p>Sending an order is a request, not a purchase. It becomes a sale once we confirm it on WhatsApp and you pay. Something may sell in the shop before we reply; if so, we&apos;ll tell you.</p>
      </PolicySection>
      <PolicySection title="Prices and payment">
        <p>Prices are in naira and can change until we confirm your order. If a price on the site is wrong, we&apos;ll tell you the right one before you pay.</p>
        <p>Pay when you collect, or by transfer before we send it. Only pay using details we give you in our own WhatsApp chat or at the shop.</p>
      </PolicySection>
      <PolicySection title="Delivery">
        <p>Delivery times are estimates. We confirm the cost with you on WhatsApp.</p>
      </PolicySection>
      <PolicySection title="Pre-owned devices">
        <p>Each one shows its condition, and battery health where we have it. Expect the wear its grade describes. A photo marked &ldquo;Example photo&rdquo; isn&apos;t the exact device, so ask us for real pictures.</p>
      </PolicySection>
      <PolicySection title="Selling and swapping">
        <p>A price given on WhatsApp is an estimate until we&apos;ve checked the device. It must be yours to sell, signed out of iCloud or Google, and not blacklisted or on finance. Bring photo ID, and back up your data first.</p>
      </PolicySection>
      <PolicySection title="Repairs">
        <p>Repairs are done by a technician we trust. We give you a price first and nothing is touched until you agree. No yes, no charge. Back up your data before you hand a device over.</p>
      </PolicySection>
      <PolicySection title="Returns and your details">
        <p>
          See our <Link href="/returns">returns</Link> and <Link href="/privacy">privacy</Link> pages.
        </p>
      </PolicySection>
      <PolicySection title="The law">
        <p>Nigerian law applies. Nothing here takes away your rights as a consumer. If anything isn&apos;t clear, {chat}.</p>
      </PolicySection>
    </PolicyPage>
  );
}
