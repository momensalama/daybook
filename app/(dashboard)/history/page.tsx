import Link from "next/link";
import HistoryChart from "@/app/components/HistoryChart";
import Icon from "@/app/components/Icon";
import { getAnalyses } from "@/utils/prismaQueries";

export const metadata = { title: "Mood history" };
export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const { analyses, average } = await getAnalyses();

  return (
    <>
      <header className="page-intro history-intro">
        <h1>Mood history</h1>
      </header>
      {analyses.length ? (
        <section className="chart-panel" aria-labelledby="trend-heading">
          <div className="chart-heading">
            <div>
              <h2 id="trend-heading">Sentiment over time</h2>
              <p>{analyses.length} {analyses.length === 1 ? "entry" : "entries"} with reflections</p>
            </div>
            <p className="chart-average"><strong>{average}</strong><span>Average sentiment</span></p>
          </div>
          {analyses.length === 1 ? (
            <div className="single-mood">
              <span className="single-mood-icon"><Icon name="trend" /></span>
              <div><h3>Your first reflection</h3><p>Keep writing to see how your sentiment changes over time.</p></div>
            </div>
          ) : null}
          <HistoryChart data={analyses.map(({ id, entryId, entry, mood, negative, sentimentScore }) => ({
            id, entryId, date: entry.createdAt.toISOString(), mood, negative, sentimentScore,
          }))} />
        </section>
      ) : (
        <div className="empty-panel history-empty">
          <span className="feature-icon"><Icon name="trend" /></span>
          <h2>No mood trends yet</h2>
          <p>Once you’ve written an entry with a reflection, its sentiment will show up here.</p>
          <Link className="button button-primary" href="/journal">Go to journal <Icon name="arrow" size={17} /></Link>
        </div>
      )}
    </>
  );
}
