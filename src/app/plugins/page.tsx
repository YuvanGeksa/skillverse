import type { Metadata } from "next";
import { getCatalogCategories, getCatalogItems } from "@/lib/catalog/repository";
import { CatalogExplorer } from "@/components/catalog-explorer";

export const metadata: Metadata = { title: "Plugins Marketplace" };

export default async function PluginsPage() {
  const [items, categories] = await Promise.all([getCatalogItems({ type: "plugin" }), getCatalogCategories("plugin")]);
  return <section className="page-wrap catalog-page"><div className="page-intro"><span className="eyebrow">The plugins marketplace</span><h1>Connect AI<br/><span>to the tools you use.</span></h1><p>Explore integrations with transparent capability, authentication, and permission details.</p></div><CatalogExplorer items={items} categories={categories} kind="plugin" /></section>;
}
