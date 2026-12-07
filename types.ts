export interface Entry {
  analysis: Analysis | null;
  id: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  content: string;
}

export type QaEntry = Pick<Entry, "id" | "content" | "createdAt">;

export type Reflection =
  | { status: "ready"; analysis: Analysis }
  | { status: "empty" | "missing" | "pending" | "failed" | "changed" };

export type JournalAnswer = {
  answer: string;
  sources: { id: string; title: string; date: string }[];
};

export interface Analysis {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  entryId: string;
  userId: string;
  mood: string;
  subject: string;
  negative: boolean;
  summary: string;
  color: string;
  sentimentScore: number;
}
