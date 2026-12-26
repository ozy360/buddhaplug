"use client";

import { ArrowLeft, ArrowRight, Loader2, Trash2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { toWebp } from "@/lib/compress";
import { formatBytes } from "@/lib/format";
import { MAX_PHOTOS, type Media } from "@/lib/types";
import { useUploadThing } from "@/lib/uploadthing";
import { cn } from "@/lib/utils";
import { FormSection } from "../ui";

/** Originals can be big (they are shrunk first), but not so big that a phone runs out of memory. */
const MAX_MB = 40;

/** Product photos: drag in or choose several, shrink to WebP, upload to UploadThing, pick the cover, remove. */
export function MediaUploader({
  media,
  onChange,
  onBusyChange,
  ready,
  error,
}: {
  media: Media[];
  /** Takes an updater, so edits made while photos upload aren't lost. */
  onChange: (update: (m: Media[]) => Media[]) => void;
  onBusyChange: (busy: boolean) => void;
  ready: boolean;
  error?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [shrinking, setShrinking] = useState<{ done: number; total: number } | null>(null);
  const { startUpload, isUploading } = useUploadThing("productImage", {
    onUploadProgress: setProgress,
    onUploadError: (e) => {
      toast.error(e.message || "Upload failed. Try again.");
    },
  });

  const busy = isUploading || shrinking !== null;

  async function upload(files: FileList | File[]) {
    if (!ready) {
      toast.error("Photo uploads aren't set up yet. Add UPLOADTHING_TOKEN to the environment, then restart.");
      return;
    }
    if (busy) return;
    let list = [...files].filter((f) => {
      if (!f.type.startsWith("image/")) {
        toast.error(`${f.name}: only photos can be uploaded.`);
        return false;
      }
      if (f.size > MAX_MB * 1024 * 1024) {
        toast.error(`${f.name}: too big. Max ${MAX_MB} MB.`);
        return false;
      }
      return true;
    });
    const room = MAX_PHOTOS - media.length;
    if (list.length > room) {
      toast.error(`A product can have ${MAX_PHOTOS} photos. ${room > 0 ? `Adding the first ${room}.` : "Remove one first."}`);
      list = list.slice(0, Math.max(0, room));
    }
    if (!list.length) return;

    onBusyChange(true);
    try {
      // One at a time: phones run out of memory with several big photos open.
      const small: File[] = [];
      let before = 0;
      for (const [i, file] of list.entries()) {
        setShrinking({ done: i + 1, total: list.length });
        try {
          small.push(await toWebp(file));
          before += file.size;
        } catch {
          toast.error(`${file.name}: this browser can't open it. Save it as JPG and try again.`);
        }
      }
      setShrinking(null);
      if (!small.length) return;
      setProgress(0);
      const res = await startUpload(small);
      if (!res?.length) return;
      onChange((m) => [...m, ...res.map((r) => ({ kind: "image" as const, url: r.ufsUrl, key: r.key, alt: "" }))]);
      const after = small.reduce((n, f) => n + f.size, 0);
      toast.success(`${res.length} ${res.length === 1 ? "photo" : "photos"} added. ${formatBytes(before)} shrunk to ${formatBytes(after)}.`);
    } finally {
      setShrinking(null);
      onBusyChange(false);
    }
  }

  const makeCover = (i: number) => {
    onChange((prev) => [prev[i], ...prev.filter((_, j) => j !== i)]);
    rowRef.current?.scrollTo({ left: 0, behavior: "smooth" });
  };

  // Which way the row can still slide; both false when every photo fits.
  const rowRef = useRef<HTMLOListElement>(null);
  const [slide, setSlide] = useState({ back: false, on: false });
  const measure = () => {
    const el = rowRef.current;
    if (!el) return;
    const back = el.scrollLeft > 4;
    const on = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setSlide((prev) => (prev.back === back && prev.on === on ? prev : { back, on }));
  };
  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    const watch = new ResizeObserver(measure); // also reports once at the start
    watch.observe(el);
    return () => watch.disconnect();
  }, [media.length]);
  const slideBy = (dir: 1 | -1) => {
    const el = rowRef.current;
    const step = (el?.firstElementChild?.clientWidth ?? 0) + 8; // one photo and the gap
    el?.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    // The whole card takes dropped photos.
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (e.dataTransfer.files.length) void upload(e.dataTransfer.files);
      }}
      className={cn("rounded-2xl", dragging && "ring-2 ring-foreground")}
    >
      <FormSection
        title="Photos"
        hint="The first one is the cover. Portrait photos of the actual device work best."
        action={
          <>
            <Button type="button" onClick={() => inputRef.current?.click()} disabled={busy} aria-invalid={Boolean(error)} aria-describedby={error ? "media-error" : undefined}>
              {busy ? (
                <>
                  <Loader2 className="animate-spin" /> {shrinking ? `Shrinking ${shrinking.done} of ${shrinking.total}…` : `Uploading… ${progress}%`}
                </>
              ) : media.length ? (
                "Add more photos"
              ) : (
                "Add photos"
              )}
            </Button>
            {error && (
              <p id="media-error" role="alert" className="mt-2 text-xs text-destructive">
                {error}
              </p>
            )}
            <input
              ref={inputRef}
              type="file"
              multiple
              accept="image/*"
              className="sr-only"
              tabIndex={-1}
              aria-label="Choose photos"
              onChange={(e) => {
                if (e.target.files?.length) void upload(e.target.files);
                e.target.value = "";
              }}
            />
          </>
        }
      >
        {/* Phones: one row to swipe, the next photo peeking in so it's clear there are more. Wider screens: all of them in a grid. */}
        {media.length > 0 && (
          <div className="space-y-3">
            <ol
              ref={rowRef}
              onScroll={measure}
              tabIndex={media.length > 1 ? 0 : undefined}
              aria-label="Photos"
              className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain rounded-lg sm:grid sm:grid-cols-3 sm:overflow-visible"
            >
              {media.map((m, i) => (
                <li key={m.url} className={cn("shrink-0 snap-start sm:w-auto", media.length > 1 ? "w-[82%]" : "w-full")}>
                  <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
                    {m.kind === "image" || m.poster ? (
                      <Image src={m.kind === "image" ? m.url : m.poster!} alt={m.alt || `Photo ${i + 1}`} fill sizes="(min-width: 640px) 240px, 85vw" className="object-cover" />
                    ) : (
                      <span className="grid h-full place-items-center text-xs">Video</span>
                    )}
                    {i === 0 ? (
                      <span className="absolute top-2 left-2 flex h-8 items-center rounded-md bg-card px-3 text-xs">Cover</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => makeCover(i)}
                        aria-label={`Make photo ${i + 1} the cover`}
                        className="absolute top-2 left-2 flex h-8 items-center rounded-md bg-card px-3 text-xs underline-offset-4 after:absolute after:-inset-2 hover:underline"
                      >
                        Make cover
                      </button>
                    )}
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => onChange((prev) => prev.filter((x) => x.url !== m.url))}
                      aria-label={`Delete photo ${i + 1}`}
                      title="Delete"
                      className="absolute top-2 right-2 bg-card text-destructive hover:bg-accent hover:text-destructive"
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </li>
              ))}
            </ol>
            {(slide.back || slide.on) && (
              <div className="flex justify-end gap-2 sm:hidden">
                <Button type="button" size="icon" variant="secondary" disabled={!slide.back} onClick={() => slideBy(-1)} aria-label="Previous photo">
                  <ArrowLeft />
                </Button>
                <Button type="button" size="icon" variant="secondary" disabled={!slide.on} onClick={() => slideBy(1)} aria-label="Next photo">
                  <ArrowRight />
                </Button>
              </div>
            )}
          </div>
        )}
      </FormSection>
    </div>
  );
}
