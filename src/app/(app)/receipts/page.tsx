import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getDictionary } from "@/lib/i18n";
import { getRole } from "@/lib/role";
import { RequesterFilter, byRequester } from "@/components/RequesterFilter";
import { DraftList } from "@/components/DraftList";
import { money } from "@/lib/quotation";
import { EmptyState } from "@/components/EmptyState";

export default async function ReceiptsPage({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
  const { r: sel = "" } = await searchParams;
  const role = await getRole();
  if (role !== "admin" && role !== "manager") redirect("/documents");
  const { lang, t } = await getDictionary();
  const supabase = await createClient();
  const { data: all } = await supabase
    .from("receipts").select("id, number, receipt_date, customer, lines, status, updated_at, requester").order("updated_at", { ascending: false }).limit(200);
  const drafts = (all ?? []).filter((r) => r.status === "draft");
  const finals = (all ?? []).filter((r) => r.status === "final").sort((a, b) => (b.number ?? "").localeCompare(a.number ?? ""));
  const data = byRequester(finals, sel);
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">{t.receipt}</h1>
        <Link href="/receipts/new" className="btn">{t.newReceipt}</Link>
      </div>
      <DraftList rows={drafts} base="/receipts" kind="receipts" t={t} lang={lang} />
      <RequesterFilter rows={finals} selected={sel} base="/receipts" t={t} />
      <div className="card overflow-x-auto p-4">
        {data?.length ? (
          <table className="data-table w-full text-left text-sm">
            <thead><tr><th className="py-2 pr-3">{t.invNumber}</th><th className="pr-3">{t.invDate}</th><th className="pr-3">{t.invCustomer}</th><th className="pr-3">{t.requesterShort}</th><th className="pr-3 text-right">{t.invGrandTotal}</th><th /></tr></thead>
            <tbody>
              {data.map((r) => (
                <tr key={r.id} className="border-t border-zinc-100">
                  <td className="py-2 pr-3"><Link href={`/receipts/${r.id}`} className="font-semibold text-navy underline">{r.number}</Link></td>
                  <td className="pr-3">{new Date(r.receipt_date).toLocaleDateString(lang === "th" ? "th-TH" : "en-GB", { timeZone: "Asia/Bangkok" })}</td>
                  <td className="pr-3">{r.customer}</td>
                  <td className="pr-3">{r.requester || "—"}</td>
                  <td className="pr-3 text-right">{money((r.lines as { amount: number }[]).reduce((s, l) => s + Number(l.amount), 0))}</td>
                  <td><a href={`/receipts/${r.id}/pdf?download=1`} className="btn-ghost">PDF</a> <a href={`/receipts/${r.id}/xlsx`} className="btn-ghost" title="Download Excel">XLS</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState text={t.noItems} icon="🧾" action={{ href: "/receipts/new", label: t.newReceipt }} />
        )}
      </div>
    </section>
  );
}
