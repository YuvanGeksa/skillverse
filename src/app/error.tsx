"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <section className="page-wrap empty-state error-state"><h1>Something went wrong</h1><p>SkillVerse could not load this page. Your account and saved data have not been changed.</p><button className="button button-primary" onClick={() => reset()}>Try again</button></section>;
}
