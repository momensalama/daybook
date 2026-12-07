"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import type { JournalAnswer } from "@/types";
import { askQuestion } from "@/utils/actions";
import Icon from "./Icon";

const suggestions = [
  "What helped me unwind?",
  "What themes keep coming up?",
  "How many entries do I have?",
];

const entryDate = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export default function Question() {
  const input = useRef<HTMLInputElement>(null);
  const answerHeading = useRef<HTMLHeadingElement>(null);
  const [draft, setDraft] = useState("");
  const [result, setResult] = useState<(JournalAnswer & { question: string }) | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (result) answerHeading.current?.focus();
  }, [result]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (!question || loading) return;

    setLoading(true);
    setError(false);
    try {
      const response = await askQuestion(question);
      setResult({ ...response, question });
      setDraft("");
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    return (
      <section className="question-view question-result" aria-labelledby="submitted-question">
        <h2 id="submitted-question" ref={answerHeading} tabIndex={-1} dir="auto">{result.question}</h2>
        <p className="question-answer" dir="auto">{result.answer}</p>
        <button type="button" className="button button-outline question-again" onClick={() => {
          // Keep focus inside the tap so mobile browsers can open the keyboard.
          flushSync(() => setResult(null));
          input.current?.focus();
        }}>
          Ask another question
        </button>
        {result.sources.length > 0 && (
          <div className="question-sources">
            <h3>Entries reviewed</h3>
            <ul role="list">
              {result.sources.map(({ id, title, date }) => (
                <li key={id}>
                  <Link href={`/journal/${id}`}>
                    <span dir="auto">{title}</span>
                    <time dateTime={date}>{entryDate.format(new Date(date))}</time>
                    <Icon name="arrow" size={16} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    );
  }

  return (
    <div className="question-view">
      <form onSubmit={handleSubmit} className="question-form" aria-busy={loading}>
        <label htmlFor="question">Your question</label>
        <input
          ref={input}
          id="question"
          name="question"
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ask about your journal"
          autoComplete="off"
          maxLength={1000}
          required
          readOnly={loading}
          dir="auto"
        />
        <button className="button button-primary" type="submit" disabled={loading}>
          {loading ? "Looking…" : "Ask"} <Icon name="arrow" size={16} />
        </button>
      </form>
      {!loading && (
        <ul className="question-suggestions" role="list" aria-label="Suggested questions">
          {suggestions.map((suggestion) => (
            <li key={suggestion}>
              <button type="button" onClick={() => {
                setDraft(suggestion);
                setError(false);
                input.current?.focus();
              }}>
                {suggestion}
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="question-status" role="status">
        {loading && <p>Looking through your entries…</p>}
      </div>
      {error && <p className="form-error" role="alert">Couldn’t get an answer. Try again.</p>}
    </div>
  );
}
