"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export type NavItem = { href: string; label: string; children?: { href: string; label: string }[] };

export function MobileNav({ items, menuLabel, children }: { items: NavItem[]; menuLabel: string; children?: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState<string | null>(null);
  const [seen, setSeen] = useState(pathname);
  if (seen !== pathname) {
    setSeen(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <>
      <button
        type="button"
        className="mnav-burger relative h-11 w-11 shrink-0 rounded-full transition-colors hover:bg-white/10 lg:hidden"
        aria-label={menuLabel}
        aria-expanded={open}
        aria-controls="mobile-nav"
        onClick={() => setOpen((o) => !o)}
      >
        <span className={open ? "top-[21px] rotate-45" : "top-[14px]"} />
        <span className={`top-[21px] ${open ? "opacity-0" : ""}`} />
        <span className={open ? "top-[21px] -rotate-45" : "top-[28px]"} />
      </button>
      <div id="mobile-nav" className="mnav-panel order-last w-full" data-open={open} inert={!open}>
        <div className="min-h-0">
          <nav className="flex max-h-[calc(100dvh-5rem)] flex-col gap-1 overflow-y-auto border-t border-white/15 pb-2 pt-3">
            {items.map((n) =>
              n.children ? (
                <div key={n.label}>
                  <button
                    type="button"
                    className={`mnav-link w-full ${n.children.some((c) => active(c.href)) ? "text-white" : ""}`}
                    aria-expanded={sub === n.label}
                    onClick={() => setSub((s) => (s === n.label ? null : n.label))}
                  >
                    {n.label}
                    <span className={`text-xs transition-transform duration-300 ${sub === n.label ? "rotate-180" : ""}`}>▾</span>
                  </button>
                  <div className="mnav-sub" data-open={sub === n.label}>
                    <div className="min-h-0 overflow-hidden">
                      <div className="ml-3 flex flex-col border-l border-white/15 pl-2">
                        {n.children.map((c) => (
                          <Link
                            key={c.href}
                            href={c.href}
                            className={`mnav-link text-sm ${active(c.href) ? "bg-white/10 text-white" : "text-white/70"}`}
                          >
                            {c.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <Link key={n.href} href={n.href} className={`mnav-link ${active(n.href) ? "bg-white/10 text-white" : ""}`}>
                  {n.label}
                </Link>
              ),
            )}
            {children && <div className="mt-2 flex items-center gap-4 border-t border-white/15 px-3 pt-3">{children}</div>}
          </nav>
        </div>
      </div>
    </>
  );
}
