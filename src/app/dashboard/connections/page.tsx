import Link from "next/link";
import { redirect } from "next/navigation";
import { Command, ExternalLink, ShieldCheck } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function ConnectionsPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <section className="page-wrap catalog-page"><div className="page-intro"><span className="eyebrow">Connections</span><h1>Your AI clients.</h1><p>Connect Supabase to manage account-level connection state.</p><Link href="/login" className="button button-primary">Sign in</Link></div></section>;
  const { data: { user } } = await supabase.auth.getUser(); if (!user) redirect("/login?next=/dashboard/connections");
  const { data } = await supabase.from("connections").select("id,client_name,status,last_seen_at,created_at").eq("user_id", user.id).order("created_at", { ascending: false });
  return <section className="page-wrap dashboard-page"><div className="page-intro compact-intro"><span className="eyebrow">Connection center</span><h1>Your AI clients<span className="brand-period">.</span></h1><p>Review the clients connected to your SkillVerse account.</p></div>{data?.length ? <div className="connection-list">{data.map(connection => <div key={connection.id}><span className="connection-icon"><Command size={20}/></span><div><strong>{connection.client_name}</strong><small>{connection.last_seen_at ? `Last seen ${new Date(connection.last_seen_at).toLocaleString()}` : "No activity recorded"}</small></div><span className={`status-pill status-${connection.status === "connected" ? "active" : "experimental"}`}>{connection.status}</span></div>)}</div> : <div className="empty-state"><span className="empty-icon"><ShieldCheck size={22}/></span><h3>No connections yet</h3><p>Start with the MCP Connect Center. Client compatibility is clearly labeled until tested.</p><Link href="/connect" className="button button-primary">Open Connect Center <ExternalLink size={15}/></Link></div>}</section>;
}
