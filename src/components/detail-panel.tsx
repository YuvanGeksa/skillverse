import Link from "next/link";
import { ArrowLeft, CalendarDays, CheckCircle2, ShieldCheck, Tag } from "lucide-react";
import type { CatalogItem } from "@/lib/catalog/types";
import { StatusPill } from "./status-pill";
import { DetailActions } from "./detail-actions";

export function DetailPanel({ item }: { item: CatalogItem }) {
  const base = item.type === "skill" ? "/skills" : "/plugins";
  return <div className="detail-page page-wrap">
    <Link href={base} className="back-link"><ArrowLeft size={16} />Back to {item.type === "skill" ? "Skills" : "Plugins"}</Link>
    <div className="detail-layout">
      <article className="detail-main">
        <div className="detail-kicker"><span>{item.type === "skill" ? "AI Skill" : "AI Plugin"}</span><span>·</span><span>{item.category}</span></div>
        <h1>{item.name}</h1>
        <p className="detail-lead">{item.short_description}</p>
        <div className="detail-badges"><StatusPill status={item.integration_status} /><span className="version-label">Version {item.version}</span></div>
        <DetailActions item={item} />
        <section className="detail-section"><h2>Overview</h2><p>{item.description}</p></section>
        {item.capabilities?.length ? <section className="detail-section"><h2>{item.type === "plugin" ? "Available capabilities" : "What it helps with"}</h2><ul className="detail-list">{item.capabilities.map(value => <li key={value}><CheckCircle2 size={17} />{value}</li>)}</ul></section> : null}
        {item.instructions_md && <section className="detail-section"><h2>How to use</h2><div className="instruction-box">{item.instructions_md}</div><p className="muted-small">Distribution: {item.distribution_method || "Copy instructions"}</p></section>}
      </article>
      <aside className="detail-aside">
        <div className="info-card"><h3>Item information</h3><div className="info-row"><span><Tag size={15} />Category</span><strong>{item.category}</strong></div><div className="info-row"><span>Creator</span><strong>{item.creator_name}</strong></div><div className="info-row"><span>Version</span><strong>{item.version}</strong></div><div className="info-row"><span><CalendarDays size={15} />Updated</span><strong>{new Date(item.updated_at).toLocaleDateString("en-US", { dateStyle: "medium" })}</strong></div></div>
        <div className="info-card"><h3>Compatibility</h3>{item.compatibility.length ? item.compatibility.map(entry => <div className="compat-row" key={entry.client}><div><strong>{entry.client}</strong>{entry.testedVersion && <small>{entry.testedVersion}</small>}</div><StatusPill status={entry.status} /></div>) : <p className="muted-small">No compatibility tests recorded yet.</p>}<p className="trust-note"><ShieldCheck size={15} />Compatibility is only marked verified after a real client/version test.</p></div>
        {item.type === "plugin" && <div className="info-card"><h3>Permissions</h3>{item.permissions?.length ? <ul className="permission-list">{item.permissions.map(p => <li key={p}>{p}</li>)}</ul> : <p className="muted-small">This catalog entry does not request permissions.</p>}</div>}
      </aside>
    </div>
  </div>;
}
