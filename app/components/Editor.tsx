"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { useAutosave } from "react-autosave";
import type { Entry, Reflection } from "@/types";
import { readReflection, requestReflection, updateEntry } from "@/utils/actions";
import Icon from "./Icon";
import MoodBadge from "./MoodBadge";

const entryDate = new Intl.DateTimeFormat("en", {
  month: "long", day: "numeric", year: "numeric", timeZone: "UTC",
});
const entryDay = new Intl.DateTimeFormat("en", { weekday: "long", timeZone: "UTC" });
type SaveState = "idle" | "saving" | "failed";
const editorTabs = [
  { id: "entry", label: "Entry", icon: "pen" },
  { id: "reflection", label: "AI reflection", icon: "sparkle" },
] as const;
type EditorTab = typeof editorTabs[number]["id"];

export default function Editor({ entry, initialReflection }: { entry: Entry; initialReflection: Reflection }) {
  const tabId = useId();
  const [activeTab, setActiveTab] = useState<EditorTab>("entry");
  const [text, setText] = useState(entry.content);
  const [savedText, setSavedText] = useState(entry.content);
  const [{ version, reflection }, setReflection] = useState({
    version: entry.updatedAt.getTime(), reflection: initialReflection,
  });
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const lastSaved = useRef(entry.content);
  const saveQueue = useRef(Promise.resolve());
  const reflectionTab = useRef<HTMLButtonElement>(null);
  const createdAt = new Date(entry.createdAt);
  const entryId = entry.id;
  const hasChanges = text !== savedText;
  const reflectionStatus = reflection.status;

  function save(content: string) {
    saveQueue.current = saveQueue.current.then(async () => {
      if (content === lastSaved.current) return;

      setSaveState("saving");
      try {
        const result = await updateEntry(entryId, content);
        lastSaved.current = content;
        setSavedText(content);
        setReflection(result);
        setSaveState("idle");
      } catch {
        setSaveState("failed");
      }
    });
    return saveQueue.current;
  }

  useAutosave({ data: text, onSave: save, interval: 500 });

  useEffect(() => {
    if (hasChanges || (reflectionStatus !== "missing" && reflectionStatus !== "pending")) return;

    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;

    async function check(action: typeof readReflection) {
      const next = await action(entryId, version).catch((): Reflection => ({ status: "failed" }));
      if (stopped) return;
      if (next.status === "pending" && reflectionStatus === "pending") {
        timer = setTimeout(() => void check(readReflection), 2000);
      } else {
        setReflection({ version, reflection: next });
      }
    }

    if (reflectionStatus === "missing") void check(requestReflection);
    else timer = setTimeout(() => void check(readReflection), 2000);

    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [entryId, hasChanges, reflectionStatus, version]);

  const words = text.trim() ? text.trim().split(/\s+/u).length : 0;
  const status = saveState === "saving" ? "Saving…" : saveState === "failed" ? "Couldn’t save" : hasChanges ? "Unsaved changes" : "Saved";
  const analysis = !hasChanges && reflection.status === "ready" ? reflection.analysis : null;
  const isGenerating = !hasChanges && (reflectionStatus === "missing" || reflectionStatus === "pending");
  const reflectionFailed = !hasChanges && reflectionStatus === "failed";
  const reflectionChanged = !hasChanges && reflectionStatus === "changed";

  function selectTabWithKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    let next: number;
    switch (event.key) {
      case "Home": next = 0; break;
      case "End": next = 1; break;
      case "ArrowLeft":
      case "ArrowRight":
        next = activeTab === "entry" ? 1 : 0;
        break;
      default: return;
    }

    event.preventDefault();
    event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=tab]")[next]?.focus();
    setActiveTab(editorTabs[next].id);
  }

  return (
    <article className="editor-document">
      <header className="editor-toolbar">
        <Link className="text-link back-link" href="/journal">
          <Icon name="back" size={17} /> Journal
        </Link>
        <div className="save-controls">
          <p className="save-status" data-state={saveState} role="status">
            {!hasChanges && saveState === "idle" && <Icon name="check" size={16} />}
            {status}
          </p>
          {saveState === "failed" && (
            <button type="button" className="button button-outline" onClick={() => void save(text)}>
              Retry save
            </button>
          )}
        </div>
      </header>

      <header className="editor-dateline">
        <p>{entryDay.format(createdAt)}</p>
        <h1><time dateTime={createdAt.toISOString()}>{entryDate.format(createdAt)}</time></h1>
      </header>

      <div className="editor-navigation">
        <div className="editor-tabs" role="tablist" aria-label="Journal entry" onKeyDown={selectTabWithKeyboard}>
          {editorTabs.map((tab) => (
            <button
              key={tab.id}
              id={`${tabId}-${tab.id}`}
              type="button"
              role="tab"
              ref={tab.id === "reflection" ? reflectionTab : undefined}
              aria-selected={activeTab === tab.id}
              tabIndex={activeTab === tab.id ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon name={tab.icon} size={17} /> {tab.label}
            </button>
          ))}
        </div>
        {isGenerating && <span className="reflection-status">Generating…</span>}
        {reflectionFailed && <span className="reflection-status" data-state="failed">Unavailable</span>}
      </div>

      <div role="tabpanel" aria-labelledby={`${tabId}-entry`} hidden={activeTab !== "entry"}>
        <div className="editor-body">
          <label className="sr-only" htmlFor="entry-content">Your entry</label>
          <textarea id="entry-content" name="content" rows={8} value={text} onChange={(event) => {
            setText(event.target.value);
            if (saveState === "failed") setSaveState("idle");
          }} placeholder="What’s on your mind today?" dir="auto" />
          <p className="editor-word-count">{words} {words === 1 ? "word" : "words"}</p>
        </div>
      </div>

      <span className="sr-only" role="status">
        {analysis ? "Reflection ready" : reflectionFailed ? "Couldn’t generate reflection" : ""}
      </span>
      <div role="tabpanel" aria-labelledby={`${tabId}-reflection`} hidden={activeTab !== "reflection"} tabIndex={activeTab === "reflection" ? 0 : undefined}>
        <div className="editor-reflection-body">
          {analysis && (
            <>
              <p className="reflection-summary">{analysis.summary}</p>
              <dl className="reflection-details">
                <div><dt>Mood</dt><dd><MoodBadge mood={analysis.mood} negative={analysis.negative} sentimentScore={analysis.sentimentScore} /></dd></div>
                <div><dt>Theme</dt><dd>{analysis.subject}</dd></div>
                <div><dt>Sentiment</dt><dd>{analysis.sentimentScore} / 10</dd></div>
              </dl>
            </>
          )}
          {isGenerating && <p className="reflection-note">Your entry is saved. Daybook is generating its reflection.</p>}
          {reflectionFailed && (
            <>
              <p className="reflection-note">Your entry is saved. The reflection couldn’t be generated.</p>
              <button type="button" className="button button-outline" onClick={() => {
                reflectionTab.current?.focus();
                setReflection({ version, reflection: { status: "missing" } });
              }}>
                Retry reflection
              </button>
            </>
          )}
          {reflectionChanged && <p className="reflection-note">This entry changed elsewhere. Reload to see the latest version.</p>}
          {hasChanges && <p className="reflection-note">The reflection will update after your changes are saved.</p>}
          {!hasChanges && reflectionStatus === "empty" && (
            <p className="reflection-note">Once you’ve written something, its mood and theme will appear here.</p>
          )}
        </div>
      </div>
    </article>
  );
}
