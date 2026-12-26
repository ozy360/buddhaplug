import "server-only";
import { UTApi } from "uploadthing/server";

/** Photo uploads work once UPLOADTHING_TOKEN is set (UploadThing dashboard → API Keys). */
export const hasUploads = Boolean(process.env.UPLOADTHING_TOKEN);

/** Deletes files from UploadThing by key. Best-effort: a failure never blocks a save. */
export async function deleteUploads(keys: Iterable<string>) {
  const list = [...keys];
  if (!hasUploads || list.length === 0) return;
  try {
    await new UTApi().deleteFiles(list);
  } catch {
    // Orphaned files can be cleared from the UploadThing dashboard.
  }
}

/**
 * Space used by product photos, and the plan's limit. Both come from UploadThing,
 * so the limit (2 GB on the free plan) goes up by itself after an upgrade.
 * Null when it can't be read.
 */
export async function getStorage(): Promise<{ used: number; limit: number; files: number } | null> {
  if (!hasUploads) return null;
  // One retry, so a brief network blip doesn't show as an error.
  for (let attempt = 1; ; attempt++) {
    try {
      const u = await new UTApi().getUsageInfo();
      return { used: u.totalBytes, limit: u.limitBytes, files: u.filesUploaded };
    } catch (err) {
      if (attempt < 2) continue;
      console.error("Couldn't read photo storage:", err);
      return null;
    }
  }
}
