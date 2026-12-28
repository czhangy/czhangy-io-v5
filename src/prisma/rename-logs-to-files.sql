-- Renames the log tables to file tables in place, keeping every row. Do not use
-- `prisma db push` for this: it drops the old tables and creates empty ones.
BEGIN;

ALTER TABLE "Logs" RENAME TO "Files";
ALTER SEQUENCE "Logs_id_seq" RENAME TO "Files_id_seq";
ALTER TABLE "Files" RENAME CONSTRAINT "Logs_pkey" TO "Files_pkey";
ALTER INDEX "Logs_slug_key" RENAME TO "Files_slug_key";
ALTER INDEX "Logs_title_key" RENAME TO "Files_title_key";

ALTER TABLE "LogDraft" RENAME TO "FileDraft";
ALTER TABLE "FileDraft" RENAME CONSTRAINT "LogDraft_pkey" TO "FileDraft_pkey";

COMMIT;
