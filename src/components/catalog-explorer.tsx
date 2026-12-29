"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { CatalogItem } from "@/lib/catalog/types";
import { CatalogCard } from "./catalog-card";

export function CatalogExplorer({ items, categories, kind }: { items: CatalogItem[]; categories: string[]; kind: "skill" | "plugin" }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const filtered = useMemo(() => items.filter(item => {
    const matchesCategory = category === "All" || item.category === category;
    const text = [item.name, item.short_description, item.description, item.category, ...item.tags].join(" ").toLowerCase();
    return matchesCategory && text.includes(query.toLowerCase().trim());
  }), [items, query, category]);

  return <>
    <div className="catalog-controls">
      <label className="search-field"><Search size={18} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder={`Search ${kind === "skill" ? "skills" : "plugins"}...`} aria-label="Search catalog" />{query && <button onClick={() => setQuery("")} aria-label="Clear search"><X size={16} /></button>}</label>
      <label className="filter-field"><SlidersHorizontal size={16} /><span className="sr-only">Filter category</span><select value={category} onChange={event => setCategory(event.target.value)}>{categories.map(cat => <option key={cat}>{cat}</option>)}</select></label>
    </div>
    <div className="results-meta"><span>{filtered.length} {filtered.length === 1 ? "item" : "items"}</span><span>{category === "All" ? "All categories" : category}</span></div>
    {filtered.length ? <div className="catalog-grid">{filtered.map(item => <CatalogCard key={item.id} item={item} />)}</div> : <div className="empty-state"><span className="empty-icon"><Search size={22} /></span><h3>No results found</h3><p>Try another keyword or choose a different category.</p><button className="button button-secondary" onClick={() => { setQuery(""); setCategory("All"); }}>Clear filters</button></div>}
  </>;
}
