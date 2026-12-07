"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import type { JournalAnswer, Reflection } from "@/types";
import { getUserFromClerkID } from "./auth";
import { prisma } from "./db";
import { analyzeEntry, qa } from "./ai";
import { getEntry } from "./prismaQueries";
import { reflectionForEntry } from "./reflection";

function refreshJournalViews() {
  revalidatePath("/journal");
  revalidatePath("/history");
}

export async function createNewEntry() {
  const user = await getUserFromClerkID();
  const entry = await prisma.journalEntry.create({
    data: { content: "", userId: user.id },
    select: { id: true },
  });

  refreshJournalViews();
  return entry;
}

export async function updateEntry(entryId: string, content: string) {
  const user = await getUserFromClerkID();
  const where = { id: entryId, userId: user.id };
  const reflectionStartedAt = content.trim() ? new Date() : null;

  const entry = await prisma.$transaction(async (transaction) => {
    const saved = await transaction.journalEntry.update({
      where,
      data: {
        content,
        reflectionStatus: reflectionStartedAt ? "PENDING" : null,
        reflectionStartedAt,
      },
      select: { updatedAt: true },
    });
    if (!reflectionStartedAt) await transaction.analysis.deleteMany({ where: { entryId, userId: user.id } });
    return saved;
  });

  if (reflectionStartedAt) {
    scheduleReflection({ ...where, updatedAt: entry.updatedAt, reflectionStartedAt });
  }
  refreshJournalViews();
  const reflection: Reflection = { status: reflectionStartedAt ? "pending" : "empty" };
  return { version: entry.updatedAt.getTime(), reflection };
}

export async function readReflection(entryId: string, version: number): Promise<Reflection> {
  const entry = await getEntry(entryId);
  if (!entry || entry.updatedAt.getTime() !== version) return { status: "changed" };
  return reflectionForEntry(entry);
}

export async function requestReflection(entryId: string, version: number): Promise<Reflection> {
  const entry = await getEntry(entryId);
  if (!entry || entry.updatedAt.getTime() !== version) return { status: "changed" };

  const reflection = reflectionForEntry(entry);
  if (reflection.status !== "missing" && reflection.status !== "failed") return reflection;

  const revision = { id: entry.id, userId: entry.userId, updatedAt: entry.updatedAt };
  const reflectionStartedAt = new Date();
  const claim = await prisma.journalEntry.updateMany({
    where: { ...revision, reflectionStatus: entry.reflectionStatus, reflectionStartedAt: entry.reflectionStartedAt },
    data: { updatedAt: entry.updatedAt, reflectionStatus: "PENDING", reflectionStartedAt },
  });
  if (claim.count) scheduleReflection({ ...revision, reflectionStartedAt });
  return { status: "pending" };
}

function scheduleReflection(revision: { id: string; userId: string; updatedAt: Date; reflectionStartedAt: Date }) {
  const where = { ...revision, reflectionStatus: "PENDING" } as const;
  after(async () => {
    try {
      const entry = await prisma.journalEntry.findUnique({ where, select: { content: true } });
      if (!entry) return;

      const analysis = await analyzeEntry(entry.content);
      // A newer edit or retry may have taken over while the model was running.
      await prisma.journalEntry.update({
        where,
        data: {
          updatedAt: revision.updatedAt,
          reflectionStatus: "READY",
          reflectionStartedAt: null,
          analysis: { upsert: { create: { userId: revision.userId, ...analysis }, update: analysis } },
        },
      });
    } catch (error) {
      const failed = await prisma.journalEntry.updateMany({
        where,
        data: { updatedAt: revision.updatedAt, reflectionStatus: "FAILED", reflectionStartedAt: null },
      });
      if (failed.count) console.warn("Journal reflection failed", error instanceof Error ? error.name : "Unknown error");
      return;
    }
    refreshJournalViews();
  });
}

export async function askQuestion(question: string): Promise<JournalAnswer> {
  const user = await getUserFromClerkID();
  const prompt = question.trim();
  if (!prompt || prompt.length > 1000) throw new Error("Invalid journal question");

  const wording = prompt.toLowerCase().replace(/[.?!؟]+$/u, "").trim().replace(/\s+/gu, " ");
  const asksForCount = /^how many (?:journal )?entries(?: (?:do i have|i have|have i written|did i write|are there(?: in my journal)?|are in my journal))?$/u.test(wording);
  const asksForCountInArabic = /^(?:عندي كام (?:مدخلة|مدخلات|entry|entries)|(?:كام|كم) (?:مدخلة|مدخلات) (?:عندي|لدي)|(?:ما )?عدد مدخلاتي)$/u.test(wording);
  if (asksForCount || asksForCountInArabic) {
    const count = await prisma.journalEntry.count({ where: { userId: user.id } });
    const answer = asksForCountInArabic
      ? `عدد المدخلات عندك ${new Intl.NumberFormat("ar").format(count)}.`
      : `You have ${count} ${count === 1 ? "entry" : "entries"}.`;
    return { answer, sources: [] };
  }

  const entries = await prisma.journalEntry.findMany({
    where: { userId: user.id },
    select: { id: true, content: true, createdAt: true, analysis: { select: { subject: true } } },
  });
  const writtenEntries = entries.filter(({ content }) => content.trim());
  if (!writtenEntries.length) {
    return { answer: "Write an entry first, then come back and ask a question.", sources: [] };
  }

  const { answer, sourceIds } = await qa(prompt, writtenEntries);
  const byId = new Map(writtenEntries.map((entry) => [entry.id, entry]));
  const sources = sourceIds.flatMap((id) => {
    const entry = byId.get(id);
    if (!entry) return [];

    const title = entry.analysis?.subject || entry.content.trim().split(/\r?\n/, 1)[0];
    return [{ id, title: title.length > 95 ? title.slice(0, 92) + "…" : title, date: entry.createdAt.toISOString() }];
  });

  return { answer, sources };
}

export async function deleteEntry(entryId: string) {
  const user = await getUserFromClerkID();
  await prisma.journalEntry.delete({ where: { id: entryId, userId: user.id } });
  refreshJournalViews();
}
