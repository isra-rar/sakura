-- CreateEnum
CREATE TYPE "MealType" AS ENUM ('BREAKFAST', 'LUNCH', 'SNACK', 'DINNER');

-- CreateTable
CREATE TABLE "Dish" (
    "id" UUID NOT NULL,
    "mealType" "MealType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "portions" TEXT NOT NULL,
    "calories" INTEGER NOT NULL,
    "icon" TEXT NOT NULL,
    "tags" TEXT[],
    "restrictions" TEXT[],
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Dish_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Dish_mealType_idx" ON "Dish"("mealType");

-- CreateIndex
CREATE INDEX "Dish_isPublished_idx" ON "Dish"("isPublished");
