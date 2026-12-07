import EntryCard from "@/app/components/EntryCard";
import Icon from "@/app/components/Icon";
import NewEntryButton from "@/app/components/NewEntryButton";
import Question from "@/app/components/Question";
import { getEntries } from "@/utils/prismaQueries";

export const metadata = { title: "Journal" };
export const dynamic = "force-dynamic";

const entryDate = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export default async function JournalPage() {
  const entries = await getEntries();
  const days = new Map<string, typeof entries>();
  for (const entry of entries) {
    const day = entry.createdAt.toISOString().slice(0, 10);
    const group = days.get(day);
    if (group) group.push(entry);
    else days.set(day, [entry]);
  }

  return (
    <div className="journal-view">
      <section className="journal-ledger" aria-labelledby="journal-heading">
        <header className="journal-toolbar">
          <div>
            <h1 id="journal-heading" tabIndex={-1}>Journal</h1>
            <p>{entries.length} {entries.length === 1 ? "entry" : "entries"}</p>
          </div>
          <NewEntryButton />
        </header>

        <details className="workspace-disclosure journal-ask">
          <summary>
            <Icon name="chat" size={20} />
            <span>Ask your journal</span>
            <span className="disclosure-chevron"><Icon name="chevron" size={16} /></span>
          </summary>
          <div className="journal-ask-body">
            {entries.length ? <Question /> : <p>Write an entry to start asking questions about your journal.</p>}
          </div>
        </details>

        {entries.length ? (
          <div className="entry-days">
            {[...days].map(([day, group]) => (
              <section key={day} className="entry-day" aria-labelledby={`entry-day-${day}`}>
                <h2 id={`entry-day-${day}`}><time dateTime={day}>{entryDate.format(group[0].createdAt)}</time></h2>
                <ul className="entry-list" role="list">
                  {group.map((entry) => (
                    <li key={entry.id}><EntryCard entry={entry} /></li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <div className="journal-empty">
            <span className="feature-icon"><Icon name="pen" /></span>
            <div>
              <h2>Start with today</h2>
              <p>Create an entry when you’re ready to write.</p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
