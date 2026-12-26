import type { Metadata } from "next";
import Link from "next/link";
import { PolicyPage, PolicySection } from "@/components/shop/policy";
import { getSettings } from "@/lib/data";
import { questionMessage, waLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What we know about you, why, and how to have it removed.",
  alternates: { canonical: "/privacy" },
};

export default async function PrivacyPage() {
  const settings = await getSettings();
  const chat = (
    <a href={waLink(settings.whatsapp, questionMessage(settings, "my personal details"))} target="_blank" rel="noopener noreferrer">
      message us on WhatsApp
    </a>
  );
  return (
    <PolicyPage title="Privacy" summary="This website has no accounts, no forms and no tracking. We only learn what you tell us on WhatsApp or at the shop.">
      <PolicySection title="On this website">
        <ul>
          <li>Your cart is saved in your own browser so it&apos;s there when you come back. We can&apos;t see it until you send it to us. Empty the cart or clear your browser data to remove it.</li>
          <li>We don&apos;t use advertising or analytics cookies. The only cookie is for staff signing in to manage the shop.</li>
          <li>The companies that host the site can see technical details, such as your IP address, to deliver pages and keep them secure.</li>
        </ul>
      </PolicySection>
      <PolicySection title="When you contact us or buy">
        <ul>
          <li>On WhatsApp, we see your number, your profile name and whatever you send. WhatsApp also handles your details under its own privacy policy.</li>
          <li>For a delivery, we need your name, phone number and address.</li>
          <li>When you sell or swap a device, we ask for photo ID and details of the device.</li>
        </ul>
        <p>We use this to answer you, complete the sale, honour returns and warranty, keep records the law asks for, and avoid buying stolen devices.</p>
      </PolicySection>
      <PolicySection title="Who we share it with">
        <p>Only the people needed to get the job done: the courier for a delivery, or our technician for a repair. We&apos;ll also share it if the law requires. We don&apos;t sell your details.</p>
      </PolicySection>
      <PolicySection title="How long we keep it">
        <p>Only as long as we need it for the reasons above. Ask us and we&apos;ll delete anything we don&apos;t have to keep by law.</p>
      </PolicySection>
      <PolicySection title="Your rights">
        <p>
          You can ask to see, correct or delete what we hold about you, or tell us to stop using it. Just {chat}. {settings.name} is responsible for your details. If you&apos;re not happy with how we handle them, you can complain to the{" "}
          <a href="https://ndpc.gov.ng/" target="_blank" rel="noopener noreferrer">Nigeria Data Protection Commission</a>. For everything else, see our <Link href="/terms">terms</Link>.
        </p>
      </PolicySection>
    </PolicyPage>
  );
}
