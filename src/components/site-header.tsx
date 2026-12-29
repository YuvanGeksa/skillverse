"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Menu, Search, X, Layers3 } from "lucide-react";

const links = [
  { href: "/skills", label: "Skills" },
  { href: "/plugins", label: "Plugins" },
  { href: "/connect", label: "Connect" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="SkillVerse home" onClick={() => setOpen(false)}>
          <span className="brand-mark"><Layers3 size={19} strokeWidth={2.2} /></span>
          <span>skillverse<span className="brand-period">.</span></span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}
        </nav>
        <div className="header-actions">
          <Link href="/skills" className="icon-link" aria-label="Browse catalog"><Search size={18} /></Link>
          <Link href="/dashboard" className="button button-small button-quiet desktop-account">Dashboard <ArrowUpRight size={15} /></Link>
          <button className="mobile-menu-button" onClick={() => setOpen(value => !value)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && <nav className="mobile-nav" aria-label="Mobile navigation">
        {links.map(link => <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</Link>)}
        <Link href="/dashboard" onClick={() => setOpen(false)}>Dashboard <ArrowUpRight size={15} /></Link>
      </nav>}
    </header>
  );
}
