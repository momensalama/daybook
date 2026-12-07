import Link from "next/link";

export default function EntryNotFound() {
  return (
    <div className="status-page">
      <h1>Entry not found.</h1>
      <p>This entry may have been deleted.</p>
      <Link href="/journal" className="button button-primary">Back to my journal</Link>
    </div>
  );
}
