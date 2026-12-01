import { createClient } from "@/lib/supabase/server";
import { fetchAll } from "@/lib/fetchAll";
import { xlsxResponse } from "@/lib/excel";
import { fileBase, productsXlsx } from "@/lib/productSheet";
import { unitLabel } from "@/lib/unit";
import { fetchWebsiteContent, fileNameOf, type SpecTab } from "@/lib/website";

// Same layout as the import template, so the file can be edited and imported back.
export async function GET(req: Request) {
  const low = new URL(req.url).searchParams.has("low");
  const supabase = await createClient();
  const { error } = await supabase.from("products").select("id").limit(1);
  if (error) return new Response("forbidden", { status: 403 });
  const products = await fetchAll((from, to) =>
    supabase
      .from("products")
      .select("id, brand, model, name, category, sub_category, description, short_description, image_path, website_datasheet_id, unit, on_website, at_a_glance, specifications, sanity_id")
      .eq("active", true).order("brand").order("model").range(from, to),
  );
  const stock = await fetchAll((from, to) => supabase.from("product_stock").select("id, stock").eq("active", true).order("id").range(from, to));
  const qty = new Map(stock.map((s) => [s.id, s.stock as number]));
  const sheetIds = products.map((p) => p.website_datasheet_id).filter(Boolean) as string[];
  const sheets = new Map<string, string>();
  for (let i = 0; i < sheetIds.length; i += 200) {
    const { data } = await supabase.from("product_files").select("id, file_name").in("id", sheetIds.slice(i, i + 200));
    data?.forEach((f) => sheets.set(f.id, f.file_name));
  }

  // Text that only exists on the website is copied in; what the back office has itself always wins.
  const site = await fetchWebsiteContent();
  const rows = products
    .filter((p) => !low || (qty.get(p.id) ?? 0) < 5)
    .map((p) => {
      // Filled in from Brand + Model so the file is complete and photos/datasheets follow one naming rule.
      const base = p.brand && p.model ? fileBase(p.brand, p.model) : null;
      const current = p.image_path ? fileNameOf(p.image_path) : null;
      const ext = current?.match(/\.(png|jpe?g|webp)$/i)?.[1].toLowerCase() ?? "png";
      const web = p.sanity_id ? site.get(p.sanity_id) : undefined;
      const specs = (p.specifications as SpecTab[] | null) ?? [];
      return {
        brand: p.brand,
        model: p.model,
        name: p.name || [p.brand, p.model].filter(Boolean).join(" ") || null,
        category: p.category,
        subCategory: p.sub_category,
        description: p.description,
        shortDescription: p.short_description,
        image: base ? `${base}.${ext}` : current,
        datasheet: base ? `${base}.pdf` : p.website_datasheet_id ? sheets.get(p.website_datasheet_id) ?? null : null,
        quantity: qty.get(p.id) ?? 0,
        unit: unitLabel(p.unit),
        website: p.on_website,
        atAGlance: p.at_a_glance?.length ? p.at_a_glance : web?.atAGlance ?? null,
        specifications: specs.length ? specs : web?.specifications ?? null,
      };
    });
  return xlsxResponse(await productsXlsx(rows), low ? "low-stock" : "products");
}
