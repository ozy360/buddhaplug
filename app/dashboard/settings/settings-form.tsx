"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { FormSection } from "../ui";
import { saveSettings } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { DAY_NAMES } from "@/lib/format";
import type { Settings } from "@/lib/types";
import { waLink } from "@/lib/whatsapp";

const ORDER = [1, 2, 3, 4, 5, 6, 0];

type HeroChoice = { id: string; name: string; hasMedia: boolean; published: boolean };

export function SettingsForm({ settings, products }: { settings: Settings; products: HeroChoice[] }) {
  const router = useRouter();
  const [s, setS] = useState(() => ({
    ...settings,
    delivery: settings.delivery.map((d) => ({ ...d, price: String(d.price) })),
    warrantyMonths: String(settings.warrantyMonths),
    returnDays: String(settings.returnDays),
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const set = <K extends keyof typeof s>(key: K, value: (typeof s)[K]) => setS((prev) => ({ ...prev, [key]: value }));

  // Bring the first problem into view, once it's marked on the page.
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (Object.keys(errors).length) formRef.current?.querySelector("[aria-invalid=true]")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [errors]);
  /** The first problem anywhere in a list, such as "hours.3.0". */
  const listError = (list: string) => Object.entries(errors).find(([key]) => key.startsWith(`${list}.`))?.[1];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...s,
      address: s.address.map((a) => a.trim()).filter(Boolean),
      delivery: s.delivery.map((d, i) => ({ ...d, id: d.id || `option-${i + 1}`, price: Number(String(d.price).replace(/[,\s]/g, "")) || 0 })),
      warrantyMonths: Number(s.warrantyMonths) || 0,
      returnDays: Number(s.returnDays) || 0,
    };
    start(async () => {
      const res = await saveSettings(payload);
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        toast.error(res.error);
        return;
      }
      setErrors({});
      toast.success("Saved. The shop is updated.");
      router.refresh();
    });
  }

  const digits = s.whatsapp.replace(/\D/g, "");

  const heroChoices = products.filter((p) => p.published);
  const hero = heroChoices.find((p) => p.id === s.heroProduct);

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="space-y-3 sm:space-y-4">
      <FormSection title="Home page hero" hint="The big picture at the top of the home page. Pick a product to feature, or keep the default photo.">
        <div className="space-y-1.5">
          <Label htmlFor="heroProduct">Featured product</Label>
          <Select value={hero ? hero.id : "none"} onValueChange={(v) => set("heroProduct", v === "none" ? "" : v)}>
            <SelectTrigger id="heroProduct" className="w-full sm:max-w-md">
              <SelectValue>{hero ? hero.name : "Default photo"}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Default photo</SelectItem>
              {heroChoices.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                  {!p.hasMedia && <span className="text-muted-foreground"> · no photo yet</span>}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            {hero && !hero.hasMedia
              ? "This product has no photo yet, so the hero shows a drawing of it. Add a photo or video to it for the best result."
              : "Uses the product's first photo or video. A wide, landscape shot works best."}
          </p>
        </div>
      </FormSection>

      <FormSection title="WhatsApp" hint="Every button on the site opens a chat with this number.">
        <div className="space-y-1.5">
          <Label htmlFor="whatsapp">WhatsApp number</Label>
          <Input id="whatsapp" value={s.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} inputMode="tel" aria-invalid={Boolean(errors.whatsapp)} />
          {errors.whatsapp ? (
            <p className="text-xs text-destructive">{errors.whatsapp}</p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Country code first, no + or leading 0. e.g. 0901 837 1235 in Nigeria becomes 2349018371235.{" "}
              {digits.length >= 8 && (
                <a href={waLink(digits, "Test from the dashboard")} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                  Test it
                </a>
              )}
            </p>
          )}
        </div>
      </FormSection>

      <FormSection title="Shop details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Text label="Shop name" id="name" value={s.name} onChange={(v) => set("name", v)} error={errors.name} />
          <Text label="Tagline" id="tagline" value={s.tagline} onChange={(v) => set("tagline", v)} />
          {[0, 1, 2].map((i) => (
            <Text
              key={i}
              label={`Address line ${i + 1}`}
              id={`address-${i}`}
              value={s.address[i] ?? ""}
              onChange={(v) => {
                const next = [...s.address];
                next[i] = v;
                set("address", next);
              }}
            />
          ))}
          <Text label="Google Maps link" id="mapsLink" value={s.mapsLink} onChange={(v) => set("mapsLink", v)} error={errors.mapsLink} hint="In Google Maps: Share → Copy link." />
          <Text label="Instagram (optional)" id="instagram" value={s.instagram} onChange={(v) => set("instagram", v)} hint="Handle without the @" />
          <Text label="TikTok (optional)" id="tiktok" value={s.tiktok} onChange={(v) => set("tiktok", v)} hint="Handle without the @" />
        </div>
      </FormSection>

      <FormSection title="Opening hours">
        <ul className="-my-1">
          {ORDER.map((day) => {
            const h = s.hours[day];
            const update = (v: [string, string] | null) => set("hours", s.hours.map((x, i) => (i === day ? v : x)));
            return (
              <li key={day} className="flex min-h-14 flex-wrap items-center gap-x-4 gap-y-2 py-1">
                <span className="flex w-36 items-center gap-4 text-sm">
                  <Switch checked={Boolean(h)} onCheckedChange={(on) => update(on ? ["09:00", "18:00"] : null)} aria-label={`Open on ${DAY_NAMES[day]}`} />
                  {DAY_NAMES[day]}
                </span>
                {h ? (
                  <span className="flex items-center gap-1.5 max-sm:w-full max-sm:pl-12">
                    <Input type="time" value={h[0]} aria-invalid={Boolean(errors[`hours.${day}.0`])} onChange={(e) => update([e.target.value, h[1]])} className="w-32" aria-label={`${DAY_NAMES[day]} opens`} />
                    <span aria-hidden>–</span>
                    <Input type="time" value={h[1]} aria-invalid={Boolean(errors[`hours.${day}.1`])} onChange={(e) => update([h[0], e.target.value])} className="w-32" aria-label={`${DAY_NAMES[day]} closes`} />
                  </span>
                ) : (
                  <span className="text-sm text-muted-foreground">Closed</span>
                )}
              </li>
            );
          })}
        </ul>
        <Problem>{listError("hours")}</Problem>
      </FormSection>

      <FormSection title="Delivery options" hint="Shown on every product page and in the questions on the home page. 0 means free.">
        <div className="space-y-3">
          {s.delivery.map((d, i) => (
            <div key={i} className="grid grid-cols-[1fr_7rem_auto] gap-1.5 max-sm:border-b max-sm:pb-4 sm:grid-cols-[1.2fr_0.6fr_1.2fr_auto]">
              <Input value={d.label} aria-invalid={Boolean(errors[`delivery.${i}.label`])} onChange={(e) => set("delivery", s.delivery.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} placeholder="Local delivery" aria-label={`Delivery option ${i + 1} name`} />
              <Input value={d.price} inputMode="numeric" aria-invalid={Boolean(errors[`delivery.${i}.price`])} onChange={(e) => set("delivery", s.delivery.map((x, j) => (j === i ? { ...x, price: e.target.value } : x)))} placeholder="8000" aria-label={`Delivery option ${i + 1} price`} />
              <Input value={d.note} onChange={(e) => set("delivery", s.delivery.map((x, j) => (j === i ? { ...x, note: e.target.value } : x)))} className="max-sm:col-span-2 max-sm:col-start-1 max-sm:row-start-2" placeholder="Within town, 1–2 days" aria-label={`Delivery option ${i + 1} note`} />
              <Button type="button" variant="ghost" size="icon" disabled={s.delivery.length <= 1} onClick={() => set("delivery", s.delivery.filter((_, j) => j !== i))} aria-label={`Remove delivery option ${i + 1}`}>
                <Trash2 />
              </Button>
            </div>
          ))}
          <Problem>{listError("delivery")}</Problem>
          <Button type="button" variant="secondary" onClick={() => set("delivery", [...s.delivery, { id: "", label: "", price: "0", note: "" }])}>
            <Plus /> Add delivery option
          </Button>
        </div>
      </FormSection>

      <FormSection title="Promises">
        <div className="grid gap-4 sm:grid-cols-2">
          <Text label="Warranty on pre-owned (months)" id="warranty" value={s.warrantyMonths} onChange={(v) => set("warrantyMonths", v)} error={errors.warrantyMonths} hint="0 hides the warranty everywhere." />
          <Text label="Returns if they change their mind (days)" id="returnDays" value={s.returnDays} onChange={(v) => set("returnDays", v)} error={errors.returnDays} hint="Unopened items only. 0 tells buyers to ask first. Faulty items can always come back." />
          <Text label="Repair quotes come back" id="repairQuoteTime" value={s.repairQuoteTime} onChange={(v) => set("repairQuoteTime", v)} hint='e.g. "the same day"' />
        </div>
      </FormSection>

      <div className="flex justify-end pt-3">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Saving…" : "Save settings"}
        </Button>
      </div>
    </form>
  );
}

function Problem({ children }: { children?: string }) {
  return children ? (
    <p className="text-xs text-destructive" role="alert">
      {children}
    </p>
  ) : null;
}

function Text({ label, id, value, onChange, hint, error }: { label: string; id: string; value: string; onChange: (v: string) => void; hint?: string; error?: string }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={Boolean(error)} />
      {error ? <p className="text-xs text-destructive">{error}</p> : hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
