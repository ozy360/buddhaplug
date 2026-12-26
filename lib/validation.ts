import { z } from "zod";
import { CATEGORY_IDS, MAX_PHOTOS } from "./types";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a colour like #1a1a1a");
const optionalText = (max: number) =>
  z.string().trim().max(max).optional().transform((v) => (v ? v : undefined));

export const productSchema = z
  .object({
    name: z.string().trim().min(2, "Add a name").max(120),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and dashes only")
      .max(100),
    brand: z.string().trim().min(1, "Add a brand").max(60),
    category: z.enum(CATEGORY_IDS),
    condition: z.enum(["new", "pre-owned"]),
    grade: z.enum(["A", "B"]).optional(),
    battery: z.number("Numbers only").int("Whole numbers only").min(1, "Between 1 and 100").max(100, "Between 1 and 100").optional(),
    price: z.number("Add a price, numbers only").int("Whole numbers only").min(0, "Price can't be negative"),
    stock: z.number("Add how many you have, or 0").int("Whole numbers only").min(0, "Can't be below 0"),
    tag: optionalText(24),
    specs: optionalText(80),
    blurb: z.string().trim().max(400).default(""),
    colours: z.array(z.object({ name: z.string().trim().min(1).max(40), hex })).max(12),
    options: z.array(z.object({ label: z.string().trim().min(1).max(40), add: z.number().int() })).max(12),
    media: z
      .array(
        z.object({
          kind: z.enum(["image", "video"]),
          url: z.url(),
          key: z.string().max(300).optional(),
          alt: z.string().max(200).optional(),
          poster: z.url().optional(),
        }),
      )
      .min(1, "Add at least one photo.")
      .max(MAX_PHOTOS, `No more than ${MAX_PHOTOS} photos.`),
    featured: z.boolean(),
    published: z.boolean(),
    sortOrder: z.number().int("Whole numbers only").default(0),
  })
  .transform((p) =>
    p.condition === "new" ? { ...p, grade: undefined, battery: undefined } : p,
  );

export type ProductFormValues = z.input<typeof productSchema>;

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Set an opening and a closing time, or switch the day off");

export const settingsSchema = z.object({
  name: z.string().trim().min(1, "Add the shop name").max(60),
  tagline: z.string().trim().max(80),
  whatsapp: z
    .string()
    .transform((v) => v.replace(/\D/g, ""))
    .pipe(z.string().min(8, "Use the full international number, e.g. 2349018371235").max(15)),
  address: z.array(z.string().trim().max(120)).max(5),
  mapsLink: z.url("Paste the whole link, starting with https://").or(z.literal("")),
  currency: z.object({ code: z.string().length(3), locale: z.string().min(2).max(10) }),
  delivery: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(30),
        label: z.string().trim().min(1, "Give each delivery option a name").max(60),
        price: z.number().int("Whole numbers only").min(0, "A price can't be below 0"),
        note: z.string().trim().max(80),
      }),
    )
    .min(1)
    .max(6),
  hours: z.array(z.tuple([time, time]).nullable()).length(7),
  warrantyMonths: z.number().int("Whole months only").min(0, "Between 0 and 36").max(36, "Between 0 and 36"),
  returnDays: z.number().int("Whole days only").min(0, "Between 0 and 90").max(90, "Between 0 and 90"),
  repairQuoteTime: z.string().trim().max(40),
  instagram: z.string().trim().max(41).transform((v) => v.replace(/^@/, "")),
  tiktok: z.string().trim().max(41).transform((v) => v.replace(/^@/, "")),
  heroProduct: z.string().trim().max(64),
});
