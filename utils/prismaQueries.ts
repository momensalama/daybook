import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "./db";
import { redirect } from "next/navigation";
import { getUserFromClerkID } from "./auth";

export const createNewUser = async () => {
  const user = await currentUser();

  if (!user) redirect("/sign-in");

  const email = user.primaryEmailAddress?.emailAddress ?? user.emailAddresses[0]?.emailAddress;
  if (!email) throw new Error("This account does not have an email address");

  await prisma.user.upsert({
    where: { clerkId: user.id },
    update: {},
    create: { clerkId: user.id, email },
  });
  redirect("/journal");
};

export const getEntries = async () => {
  const user = await getUserFromClerkID();
  const entries = await prisma.journalEntry.findMany({
    where: {
      userId: user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      analysis: true,
    },
  });

  return entries;
};

export const getEntry = async (id: string) => {
  const user = await getUserFromClerkID();
  const entry = await prisma.journalEntry.findUnique({
    where: {
      userId_id: {
        userId: user.id,
        id,
      },
    },
    include: {
      analysis: true,
    },
  });

  return entry;
};

export const getAnalyses = async () => {
  const user = await getUserFromClerkID();
  const analyses = await prisma.analysis.findMany({
    where: {
      userId: user.id,
    },
    orderBy: {
      entry: { createdAt: "asc" },
    },
    include: { entry: { select: { createdAt: true } } },
  });

  const sum = analyses.reduce((acc, curr) => acc + curr.sentimentScore, 0);
  const average = analyses.length ? Number((sum / analyses.length).toFixed(1)) : null;

  return { analyses, average };
};
