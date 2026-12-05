"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { findProduct, findTier, bumpById } from "./catalog";
import { lineId, lineMeta, lineName, lineRegular, lineTotal, summarize, type Line } from "./pricing";

export { lineMeta, lineName, lineRegular, lineTotal, summarize, type Line };

type State = { lines: Line[]; code: string; protect?: boolean };

const CART_KEY = "mx-cart-v1";
const ORDER_KEY = "mx-order-v1";

const valid = (l: Line) => {
  const p = findProduct(l.handle);
  if (!p || typeof l.qty !== "number" || l.qty < 1) return false;
  if (l.bump) return Boolean(bumpById(l.bump));
  return Boolean(findTier(p, l.n)) && (!p.sized || Boolean(l.size));
};

function readCart(): State {
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<State>;
      if (Array.isArray(parsed.lines)) {
        return { lines: parsed.lines.filter(valid), code: typeof parsed.code === "string" ? parsed.code : "", protect: parsed.protect === true };
      }
    }
  } catch {
    /* storage unavailable: start empty */
  }
  return { lines: [], code: "" };
}
function writeCart(s: State) {
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(s));
  } catch {
    /* storage unavailable: cart lives in memory only */
  }
}

export type NewLine = Omit<Line, "id" | "qty">;
type Ctx = ReturnType<typeof summarize> & {
  lines: Line[];
  code: string;
  ready: boolean;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (line: NewLine, qty?: number, quiet?: boolean) => void;
  setQty: (id: string, qty: number) => void;
  changeTier: (id: string, n: number) => void;
  setCode: (code: string) => void;
  protect: boolean;
  setProtect: (on: boolean) => void;
  clear: () => void;
};

const CartContext = createContext<Ctx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ lines: [], code: "" });
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const ref = useRef<State>(state);

  useEffect(() => {
    const loaded = readCart();
    ref.current = loaded;
    setState(loaded);
    setReady(true);
    // Re-price once a minute so a sale that ends while the page is open drops off by itself.
    const t = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(t);
  }, []);

  const commit = useCallback((next: State) => {
    ref.current = next;
    writeCart(next);
    setState(next);
  }, []);

  const add = useCallback(
    (nl: NewLine, qty = 1, quiet = false) => {
      const cur = ref.current;
      const id = lineId(nl);
      const found = cur.lines.find((l) => l.id === id);
      const lines = found ? cur.lines.map((l) => (l.id === id ? { ...l, qty: l.qty + qty } : l)) : [...cur.lines, { ...nl, id, qty }];
      commit({ ...cur, lines });
      if (!quiet) setOpen(true);
    },
    [commit],
  );
  const setQty = useCallback(
    (id: string, qty: number) => {
      const cur = ref.current;
      const lines = qty <= 0 ? cur.lines.filter((l) => l.id !== id) : cur.lines.map((l) => (l.id === id ? { ...l, qty } : l));
      commit({ ...cur, lines });
    },
    [commit],
  );
  const changeTier = useCallback(
    (id: string, n: number) => {
      const cur = ref.current;
      const old = cur.lines.find((l) => l.id === id);
      if (!old) return;
      const moved = { ...old, n, qty: 1 };
      const nid = lineId(moved);
      const rest = cur.lines.filter((l) => l.id !== id);
      const existing = rest.find((l) => l.id === nid);
      const lines = existing ? rest.map((l) => (l.id === nid ? { ...l, qty: l.qty + 1 } : l)) : [...rest, { ...moved, id: nid }];
      if (old.qty > 1) lines.push({ ...old, qty: old.qty - 1 });
      commit({ ...cur, lines });
    },
    [commit],
  );
  const setCode = useCallback((code: string) => commit({ ...ref.current, code }), [commit]);
  const setProtect = useCallback((on: boolean) => commit({ ...ref.current, protect: on }), [commit]);
  const clear = useCallback(() => commit({ lines: [], code: "" }), [commit]);

  const value = useMemo<Ctx>(
    () => ({
      ...summarize(state.lines, state.code, state.protect === true, now),
      protect: state.protect === true,
      setProtect,
      lines: state.lines,
      code: state.code,
      ready,
      open,
      setOpen,
      add,
      setQty,
      changeTier,
      setCode,
      clear,
    }),
    [state, ready, open, now, add, setQty, changeTier, setCode, setProtect, clear],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): Ctx {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}

// ---- Post-purchase state for this browser tab: the order token and where we are in the offer funnel ----
export type OrderRef = { token: string; number: string; step: number; stage: "offer" | "down" };
export function saveOrderRef(o: OrderRef) {
  try {
    window.sessionStorage.setItem(ORDER_KEY, JSON.stringify(o));
  } catch {
    /* storage unavailable */
  }
}
export function loadOrderRef(): OrderRef | null {
  try {
    const raw = window.sessionStorage.getItem(ORDER_KEY);
    return raw ? (JSON.parse(raw) as OrderRef) : null;
  } catch {
    return null;
  }
}
