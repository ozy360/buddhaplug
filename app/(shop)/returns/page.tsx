import type { Metadata } from "next";
import Link from "next/link";
import { PolicyPage, PolicySection } from "@/components/shop/policy";
import { getSettings } from "@/lib/data";
import { questionMessage, waLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Returns",
  description: "What to do if something you bought is faulty, not as described, or not what you wanted.",
  alternates: { canonical: "/returns" },
};

export default async function ReturnsPage() {
  const settings = await getSettings();
  const chat = (
    <a href={waLink(settings.whatsapp, questionMessage(settings, "a return"))} target="_blank" rel="noopener noreferrer">
      message us on WhatsApp
    </a>
  );
  return (
    <PolicyPage title="Returns" summary="If it's faulty or not what we described, bring it back and get your money back.">
      <PolicySection title="Faulty, unsafe or not as described">
        <p>You can return it for a full refund. If you&apos;d rather have it repaired or exchanged, tell us and we&apos;ll do that where we can.</p>
        <p>Tell us as soon as you notice, and stop using it if it isn&apos;t safe.</p>
      </PolicySection>
      <PolicySection title="Changed your mind">
        {settings.returnDays > 0 ? (
          <p>
            Bring it back within {settings.returnDays} days, unopened and with your receipt, for a refund. Once it&apos;s been opened or used, we can only take it back if there&apos;s something wrong with it.
          </p>
        ) : (
          <p>Ask us before you open it. We don&apos;t promise to take back items that have nothing wrong with them, but we&apos;ll tell you if we can.</p>
        )}
        <p>You can test a device at the shop before you pay, so you know what you&apos;re getting.</p>
      </PolicySection>
      <PolicySection title="How to return something">
        <ul>
          <li>First, {chat} with your receipt and a photo or video of the problem.</li>
          <li>Bring it to the shop. If it was delivered, we&apos;ll agree with you how to get it back to us.</li>
          <li>Back up your data, then sign out of iCloud or Google so we can check the device.</li>
          <li>Bring everything that came with it.</li>
        </ul>
      </PolicySection>
      <PolicySection title="What isn't covered">
        <p>Damage that happened after you got it, such as drops, water, or repairs done somewhere else. Wear we told you about before you bought it isn&apos;t a fault.</p>
      </PolicySection>
      {settings.warrantyMonths > 0 && (
        <PolicySection title="Warranty on pre-owned devices">
          <p>
            Pre-owned phones and laptops also come with a {settings.warrantyMonths}-month warranty for faults that happen on their own. Drops and water aren&apos;t covered. Keep your receipt.
          </p>
        </PolicySection>
      )}
      <PolicySection title="Your rights">
        <p>
          Nothing here takes away your rights under Nigerian consumer law. If we can&apos;t sort it out, you can complain to the{" "}
          <a href="https://fccpc.gov.ng/" target="_blank" rel="noopener noreferrer">Federal Competition and Consumer Protection Commission</a>. See also our <Link href="/terms">terms</Link>.
        </p>
      </PolicySection>
    </PolicyPage>
  );
}
