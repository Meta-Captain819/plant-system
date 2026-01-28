-- AlterTable
ALTER TABLE "Plant" ADD COLUMN     "newSerialNumber" TEXT,
ADD COLUMN     "oldSerialNumber" TEXT,
ADD COLUMN     "serialPrefixId" TEXT;

-- CreateTable
CREATE TABLE "SerialPrefix" (
    "id" TEXT NOT NULL,
    "prefix" TEXT NOT NULL,
    "description" TEXT,
    "lastNumber" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdByUserId" TEXT NOT NULL,

    CONSTRAINT "SerialPrefix_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SerialPrefix_prefix_key" ON "SerialPrefix"("prefix");

-- CreateIndex
CREATE INDEX "SerialPrefix_createdByUserId_idx" ON "SerialPrefix"("createdByUserId");

-- CreateIndex
CREATE INDEX "SerialPrefix_prefix_idx" ON "SerialPrefix"("prefix");

-- CreateIndex
CREATE INDEX "Plant_serialPrefixId_idx" ON "Plant"("serialPrefixId");

-- CreateIndex
CREATE INDEX "Plant_newSerialNumber_idx" ON "Plant"("newSerialNumber");

-- AddForeignKey
ALTER TABLE "SerialPrefix" ADD CONSTRAINT "SerialPrefix_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Plant" ADD CONSTRAINT "Plant_serialPrefixId_fkey" FOREIGN KEY ("serialPrefixId") REFERENCES "SerialPrefix"("id") ON DELETE SET NULL ON UPDATE CASCADE;
