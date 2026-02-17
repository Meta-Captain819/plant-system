-- RenameColumn: preserve all 228 existing non-null values
ALTER TABLE "Plant" RENAME COLUMN "oldSerialNumber" TO "verificationNumber";

-- AddColumn: nullable status for plant condition tracking
ALTER TABLE "Plant" ADD COLUMN "status" TEXT;
