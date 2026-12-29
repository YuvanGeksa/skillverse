import Link from "next/link";
import { Layers3 } from "lucide-react";

export function SiteFooter() {
  return <footer className="site-footer">
    <div className="footer-main">
      <div><Link href="/" className="brand footer-brand"><span className="brand-mark"><Layers3 size={18} /></span><span>skillverse<span className="brand-period">.</span></span></Link><p>Discover, manage, and connect AI capabilities.</p></div>
      <div className="footer-links"><Link href="/skills">Skills</Link><Link href="/plugins">Plugins</Link><Link href="/connect">MCP Connect</Link><Link href="/dashboard">Dashboard</Link><Link href="/about">About</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link></div>
    </div>
    <div className="footer-bottom"><span>© 2026 SkillVerse</span><span>Built for curious minds.</span></div>
  </footer>;
}
