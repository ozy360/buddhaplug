import { cookies } from "next/headers";
import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { getStorage } from "@/lib/uploads";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-auth";
import { MAX_PHOTOS } from "@/lib/types";

const f = createUploadthing();

/**
 * Product photos, uploaded from the dashboard. Only a signed-in admin can upload.
 * The browser has already shrunk them to WebP (lib/compress.ts), so anything else is refused.
 */
export const uploadRouter = {
  productImage: f({ "image/webp": { maxFileSize: "2MB", maxFileCount: MAX_PHOTOS } })
    .middleware(async ({ files }) => {
      const token = (await cookies()).get(ADMIN_COOKIE)?.value;
      if (!(await verifySessionToken(token))) throw new UploadThingError("Sign in to the dashboard to upload photos.");
      // If the check itself fails, carry on: UploadThing enforces the limit too.
      const storage = await getStorage();
      const incoming = files.reduce((n, file) => n + file.size, 0);
      if (storage && storage.used + incoming > storage.limit) {
        throw new UploadThingError("Photo storage is full. Delete old photos or upgrade UploadThing, then try again.");
      }
      return {};
    })
    .onUploadComplete(({ file }) => ({ url: file.ufsUrl, key: file.key })),
} satisfies FileRouter;

export type UploadRouter = typeof uploadRouter;
