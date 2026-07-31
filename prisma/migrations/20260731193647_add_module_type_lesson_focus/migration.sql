-- CreateEnum
CREATE TYPE "ModuleType" AS ENUM ('WORKOUT', 'RECOVERY', 'GENERAL');

-- AlterTable
ALTER TABLE "Lesson" ADD COLUMN     "focusArea" TEXT,
ADD COLUMN     "icon" TEXT;

-- AlterTable
ALTER TABLE "Module" ADD COLUMN     "type" "ModuleType" NOT NULL DEFAULT 'GENERAL';

-- CreateIndex
CREATE INDEX "Lesson_focusArea_idx" ON "Lesson"("focusArea");

-- CreateIndex
CREATE INDEX "Module_type_idx" ON "Module"("type");
