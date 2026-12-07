import Link from "next/link";

export default function NotFound() {
  return (
    <main className="status-page site-width">
      <h1>Page not found.</h1>
      <p>This page may have moved or been deleted.</p>
      <Link href="/" className="button button-primary">Back to Daybook</Link>
    </main>
  );
}
