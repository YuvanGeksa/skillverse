import { createClient } from "@supabase/supabase-js";
import { seedCatalog } from "./seed";
import type { CatalogItem, CatalogQuery } from "./types";

function getPublicCatalogClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

function matches(item: CatalogItem, filters: CatalogQuery) {
  if (filters.type && item.type !== filters.type) return false;
  if (filters.category && filters.category !== "All" && item.category !== filters.category) return false;
  if (filters.query) {
    const q = filters.query.toLocaleLowerCase();
    const haystack = [item.name, item.short_description, item.description, item.category, ...item.tags].join(" ").toLocaleLowerCase();
    if (!haystack.includes(q)) return false;
  }
  return true;
}

function normalizeRow(row: Record<string, unknown>): CatalogItem {
  const profile = row.profiles as { display_name?: string } | null;
  return {
    id: String(row.id), slug: String(row.slug), type: row.type as CatalogItem["type"],
    name: String(row.name), short_description: String(row.short_description ?? ""), description: String(row.description ?? ""),
    category: String(row.category ?? "Other"), tags: (row.tags as string[] | null) ?? [], version: String(row.version ?? "1.0.0"),
    creator_name: profile?.display_name ?? String(row.creator_display_name ?? "SkillVerse Creator"),
    compatibility: (row.compatibility as CatalogItem["compatibility"]) ?? [],
    status: row.status as CatalogItem["status"], integration_status: (row.integration_status as CatalogItem["integration_status"]) ?? "coming_soon",
    instructions_md: row.instructions_md ? String(row.instructions_md) : undefined,
    distribution_method: row.distribution_method ? String(row.distribution_method) : undefined,
    capabilities: (row.capabilities as string[] | null) ?? [], permissions: (row.permissions as string[] | null) ?? [],
    updated_at: String(row.updated_at ?? row.created_at ?? new Date().toISOString()),
  };
}

export async function getCatalogItems(filters: CatalogQuery = {}): Promise<CatalogItem[]> {
  const client = getPublicCatalogClient();
  if (!client) return seedCatalog.filter(item => matches(item, filters));

  let query = client.from("catalog_items").select("*").eq("status", "published").order("updated_at", { ascending: false });
  if (filters.type) query = query.eq("type", filters.type);
  if (filters.category && filters.category !== "All") query = query.eq("category", filters.category);
  if (filters.query) {
    const safeQuery = filters.query.replace(/[,%()]/g, " ").trim().slice(0, 120);
    if (safeQuery) query = query.or(`name.ilike.%${safeQuery}%,short_description.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%`);
  }
  const { data, error } = await query;
  if (error) throw new Error("Catalog data could not be loaded.");
  const rows = (data ?? []).map((row) => normalizeRow(row as Record<string, unknown>));
  // A curated starter catalog keeps a fresh, empty database from making the marketplace look broken.
  return rows.length ? rows : seedCatalog.filter(item => matches(item, filters));
}

export async function getCatalogItemBySlug(type: CatalogItem["type"], slug: string): Promise<CatalogItem | null> {
  const client = getPublicCatalogClient();
  if (!client) return seedCatalog.find(item => item.type === type && item.slug === slug) ?? null;
  const { data, error } = await client.from("catalog_items").select("*").eq("type", type).eq("slug", slug).eq("status", "published").maybeSingle();
  if (error) throw new Error("Catalog item could not be loaded.");
  if (data) return normalizeRow(data as Record<string, unknown>);
  return seedCatalog.find(item => item.type === type && item.slug === slug) ?? null;
}

export async function getCatalogCategories(type?: CatalogItem["type"]): Promise<string[]> {
  const items = await getCatalogItems({ type });
  return ["All", ...Array.from(new Set(items.map(item => item.category))).sort()];
}
