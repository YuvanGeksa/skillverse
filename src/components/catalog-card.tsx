import Link from "next/link";
import { ArrowUpRight, Blocks, Sparkles } from "lucide-react";
import type { CatalogItem } from "@/lib/catalog/types";
import { StatusPill } from "./status-pill";

export function CatalogCard({ item }: { item: CatalogItem }) {
  const href = `/${item.type === "skill" ? "skills" : "plugins"}/${item.slug}`;
  const Icon = item.type === "skill" ? Sparkles : Blocks;
  return <Link href={href} className="catalog-card group">
    <div className="catalog-card-top"><span className={`item-icon ${item.type}`}><Icon size={19} /></span><StatusPill status={item.integration_status} /></div>
    <div className="catalog-card-copy"><span className="eyebrow">{item.category}</span><h3>{item.name}</h3><p>{item.short_description}</p></div>
    <div className="catalog-card-bottom"><span>by {item.creator_name}</span><span className="card-arrow"><ArrowUpRight size={17} /></span></div>
  </Link>;
}
