"use client";

import Link from "next/link";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="status-page site-width">
      <h1>Something went wrong.</h1>
      <p>Daybook couldn’t load this page.</p>
      <button type="button" className="button button-primary" onClick={reset}>Try again</button>
      <Link href="/" className="button button-outline">Back to Daybook</Link>
    </main>
  );
}
