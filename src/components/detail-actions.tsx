"use client";

import { useEffect, useState } from "react";
import { Bookmark, Check, Copy, ArrowUpRight } from "lucide-react";
import type { CatalogItem } from "@/lib/catalog/types";

export function DetailActions({ item }: { item: CatalogItem }) {
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let alive = true;
    fetch("/api/saved-items")
      .then(async response => response.ok ? response.json() as Promise<{ items?: Array<{ item_id: string }> }> : null)
      .then(payload => { if (alive && payload?.items) setSaved(payload.items.some(entry => entry.item_id === item.id)); })
      .catch(() => undefined);
    return () => { alive = false; };
  }, [item.id]);

  async function toggleSaved() {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/saved-items", {
        method: saved ? "DELETE" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ item_id: item.id }),
      });
      if (response.status === 401) { window.location.href = `/login?next=${encodeURIComponent(`/${item.type === "skill" ? "skills" : "plugins"}/${item.slug}`)}`; return; }
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Could not update saved items.");
      setSaved(value => !value); setMessage(saved ? "Removed from your library." : "Saved to your library.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Something went wrong."); }
    finally { setBusy(false); }
  }

  async function copyInstructions() {
    const text = item.instructions_md || `${item.name}\n\n${item.description}`;
    try { await navigator.clipboard.writeText(text); setMessage("Instructions copied."); }
    catch { setMessage("Clipboard access is not available in this browser."); }
  }

  return <div className="detail-actions">
    <button className="button button-primary" onClick={toggleSaved} disabled={busy}><Bookmark size={17} />{busy ? "Saving..." : saved ? "Saved" : "Save item"}</button>
    {item.type === "skill" && <button className="button button-secondary" onClick={copyInstructions}><Copy size={16} />Copy instructions</button>}
    <a className="button button-quiet" href="/connect">Connect to AI <ArrowUpRight size={16} /></a>
    {message && <p className="action-message" role="status">{message}</p>}
  </div>;
}
