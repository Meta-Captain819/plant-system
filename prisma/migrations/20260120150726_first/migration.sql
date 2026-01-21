-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'EDITOR');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InvitationAuditLog" (
    "id" TEXT NOT NULL,
    "invitedEmail" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "invitedByUserId" TEXT NOT NULL,
    "invitedUserId" TEXT NOT NULL,

    CONSTRAINT "InvitationAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Site" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdByUserId" TEXT NOT NULL,

    CONSTRAINT "Site_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdByUserId" TEXT NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Plant" (
    "id" TEXT NOT NULL,
    "plantId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "species" TEXT NOT NULL,
    "gps" TEXT NOT NULL,
    "totalHeight" DOUBLE PRECISION NOT NULL,
    "clearTrunkHeight" DOUBLE PRECISION NOT NULL,
    "trunkDiameter" DOUBLE PRECISION NOT NULL,
    "canopyDiameter" DOUBLE PRECISION NOT NULL,
    "healthScore" INTEGER NOT NULL,
    "vigor" TEXT NOT NULL,
    "crownCondition" TEXT NOT NULL,
    "pestDisease" TEXT NOT NULL,
    "mechanicalDamage" TEXT NOT NULL,
    "waterStress" TEXT NOT NULL,
    "soilCondition" TEXT NOT NULL,
    "riskRating" TEXT NOT NULL,
    "hazards" TEXT NOT NULL,
    "targets" TEXT NOT NULL,
    "immediateAction" BOOLEAN NOT NULL,
    "recommendedActions" TEXT NOT NULL,
    "lastInspection" TIMESTAMP(3) NOT NULL,
    "nextInspectionDue" TIMESTAMP(3) NOT NULL,
    "siteId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "createdByUserId" TEXT NOT NULL,

    CONSTRAINT "Plant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlantMedia" (
    "id" TEXT NOT NULL,
    "cloudinaryPublicId" TEXT NOT NULL,
    "cloudinaryUrl" TEXT NOT NULL,
    "caption" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "plantId" TEXT NOT NULL,

    CONSTRAINT "PlantMedia_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_email_idx" ON "User"("email");

-- CreateIndex
CREATE INDEX "InvitationAuditLog_invitedEmail_idx" ON "InvitationAuditLog"("invitedEmail");

-- CreateIndex
CREATE INDEX "InvitationAuditLog_invitedByUserId_idx" ON "InvitationAuditLog"("invitedByUserId");

-- CreateIndex
CREATE INDEX "InvitationAuditLog_invitedUserId_idx" ON "InvitationAuditLog"("invitedUserId");

-- CreateIndex
CREATE INDEX "Site_createdByUserId_idx" ON "Site"("createdByUserId");

-- CreateIndex
CREATE INDEX "Category_createdByUserId_idx" ON "Category"("createdByUserId");

-- CreateIndex
CREATE UNIQUE INDEX "Plant_plantId_key" ON "Plant"("plantId");

-- CreateIndex
CREATE INDEX "Plant_plantId_idx" ON "Plant"("plantId");

-- CreateIndex
CREATE INDEX "Plant_siteId_idx" ON "Plant"("siteId");

-- CreateIndex
CREATE INDEX "Plant_categoryId_idx" ON "Plant"("categoryId");

-- CreateIndex
CREATE INDEX "Plant_createdByUserId_idx" ON "Plant"("createdByUserId");

-- CreateIndex
CREATE INDEX "PlantMedia_plantId_idx" ON "PlantMedia"("plantId");

-- CreateIndex
CREATE INDEX "PlantMedia_order_idx" ON "PlantMedia"("order");

-- AddForeignKey
ALTER TABLE "InvitationAuditLog" ADD CONSTRAINT "InvitationAuditLog_invitedByUserId_fkey" FOREIGN KEY ("invitedByUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InvitationAuditLog" ADD CONSTRAINT "InvitationAuditLog_invitedUserId_fkey" FOREIGN KEY ("invitedUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Site" ADD CONSTRAINT "Site_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Plant" ADD CONSTRAINT "Plant_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Plant" ADD CONSTRAINT "Plant_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Plant" ADD CONSTRAINT "Plant_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlantMedia" ADD CONSTRAINT "PlantMedia_plantId_fkey" FOREIGN KEY ("plantId") REFERENCES "Plant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
