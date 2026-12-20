import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { supabase } from "@/integrations/supabase/client";
import { addSku, removeSku } from "@/lib/catalog";
import { useAuth } from "./use-auth";

// Signed-out visitors keep their bag on this device; signed-in customers keep it in their
// account (cart_items), and a device bag is merged into the account at sign-in.
const STORAGE_KEY = "brighthaven.bag.v1";
// The bag saved under the earlier store name is still read, so nobody loses a saved bag.
const LEGACY_STORAGE_KEY = "rookfold.bag.v1";
const EMPTY: string[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedList: string[] = EMPTY;

function readLocal(): string[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY) ?? window.localStorage.getItem(LEGACY_STORAGE_KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cachedRaw) return cachedList;
  cachedRaw = raw;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cachedList = Array.isArray(parsed)
      ? parsed.filter((s): s is string => typeof s === "string")
      : EMPTY;
  } catch {
    cachedList = EMPTY;
  }
  return cachedList;
}

function writeLocal(skus: string[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(skus));
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // Storage unavailable: the bag lasts for this page only.
    cachedRaw = JSON.stringify(skus);
    cachedList = skus;
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

type CartValue = {
  skus: string[];
  has: (sku: string) => boolean;
  add: (sku: string) => void;
  remove: (sku: string) => void;
};

const CartContext = createContext<CartValue>({
  skus: EMPTY,
  has: () => false,
  add: () => {},
  remove: () => {},
});

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const queryClient = useQueryClient();
  const local = useSyncExternalStore(subscribe, readLocal, () => EMPTY);
  const key = useMemo(() => ["cart", userId] as const, [userId]);

  const remote = useQuery({
    queryKey: key,
    enabled: userId !== null,
    queryFn: async () => {
      const { data, error } = await supabase.from("cart_items").select("sku").order("added_at");
      if (error) throw error;
      return data.map((r) => r.sku);
    },
  });

  const change = useMutation({
    mutationFn: async (input: { sku: string; op: "add" | "remove" }) => {
      if (!userId) return;
      const result =
        input.op === "add"
          ? await supabase
              .from("cart_items")
              .upsert({ user_id: userId, sku: input.sku }, { ignoreDuplicates: true })
          : await supabase.from("cart_items").delete().eq("user_id", userId).eq("sku", input.sku);
      if (result.error) throw result.error;
    },
    onMutate: (input) => {
      queryClient.setQueryData<string[]>(key, (prev = []) =>
        input.op === "add" ? addSku(prev, input.sku) : removeSku(prev, input.sku),
      );
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  });
  const mutate = change.mutate;

  // Move a device bag into the account once per sign-in.
  const merging = useRef(false);
  useEffect(() => {
    if (!userId || local.length === 0 || merging.current) return;
    merging.current = true;
    void supabase
      .from("cart_items")
      .upsert(
        local.map((sku) => ({ user_id: userId, sku })),
        { ignoreDuplicates: true },
      )
      .then(({ error }) => {
        if (!error) writeLocal([]);
        merging.current = false;
        void queryClient.invalidateQueries({ queryKey: ["cart", userId] });
      });
  }, [userId, local, queryClient]);

  const skus = userId ? (remote.data ?? EMPTY) : local;

  const add = useCallback(
    (sku: string) => {
      if (userId) mutate({ sku, op: "add" });
      else writeLocal(addSku(readLocal(), sku));
    },
    [userId, mutate],
  );
  const remove = useCallback(
    (sku: string) => {
      if (userId) mutate({ sku, op: "remove" });
      else writeLocal(removeSku(readLocal(), sku));
    },
    [userId, mutate],
  );

  const value = useMemo<CartValue>(
    () => ({ skus, has: (sku) => skus.includes(sku), add, remove }),
    [skus, add, remove],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartValue {
  return useContext(CartContext);
}
