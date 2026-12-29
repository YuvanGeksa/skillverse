import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, Bookmark, Command, PlugZap, UserRound } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SignOutButton } from "@/components/sign-out-button";
import { getCatalogItems } from "@/lib/catalog/repository";

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <section className="page-wrap dashboard-page"><div className="page-intro"><span className="eyebrow">Personal dashboard</span><h1>Your workspace,<br/><span>in one place.</span></h1><p>Connect Supabase to enable your account and saved library.</p><Link className="button button-primary" href="/login">Go to sign in</Link></div></section>;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/dashboard");
  const { count } = await supabase.from("saved_items").select("item_id", { count: "exact", head: true }).eq("user_id", user.id);
  const displayName = user.user_metadata?.display_name || user.email?.split("@")[0] || "there";
  const allItems = await getCatalogItems();
  return <section className="page-wrap dashboard-page"><div className="dashboard-heading"><div><span className="eyebrow">Your personal space</span><h1>Good to see you,<br/><span>{displayName}.</span></h1><p>Keep your AI toolkit organized and ready.</p></div><SignOutButton/></div><div className="dashboard-stats"><div className="stat-card"><span className="stat-icon"><Bookmark size={18}/></span><strong>{count ?? 0}</strong><span>Saved items</span></div><div className="stat-card"><span className="stat-icon"><PlugZap size={18}/></span><strong>0</strong><span>Connections</span></div><div className="stat-card"><span className="stat-icon"><UserRound size={18}/></span><strong>Member</strong><span>Account status</span></div></div><div className="dashboard-links"><Link href="/dashboard/saved"><span><Bookmark size={18}/></span><div><strong>Saved library</strong><small>All {count ?? 0} items you've saved</small></div><ArrowUpRight size={17}/></Link><Link href="/dashboard/connections"><span><Command size={18}/></span><div><strong>Connections</strong><small>Manage your MCP setup</small></div><ArrowUpRight size={17}/></Link><Link href="/connect"><span><PlugZap size={18}/></span><div><strong>Connect to AI</strong><small>One endpoint for your selected capabilities</small></div><ArrowUpRight size={17}/></Link></div><div className="dashboard-recommend"><div><span className="eyebrow">Keep exploring</span><h2>Build your collection.</h2></div><div className="mini-item-row">{allItems.slice(0, 2).map(item => <Link key={item.id} href={`/${item.type === "skill" ? "skills" : "plugins"}/${item.slug}`}>{item.name}<ArrowUpRight size={14}/></Link>)}</div></div></section>;
}
