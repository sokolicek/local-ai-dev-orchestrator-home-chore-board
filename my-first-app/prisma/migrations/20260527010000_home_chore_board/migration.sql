DROP TABLE IF EXISTS "Example";

CREATE TYPE "ChorePriority" AS ENUM ('LOW', 'NORMAL', 'HIGH');

CREATE TABLE "ChoreList" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "ChoreList_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ChoreTask" (
  "id" TEXT NOT NULL,
  "listId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "notes" TEXT,
  "priority" "ChorePriority" NOT NULL DEFAULT 'NORMAL',
  "dueDate" TIMESTAMP(3),
  "completedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "ChoreTask_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ChoreTask_listId_idx" ON "ChoreTask"("listId");

ALTER TABLE "ChoreTask"
  ADD CONSTRAINT "ChoreTask_listId_fkey"
  FOREIGN KEY ("listId")
  REFERENCES "ChoreList"("id")
  ON DELETE CASCADE
  ON UPDATE CASCADE;
