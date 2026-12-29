import Link from "next/link";
import { redirect } from "next/navigation";
import { Bookmark, ArrowUpRight } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCatalogItems } from "@/lib/catalog/repository";
import { CatalogCard } from "@/components/catalog-card";

export default async function SavedItemsPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <section className="page-wrap catalog-page"><div className="page-intro"><span className="eyebrow">Your library</span><h1>Saved items.</h1><p>Connect your SkillVerse account to see your personal library.</p><Link className="button button-primary" href="/login">Sign in</Link></div></section>;
  const { data: { user } } = await supabase.auth.getUser(); if (!user) redirect("/login?next=/dashboard/saved");
  const { data } = await supabase.from("saved_items").select("item_id").eq("user_id", user.id);
  const ids = new Set((data ?? []).map(row => row.item_id));
  const catalog = await getCatalogItems(); const items = catalog.filter(item => ids.has(item.id));
  return <section className="page-wrap catalog-page"><div className="page-intro compact-intro"><span className="eyebrow">Your library</span><h1>Saved items<span className="brand-period">.</span></h1><p>Your personal collection of Skills and Plugins.</p></div>{items.length ? <div className="catalog-grid">{items.map(item => <CatalogCard key={item.id} item={item}/>)}</div> : <div className="empty-state"><span className="empty-icon"><Bookmark size={22}/></span><h3>Your library is empty</h3><p>Save a Skill or Plugin to keep it close.</p><Link href="/skills" className="button button-primary">Explore Skills <ArrowUpRight size={16}/></Link></div>}</section>;
}
