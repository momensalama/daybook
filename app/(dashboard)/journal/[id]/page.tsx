import Editor from "@/app/components/Editor";
import { getEntry } from "@/utils/prismaQueries";
import { reflectionForEntry } from "@/utils/reflection";
import { notFound } from "next/navigation";

export const metadata = { title: "Entry" };

export default async function JournalEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const entry = await getEntry(id);

  if (!entry) notFound();

  return <Editor key={entry.id} entry={entry} initialReflection={reflectionForEntry(entry)} />;
}
