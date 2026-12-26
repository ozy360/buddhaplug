import "server-only";
import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { CATEGORY_IDS } from "./types";

const mediaSchema = new Schema(
  {
    kind: { type: String, enum: ["image", "video"], required: true },
    url: { type: String, required: true },
    key: String,
    alt: String,
    poster: String,
  },
  { _id: false },
);

const productSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    brand: { type: String, required: true },
    category: { type: String, enum: CATEGORY_IDS, required: true },
    condition: { type: String, enum: ["new", "pre-owned"], required: true },
    grade: { type: String, enum: ["A", "B"] },
    battery: Number,
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    tag: String,
    specs: String,
    blurb: { type: String, default: "" },
    colours: { type: [{ name: String, hex: String, _id: false }], default: [] },
    options: { type: [{ label: String, add: Number, _id: false }], default: [] },
    media: { type: [mediaSchema], default: [] },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const settingsSchema = new Schema(
  {
    _id: { type: String, default: "shop" },
    name: String,
    tagline: String,
    whatsapp: String,
    address: [String],
    mapsLink: String,
    currency: { code: String, locale: String },
    delivery: [{ id: String, label: String, price: Number, note: String, _id: false }],
    hours: [Schema.Types.Mixed],
    warrantyMonths: Number,
    returnDays: Number,
    repairQuoteTime: String,
    instagram: String,
    tiktok: String,
    heroProduct: String,
  },
  { timestamps: true },
);

export type ProductDoc = InferSchemaType<typeof productSchema> & { _id: mongoose.Types.ObjectId };
export type SettingsDoc = InferSchemaType<typeof settingsSchema>;

export const ProductModel =
  (mongoose.models.Product as Model<InferSchemaType<typeof productSchema>>) ??
  mongoose.model("Product", productSchema);
export const SettingsModel =
  (mongoose.models.Settings as Model<InferSchemaType<typeof settingsSchema>>) ??
  mongoose.model("Settings", settingsSchema);
