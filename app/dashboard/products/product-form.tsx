"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { deleteProduct, saveProduct } from "@/app/actions/admin";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORIES, type Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CARD, Choice, FormSection } from "../ui";
import { MediaUploader } from "./media-uploader";

type Draft = {
  name: string;
  slug: string;
  brand: string;
  category: Product["category"];
  condition: Product["condition"];
  grade: "" | "A" | "B";
  battery: string;
  price: string;
  stock: string;
  tag: string;
  specs: string;
  blurb: string;
  colours: Product["colours"];
  options: { label: string; add: string }[];
  media: Product["media"];
  featured: boolean;
  published: boolean;
  sortOrder: string;
};

const slugify = (s: string) =>
  s.toLowerCase().replace(/["'″]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100);

function toDraft(p?: Product): Draft {
  return {
    name: p?.name ?? "",
    slug: p?.slug ?? "",
    brand: p?.brand ?? "",
    category: p?.category ?? "phones",
    condition: p?.condition ?? "new",
    grade: p?.grade ?? "",
    battery: p?.battery ? String(p.battery) : "",
    price: p ? String(p.price) : "",
    stock: p ? String(p.stock) : "1",
    tag: p?.tag ?? "",
    specs: p?.specs ?? "",
    blurb: p?.blurb ?? "",
    colours: p?.colours ?? [],
    options: p?.options.map((o) => ({ label: o.label, add: String(o.add) })) ?? [],
    media: p?.media ?? [],
    featured: p?.featured ?? false,
    published: p?.published ?? true,
    sortOrder: String(p?.sortOrder ?? 0),
  };
}

const num = (s: string) => (s.trim() === "" ? NaN : Number(s.replace(/[,\s]/g, "")));

export function ProductForm({ product, uploadsReady }: { product?: Product; uploadsReady: boolean }) {
  const router = useRouter();
  const [d, setD] = useState<Draft>(() => toDraft(product));
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const [uploading, setUploading] = useState(false);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setD((prev) => ({ ...prev, [key]: value }));

  // Bring the first problem into view, once it's marked on the page.
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (Object.keys(errors).length) formRef.current?.querySelector("[aria-invalid=true]")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [errors]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...d,
      grade: d.condition === "pre-owned" && d.grade ? d.grade : undefined,
      battery: d.condition === "pre-owned" && d.battery ? num(d.battery) : undefined,
      price: num(d.price),
      stock: num(d.stock),
      sortOrder: num(d.sortOrder) || 0,
      options: d.options.filter((o) => o.label.trim()).map((o) => ({ label: o.label, add: num(o.add) || 0 })),
      colours: d.colours.filter((c) => c.name.trim()),
    };
    start(async () => {
      const res = await saveProduct(product?.id ?? null, payload);
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        toast.error(res.fieldErrors?.media ?? res.error);
        return;
      }
      setErrors({});
      toast.success(product ? "Saved. The shop is updated." : "Product added.");
      if (!product) router.push(`/dashboard/products/${res.id}`);
      else router.refresh();
    });
  }

  const err = (key: string) => errors[key];

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="space-y-3 sm:space-y-4">
      <MediaUploader
        media={d.media}
        onChange={(update) => setD((prev) => ({ ...prev, media: update(prev.media) }))}
        onBusyChange={setUploading}
        ready={uploadsReady}
        error={d.media.length ? undefined : err("media")}
      />

      <FormSection title="Basics">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" id="name" error={err("name")} className="sm:col-span-2">
            <Input
              id="name"
              value={d.name}
              aria-invalid={Boolean(err("name"))}
              onChange={(e) => {
                set("name", e.target.value);
                if (!slugTouched) set("slug", slugify(e.target.value));
              }}
              placeholder="iPhone 13"
            />
          </Field>
          <Field label="Brand" id="brand" error={err("brand")}>
            <Input id="brand" value={d.brand} aria-invalid={Boolean(err("brand"))} onChange={(e) => set("brand", e.target.value)} placeholder="Apple" />
          </Field>
          <Field label="Category" id="category">
            <Select value={d.category} onValueChange={(v) => set("category", v as Draft["category"])}>
              <SelectTrigger id="category" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Choice
            label="Condition"
            value={d.condition}
            onChange={(v) => set("condition", v)}
            options={[
              { id: "new", label: "New" },
              { id: "pre-owned", label: "Pre-owned" },
            ]}
          />
          {d.condition === "pre-owned" && (
            <>
              <Choice
                label="Grade"
                value={d.grade}
                onChange={(v) => set("grade", v)}
                options={[
                  { id: "A", label: "A" },
                  { id: "B", label: "B" },
                  { id: "", label: "None" },
                ]}
              />
              <Field label="Battery health %" id="battery" error={err("battery")} hint="Grade A: close to new. B: light wear, clean screen.">
                <Input id="battery" inputMode="numeric" value={d.battery} aria-invalid={Boolean(err("battery"))} onChange={(e) => set("battery", e.target.value)} placeholder="87" />
              </Field>
            </>
          )}
        </div>
      </FormSection>

      <FormSection title="Price and stock">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Price" id="price" error={err("price")} hint="The price of the first option below. Numbers only.">
            <Input id="price" inputMode="numeric" value={d.price} aria-invalid={Boolean(err("price"))} onChange={(e) => set("price", e.target.value)} placeholder="560000" />
          </Field>
          <Field label="In stock" id="stock" error={err("stock")} hint="0 shows Sold out. 1–2 shows Last one / Last two.">
            <Input id="stock" inputMode="numeric" value={d.stock} aria-invalid={Boolean(err("stock"))} onChange={(e) => set("stock", e.target.value)} />
          </Field>
        </div>
        <div className="mt-6 space-y-3">
          <div>
            <p className="text-sm font-medium">Storage / size options</p>
            <p className="text-xs text-muted-foreground">Each option adds its amount to the price. Leave empty if there&apos;s only one version.</p>
          </div>
          {d.options.map((o, i) => (
            <div key={i} className="flex gap-2">
              <Input value={o.label} onChange={(e) => set("options", d.options.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} placeholder="256GB" aria-label={`Option ${i + 1} name`} />
              <Input value={o.add} inputMode="numeric" onChange={(e) => set("options", d.options.map((x, j) => (j === i ? { ...x, add: e.target.value } : x)))} placeholder="+ 0" aria-label={`Option ${i + 1} extra price`} className="w-36" />
              <Button type="button" variant="ghost" size="icon" onClick={() => set("options", d.options.filter((_, j) => j !== i))} aria-label={`Remove option ${i + 1}`}>
                <Trash2 />
              </Button>
            </div>
          ))}
          <Button type="button" variant="secondary" onClick={() => set("options", [...d.options, { label: "", add: "0" }])}>
            <Plus /> Add option
          </Button>
        </div>
      </FormSection>

      <FormSection title="Colours" hint="The first colour is the default.">
        <div className="space-y-3">
          {d.colours.map((c, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                type="color"
                value={c.hex}
                onChange={(e) => set("colours", d.colours.map((x, j) => (j === i ? { ...x, hex: e.target.value } : x)))}
                className="size-11 shrink-0 cursor-pointer rounded-md bg-muted p-1.5"
                aria-label={`Colour ${i + 1} swatch`}
              />
              <Input value={c.name} onChange={(e) => set("colours", d.colours.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} placeholder="Midnight" aria-label={`Colour ${i + 1} name`} />
              <Button type="button" variant="ghost" size="icon" onClick={() => set("colours", d.colours.filter((_, j) => j !== i))} aria-label={`Remove colour ${i + 1}`}>
                <Trash2 />
              </Button>
            </div>
          ))}
          <Button type="button" variant="secondary" onClick={() => set("colours", [...d.colours, { name: "", hex: "#1a1a1a" }])}>
            <Plus /> Add colour
          </Button>
        </div>
      </FormSection>

      <FormSection title="On the site">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Sales line" id="blurb" className="sm:col-span-2" hint="One or two short sentences. What makes this one worth buying?">
            <Textarea id="blurb" value={d.blurb} onChange={(e) => set("blurb", e.target.value)} rows={3} maxLength={400} />
          </Field>
          <Field label="Key specs (optional)" id="specs" hint="Shown on the card, e.g. M3 chip · 18 hr battery">
            <Input id="specs" value={d.specs} onChange={(e) => set("specs", e.target.value)} maxLength={80} />
          </Field>
          <Field label="Sticker (optional)" id="tag" hint="Short, e.g. New in, Best value">
            <Input id="tag" value={d.tag} onChange={(e) => set("tag", e.target.value)} maxLength={24} />
          </Field>
        </div>
        <div className="mt-6 space-y-4">
          <Toggle id="published" label="Visible in the shop" hint="Turn off to hide it without deleting." checked={d.published} onChange={(v) => set("published", v)} />
          <Toggle id="featured" label="Feature on the home page" checked={d.featured} onChange={(v) => set("featured", v)} />
        </div>
        {/* Rarely needed. Opens by itself if the address has a problem. */}
        <details open={err("slug") || err("sortOrder") ? true : undefined} className="mt-6">
          <summary className="flex h-11 cursor-pointer items-center text-sm text-muted-foreground underline-offset-4 hover:underline">More options</summary>
          <div className="grid gap-4 pt-2 sm:grid-cols-2">
            <Field label="Web address" id="slug" error={err("slug")} hint={`/p/${d.slug || "…"}`}>
              <Input
                id="slug"
                value={d.slug}
                aria-invalid={Boolean(err("slug"))}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", slugify(e.target.value));
                }}
              />
            </Field>
            <Field label="Order" id="sortOrder" error={err("sortOrder")} hint="Lower numbers show first.">
              <Input id="sortOrder" inputMode="numeric" value={d.sortOrder} aria-invalid={Boolean(err("sortOrder"))} onChange={(e) => set("sortOrder", e.target.value)} />
            </Field>
          </div>
        </details>
      </FormSection>

      {/* Ends the form, in the page like everything else. Deleting comes after it, out of the way. */}
      <div className="flex items-center justify-end gap-2 py-3">
        <Button type="button" variant="ghost" onClick={() => router.push("/dashboard/products")}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending || uploading}>
          {uploading ? "Adding photos…" : pending ? "Saving…" : product ? "Save changes" : "Add product"}
        </Button>
      </div>

      {product && (
        <section className={cn(CARD, "flex flex-wrap items-center justify-between gap-4 px-4 py-6 sm:p-8")}>
          <div>
            <p className="font-medium">Delete this product</p>
            <p className="text-sm text-muted-foreground">Removes it and its photos for good. To hide it for now, turn off &quot;Visible in the shop&quot;.</p>
          </div>
          <DeleteButton id={product.id} name={product.name} />
        </section>
      )}
    </form>
  );
}

function Field({ label, id, hint, error, className, children }: { label: string; id: string; hint?: string; error?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={`space-y-1.5 ${className ?? ""}`}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

function Toggle({ id, label, hint, checked, onChange }: { id: string; label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <Label htmlFor={id}>{label}</Label>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

function DeleteButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="destructive" disabled={pending}>
          Delete
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Delete {name}?</AlertDialogTitle>
        <AlertDialogDescription>This removes the product and its photos and videos. It can&apos;t be undone.</AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction
            onClick={() =>
              start(async () => {
                const res = await deleteProduct(id);
                if (res.ok) {
                  toast.success(`${name} deleted.`);
                  router.push("/dashboard/products");
                } else toast.error(res.error);
              })
            }
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
