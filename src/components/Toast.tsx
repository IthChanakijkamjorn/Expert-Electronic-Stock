"use client";

import { useEffect, useState } from "react";

export type ToastKind = "saved" | "uploaded" | "deleted" | "copied" | "done" | "failed";
type Item = { id: number; kind: ToastKind; text?: string; leaving?: boolean };

const EVENT = "app-toast";

/** Shows a short message in the corner. `text` overrides the default label for `kind`. */
export function toast(kind: ToastKind, text?: string) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { kind, text } }));
}

export function Toaster({ labels }: { labels: Record<ToastKind, string> }) {
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    let next = 0;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const later = (fn: () => void, ms: number) => {
      const id = setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
    };
    const onToast = (e: Event) => {
      const { kind, text } = (e as CustomEvent<{ kind: ToastKind; text?: string }>).detail;
      const id = ++next;
      setItems((xs) => [...xs.slice(-3), { id, kind, text }]);
      const ttl = kind === "failed" ? 6000 : 3000;
      later(() => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, leaving: true } : x))), ttl);
      later(() => setItems((xs) => xs.filter((x) => x.id !== id)), ttl + 250);
    };
    window.addEventListener(EVENT, onToast);
    return () => {
      window.removeEventListener(EVENT, onToast);
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="toast-host print:hidden" role="status" aria-live="polite">
      {items.map((x) => (
        <div key={x.id} className={`toast ${x.kind === "failed" ? "toast-error" : ""} ${x.leaving ? "toast-leave" : ""}`}>
          <span className="toast-icon" aria-hidden>{x.kind === "failed" ? "!" : "✓"}</span>
          <span className="min-w-0 break-words">{x.text || labels[x.kind]}</span>
          <button
            type="button"
            aria-label="×"
            className="ml-1 opacity-60 transition-opacity hover:opacity-100"
            onClick={() => setItems((xs) => xs.filter((y) => y.id !== x.id))}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
