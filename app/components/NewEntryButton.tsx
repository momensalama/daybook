"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createNewEntry } from "@/utils/actions";
import CreateEntryBtn from "./CreateEntryBtn";

export default function NewEntryButton() {
  const router = useRouter();
  const [error, setError] = useState(false);

  async function createEntry() {
    setError(false);
    try {
      const entry = await createNewEntry();
      router.push(`/journal/${entry.id}`);
    } catch {
      setError(true);
    }
  }

  return (
    <form action={createEntry} className="new-entry-form">
      <CreateEntryBtn />
      {error && <p className="form-error" role="alert">Couldn’t create an entry. Try again.</p>}
    </form>
  );
}
