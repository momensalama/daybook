CREATE TYPE "ReflectionStatus" AS ENUM ('PENDING', 'READY', 'FAILED');

ALTER TABLE "JournalEntry"
ADD COLUMN "reflectionStatus" "ReflectionStatus",
ADD COLUMN "reflectionStartedAt" TIMESTAMP(3);
