export default function Loading() {
  return <div className="page-wrap catalog-page" aria-busy="true"><div className="page-intro"><span className="eyebrow">SkillVerse</span><h1>Getting things<br/><span>ready for you.</span></h1></div><div className="catalog-grid">{[1,2,3].map(item => <div key={item} className="catalog-card skeleton-card"><div className="skeleton-line short"/><div className="skeleton-line"/><div className="skeleton-line medium"/></div>)}</div></div>;
}
