"use client";

import { createContext, use, useCallback, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import type { Settings } from "@/lib/types";
import type { LineItem } from "@/lib/whatsapp";

const SettingsContext = createContext<Settings | null>(null);

export function useSettings() {
  const s = use(SettingsContext);
  if (!s) throw new Error("useSettings must be used inside <ShopProviders>");
  return s;
}

type Bag = {
  items: LineItem[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (item: LineItem) => void;
  setQty: (index: number, qty: number) => void;
  remove: (index: number) => void;
  clear: () => void;
};

const BagContext = createContext<Bag | null>(null);

export function useBag() {
  const b = use(BagContext);
  if (!b) throw new Error("useBag must be used inside <ShopProviders>");
  return b;
}

const STORAGE_KEY = "bp-bag-v1";
const sameLine = (a: LineItem, b: LineItem) =>
  a.productId === b.productId && a.colour === b.colour && a.option === b.option;

// The bag lives in localStorage, read through useSyncExternalStore so the server
// render (empty bag) and the browser agree, and other open tabs stay in sync.
const EMPTY: LineItem[] = [];
const listeners = new Set<() => void>();
let cache: LineItem[] | null = null;

function readBag(): LineItem[] {
  if (cache) return cache;
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    cache = Array.isArray(parsed) ? parsed : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function setItems(update: (prev: LineItem[]) => LineItem[]) {
  cache = update(readBag());
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribeBag(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function ShopProviders({ settings, children }: { settings: Settings; children: ReactNode }) {
  const items = useSyncExternalStore(subscribeBag, readBag, () => EMPTY);
  const [open, setOpen] = useState(false);

  const add = useCallback((item: LineItem) => {
    setItems((prev) => {
      const i = prev.findIndex((p) => sameLine(p, item));
      if (i === -1) return [...prev, item];
      const next = [...prev];
      next[i] = { ...next[i], qty: Math.min(next[i].qty + item.qty, 10) };
      return next;
    });
    setOpen(true);
  }, []);

  const setQty = useCallback((index: number, qty: number) => {
    setItems((prev) => prev.map((p, i) => (i === index ? { ...p, qty: Math.max(1, Math.min(qty, 10)) } : p)));
  }, []);

  const remove = useCallback((index: number) => setItems((prev) => prev.filter((_, i) => i !== index)), []);
  const clear = useCallback(() => setItems(() => []), []);

  const bag = useMemo<Bag>(
    () => ({
      items,
      count: items.reduce((n, i) => n + i.qty, 0),
      subtotal: items.reduce((n, i) => n + i.qty * i.unitPrice, 0),
      open,
      setOpen,
      add,
      setQty,
      remove,
      clear,
    }),
    [items, open, add, setQty, remove, clear],
  );

  return (
    <SettingsContext value={settings}>
      <BagContext value={bag}>{children}</BagContext>
    </SettingsContext>
  );
}
