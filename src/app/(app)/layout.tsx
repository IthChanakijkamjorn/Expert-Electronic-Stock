import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getDictionary } from "@/lib/i18n";
import { LangSwitch } from "@/lib/i18n/LangSwitch";
import { getRole } from "@/lib/role";
import IdleLogout from "@/components/IdleLogout";
import { MobileNav, type NavItem } from "@/components/MobileNav";
import { Toaster } from "@/components/Toast";
import { signOut } from "../login/actions";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims) redirect("/login");

  const { lang, t } = await getDictionary();
  const [role, { data: aalOk }] = await Promise.all([getRole(), supabase.rpc("aal_ok")]);
  if (aalOk === false) redirect("/login/mfa");
  const manager = role === "admin" || role === "manager";
  const nav: NavItem[] = [
    { href: "/", label: t.dashboard },
    {
      href: "/products",
      label: t.navStock,
      children: [
        { href: "/products", label: t.products },
        { href: "/movements", label: t.movements },
        { href: "/stock-list", label: t.stockList },
        ...(manager ? [{ href: "/goods-receipts", label: t.goodsReceived }] : []),
      ],
    },
    {
      href: "/documents",
      label: t.documents,
      children: [
        { href: "/invoices", label: t.taxInvoices },
        { href: "/quotations", label: t.quotation },
        { href: "/receipts", label: t.receipt },
        ...(manager ? [{ href: "/quotations/compare", label: t.dash.compare }] : []),
      ],
    },
    {
      href: "/projects",
      label: t.projects,
      children: [
        { href: "/projects", label: t.projects },
        { href: "/floorplans", label: t.floorPlans },
        { href: "/cad", label: lang === "th" ? "รูปเป็น CAD" : "Photo to CAD" },
      ],
    },
    ...(role === "admin"
      ? [{ href: "/users", label: t.navAdmin, children: [{ href: "/users", label: t.users }, { href: "/audit", label: t.auditLog }] }]
      : []),
  ];

  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-40 print:hidden bg-navy text-white shadow-[0_12px_30px_rgba(0,0,0,0.28)]">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-3 px-4 py-2 lg:flex-nowrap lg:gap-5 lg:py-3">
          <Link href="/" className="flex min-w-0 flex-1 items-center gap-3 lg:flex-none lg:shrink-0">
            <Image src="/logo.png" alt="" width={36} height={36} priority />
            <span className="truncate font-serif text-sm font-semibold sm:text-base lg:text-[15px] xl:text-lg">
              Expert Electronic &amp; Communication
            </span>
          </Link>
          <div className="contents lg:hidden">
            <div className="ml-auto shrink-0"><LangSwitch current={lang} /></div>
            <MobileNav items={nav} menuLabel={t.ui.menu}>
              <Link href="/account" className="text-sm font-semibold text-white/80 hover:text-white">{t.account}</Link>
              <form action={signOut} className="ml-auto">
                <button className="text-sm font-semibold text-white/80 hover:text-white">{t.logout}</button>
              </form>
            </MobileNav>
          </div>
          <div className="hidden lg:flex lg:items-center lg:gap-6">
          <nav className="flex flex-nowrap gap-x-6 whitespace-nowrap text-[13px] font-semibold tracking-[0.03em]">
            {nav.map((n) => (
              <div key={n.label} className="group relative">
                <Link href={n.href} className="nav-link">
                  {n.label}
                  {n.children && " ▾"}
                </Link>
                {n.children && (
                  <div className="nav-menu">
                    <div className="flex flex-col rounded-lg bg-navy py-1 shadow-xl ring-1 ring-white/15">
                      {n.children.map((c) => (
                        <Link key={c.href} href={c.href} className="whitespace-nowrap px-4 py-2 text-white/80 transition-colors hover:bg-white/10 hover:pl-5 hover:text-white">
                          {c.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-3 whitespace-nowrap">
            <Link href="/account" className="text-[13px] font-semibold tracking-[0.03em] text-white/80 transition-colors hover:text-white">{t.account}</Link>
            <LangSwitch current={lang} />
            <form action={signOut}>
              <button className="text-[13px] font-semibold tracking-[0.03em] text-white/80 transition-colors hover:text-white">
                {t.logout}
              </button>
            </form>
          </div>
          </div>
        </div>
      </header>
      <IdleLogout />
      <Toaster labels={t.ui} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-3 py-5 sm:p-4 sm:py-8">{children}</main>
    </div>
  );
}
