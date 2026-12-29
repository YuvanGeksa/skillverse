import type { Metadata } from "next";
import { getCatalogCategories, getCatalogItems } from "@/lib/catalog/repository";
import { CatalogExplorer } from "@/components/catalog-explorer";

export const metadata: Metadata = { title: "Skills Marketplace" };

export default async function SkillsPage() {
  const [items, categories] = await Promise.all([getCatalogItems({ type: "skill" }), getCatalogCategories("skill")]);
  return <section className="page-wrap catalog-page"><div className="page-intro"><span className="eyebrow">The skills marketplace</span><h1>Give your AI<br/><span>a better starting point.</span></h1><p>Find focused instructions and workflows for writing, research, development, and more.</p></div><CatalogExplorer items={items} categories={categories} kind="skill" /></section>;
}
