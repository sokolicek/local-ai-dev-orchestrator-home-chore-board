CREATE TYPE "RecurrenceRule" AS ENUM ('NONE', 'DAILY', 'WEEKLY', 'MONTHLY');

ALTER TABLE "ChoreTask"
  ADD COLUMN "recurrence" "RecurrenceRule" NOT NULL DEFAULT 'NONE';

CREATE INDEX "ChoreTask_dueDate_idx" ON "ChoreTask"("dueDate");

CREATE TABLE "AppConfig" (
  "key" TEXT NOT NULL,
  "value" JSONB NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "AppConfig_pkey" PRIMARY KEY ("key")
);

CREATE TABLE "Reminder" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "remindAt" TIMESTAMP(3) NOT NULL,
  "firedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "Reminder_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Reminder_remindAt_idx" ON "Reminder"("remindAt");

CREATE TABLE "DailyIdea" (
  "id" TEXT NOT NULL,
  "text" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "DailyIdea_pkey" PRIMARY KEY ("id")
);
