"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Entry } from "@/types";
import { deleteEntry } from "@/utils/actions";
import Icon from "./Icon";
import MoodBadge from "./MoodBadge";

export default function EntryCard({ entry }: { entry: Entry }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const rowRef = useRef<HTMLElement>(null);
  const entryTitle = useId();
  const dialogTitle = useId();
  const dialogDescription = useId();
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(false);
  const firstLine = entry.content.trim().split(/\r?\n/, 1)[0].trim();
  const title = entry.analysis?.subject || firstLine || "Untitled entry";
  const summary = entry.analysis?.summary || (firstLine ? undefined : "A blank page");

  async function confirmDelete() {
    setError(false);
    setIsDeleting(true);
    const links = Array.from(rowRef.current?.closest(".entry-days")?.querySelectorAll<HTMLAnchorElement>(".entry-link") ?? []);
    const index = links.findIndex((link) => rowRef.current?.contains(link));
    const nextEntry = links[index + 1] ?? links[index - 1];
    try {
      await deleteEntry(entry.id);
      dialogRef.current?.close();
      if (nextEntry?.isConnected) nextEntry.focus();
      else document.getElementById("journal-heading")?.focus();
      router.refresh();
    } catch {
      setError(true);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <article className="entry-row" ref={rowRef}>
      <Link className="entry-link" href={`/journal/${entry.id}`} aria-labelledby={entryTitle}>
        <div className="entry-body">
          <h3 id={entryTitle} dir="auto">{title}</h3>
          {summary && <p dir="auto">{summary}</p>}
        </div>
        {entry.analysis?.mood && (
          <MoodBadge mood={entry.analysis.mood} negative={entry.analysis.negative} sentimentScore={entry.analysis.sentimentScore} />
        )}
      </Link>
      <button className="icon-button delete-trigger" type="button" aria-label={`Delete ${title}`} onClick={() => {
        setError(false);
        dialogRef.current?.showModal();
      }}>
        <Icon name="trash" size={17} />
      </button>
      <dialog className="delete-dialog" ref={dialogRef} aria-labelledby={dialogTitle} aria-describedby={dialogDescription} onCancel={(event) => {
        if (isDeleting) event.preventDefault();
      }}>
        <h2 id={dialogTitle}>Delete this entry?</h2>
        <p id={dialogDescription}>“{title}” and its reflection will be permanently removed.</p>
        {error && <p className="form-error" role="alert">Couldn’t delete this entry. Try again.</p>}
        <div className="dialog-actions">
          <button className="button button-outline" type="button" autoFocus disabled={isDeleting} onClick={() => dialogRef.current?.close()}>Cancel</button>
          <button className="button button-danger" type="button" disabled={isDeleting} onClick={confirmDelete}>{isDeleting ? "Deleting…" : "Delete entry"}</button>
        </div>
      </dialog>
    </article>
  );
}
