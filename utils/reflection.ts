import type { Entry, Reflection } from "@/types";
import type { ReflectionStatus } from "@/app/generated/prisma";

type EntryWithReflection = Pick<Entry, "content" | "updatedAt" | "analysis"> & {
  reflectionStatus: ReflectionStatus | null;
  reflectionStartedAt: Date | null;
};

export function reflectionForEntry(entry: EntryWithReflection): Reflection {
  if (!entry.content.trim()) return { status: "empty" };
  if (entry.reflectionStatus === "FAILED") return { status: "failed" };
  if (entry.reflectionStatus === "PENDING") {
    // Let an interrupted server job be retried once the model's attempts have timed out.
    const active = entry.reflectionStartedAt && Date.now() - entry.reflectionStartedAt.getTime() < 120_000;
    return { status: active ? "pending" : "failed" };
  }
  // Entries saved before reflection status was tracked can still have a current analysis.
  if (entry.analysis && (entry.reflectionStatus === "READY" || entry.analysis.updatedAt >= entry.updatedAt)) {
    return { status: "ready", analysis: entry.analysis };
  }
  return { status: "missing" };
}
