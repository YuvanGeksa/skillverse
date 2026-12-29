import Link from "next/link";
export default function NotFound() {
  return <section className="page-wrap empty-state error-state"><span className="eyebrow">404 · Not found</span><h1>That item isn't here.</h1><p>It may have moved, or it may not be published in the catalog yet.</p><Link href="/skills" className="button button-primary">Explore marketplace</Link></section>;
}
