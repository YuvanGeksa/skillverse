import Link from "next/link";
import { ArrowRight, ArrowUpRight, Blocks, Check, Command, Search, ShieldCheck, Sparkles, WandSparkles } from "lucide-react";
import { getCatalogItems } from "@/lib/catalog/repository";
import { CatalogCard } from "@/components/catalog-card";

export default async function HomePage() {
  const items = await getCatalogItems();
  const featured = items.filter(item => item.featured).slice(0, 3);
  const floaters = items.slice(0, 5);
  return <>
    <section className="hero-section">
      <div className="hero-glow" />
      <div className="hero-floaters" aria-hidden="true">{floaters.map((item, index) => <span key={item.id} className={`floater floater-${index + 1}`}>{item.name}</span>)}</div>
      <div className="hero-content page-wrap">
        <div className="announcement"><span className="announcement-dot" />A clearer way to work with AI <ArrowUpRight size={13} /></div>
        <h1>Your AI workspace,<br /><span>all in one place.</span></h1>
        <p className="hero-subtitle">Discover useful AI Skills and Plugins, organize your toolkit, and connect compatible AI clients through one simple hub.</p>
        <div className="hero-actions"><Link href="/skills" className="button button-primary button-large">Explore marketplace <ArrowRight size={17} /></Link><Link href="/connect" className="button button-secondary button-large">Explore MCP Connect</Link></div>
        <div className="hero-caption"><span><Check size={14} /> Curated catalog</span><span><Check size={14} /> Clear permissions</span><span><Check size={14} /> One MCP endpoint</span></div>
      </div>
      <div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/>
    </section>

    <section className="section-block page-wrap">
      <div className="section-heading"><div><span className="eyebrow">Explore the ecosystem</span><h2>Find the right capability.</h2><p>Skills help your AI think through tasks. Plugins connect it to services and tools.</p></div><Link href="/skills" className="text-link">Browse all <ArrowUpRight size={16} /></Link></div>
      <div className="category-grid">
        <Link href="/skills" className="category-tile"><span className="tile-icon lavender"><Sparkles size={21}/></span><div><h3>AI Skills</h3><p>Instructions and workflows for better results.</p></div><ArrowUpRight size={18}/></Link>
        <Link href="/plugins" className="category-tile"><span className="tile-icon mint"><Blocks size={21}/></span><div><h3>AI Plugins</h3><p>Integrations that connect AI to your tools.</p></div><ArrowUpRight size={18}/></Link>
      </div>
    </section>

    <section className="section-block featured-section"><div className="page-wrap"><div className="section-heading"><div><span className="eyebrow">A good place to start</span><h2>Featured picks.</h2><p>A small, curated starter set to explore the catalog.</p></div><Link href="/skills" className="text-link">View marketplace <ArrowUpRight size={16}/></Link></div>
      {featured.length ? <div className="catalog-grid">{featured.map(item => <CatalogCard key={item.id} item={item}/>)}</div> : <div className="empty-inline">New items are being prepared for the catalog.</div>}
    </div></section>

    <section className="connect-banner page-wrap"><div className="connect-banner-icon"><Command size={24}/></div><div className="connect-banner-copy"><span className="eyebrow">One connection, your choice</span><h2>Meet the MCP Connect Center.</h2><p>Use one SkillVerse endpoint for your selected capabilities. Public catalog discovery is available first; private access stays locked until authorization is configured.</p><Link href="/connect" className="button button-dark">Explore Connect Center <ArrowRight size={16}/></Link></div><div className="connect-illustration" aria-hidden="true"><div className="connect-node node-main"><Command size={23}/><span>SkillVerse</span></div><div className="connect-wire wire-a"/><div className="connect-wire wire-b"/><div className="connect-node node-a">AI client</div><div className="connect-node node-b">Your skills</div></div></section>

    <section className="principles-section page-wrap"><div><span className="eyebrow">Built around trust</span><h2>Useful first.<br/>Clear by design.</h2></div><div className="principle-list"><article><span className="principle-icon"><Search size={18}/></span><div><h3>Discover with clarity</h3><p>Search, compare, and understand what each item actually does.</p></div></article><article><span className="principle-icon"><ShieldCheck size={18}/></span><div><h3>Know what you allow</h3><p>Compatibility and permissions are visible before you connect.</p></div></article><article><span className="principle-icon"><WandSparkles size={18}/></span><div><h3>Keep your toolkit yours</h3><p>Save your picks and manage your collection from one dashboard.</p></div></article></div></section>
  </>;
}
