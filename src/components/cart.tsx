"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartLine } from "@/lib/types";
import { syncVehicleToAccount, writeVehicleCookie } from "@/lib/vehicle-sync";

type CartCtx = {
  lines: CartLine[];
  count: number;
  ready: boolean;
  add: (productId: string, qty?: number, install?: boolean) => void;
  setQty: (productId: string, qty: number) => void;
  toggleInstall: (productId: string) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "souqauto_cart_v1";

function load(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CartLine[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Read the saved cart once in the browser (storage isn't available on the server).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLines(load());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {
      /* storage unavailable: cart lives in memory only */
    }
  }, [lines, ready]);

  const add = useCallback((productId: string, qty = 1, install = false) => {
    setLines((ls) => {
      const found = ls.find((l) => l.productId === productId);
      if (found) return ls.map((l) => (l.productId === productId ? { ...l, qty: l.qty + qty, install: l.install || install } : l));
      return [...ls, { productId, qty, install }];
    });
  }, []);

  const setQty = useCallback((productId: string, qty: number) => {
    setLines((ls) => (qty <= 0 ? ls.filter((l) => l.productId !== productId) : ls.map((l) => (l.productId === productId ? { ...l, qty } : l))));
  }, []);

  const toggleInstall = useCallback((productId: string) => {
    setLines((ls) => ls.map((l) => (l.productId === productId ? { ...l, install: !l.install } : l)));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(
    () => ({ lines, count: lines.reduce((n, l) => n + l.qty, 0), ready, add, setQty, toggleInstall, clear }),
    [lines, ready, add, setQty, toggleInstall, clear],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}

/** Saves the chosen vehicle on this device (cookie, read by server pages) and in the account if logged in. */
export async function saveVehicle(vehicleId: string) {
  writeVehicleCookie(vehicleId);
  // The car is already kept on this device; a failed account sync must not block the shopper.
  await syncVehicleToAccount().catch(() => {});
}
