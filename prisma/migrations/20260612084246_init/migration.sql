-- CreateEnum
CREATE TYPE "Difficulte" AS ENUM ('facile', 'moyen', 'difficile');

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "pseudo" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "numero_secu" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WallOfFame" (
    "id" SERIAL NOT NULL,
    "score" INTEGER NOT NULL,
    "nbAttempts" INTEGER NOT NULL,
    "difficulte" "Difficulte" NOT NULL,
    "userId" INTEGER NOT NULL,
    "motId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WallOfFame_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Mot" (
    "id" SERIAL NOT NULL,
    "word" TEXT NOT NULL,
    "longueur" INTEGER NOT NULL,
    "difficulte" "Difficulte" NOT NULL,

    CONSTRAINT "Mot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Game" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "motId" INTEGER NOT NULL,
    "attempts" TEXT[],
    "hints" JSONB[],
    "won" BOOLEAN NOT NULL DEFAULT false,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Game_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_pseudo_key" ON "User"("pseudo");

-- CreateIndex
CREATE INDEX "User_pseudo_idx" ON "User"("pseudo");

-- CreateIndex
CREATE INDEX "WallOfFame_score_idx" ON "WallOfFame"("score" DESC);

-- CreateIndex
CREATE INDEX "WallOfFame_userId_idx" ON "WallOfFame"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Mot_word_key" ON "Mot"("word");

-- CreateIndex
CREATE INDEX "Mot_difficulte_longueur_idx" ON "Mot"("difficulte", "longueur");

-- CreateIndex
CREATE INDEX "Game_userId_finishedAt_idx" ON "Game"("userId", "finishedAt");

-- CreateIndex
CREATE INDEX "Game_userId_startedAt_idx" ON "Game"("userId", "startedAt" DESC);

-- AddForeignKey
ALTER TABLE "WallOfFame" ADD CONSTRAINT "WallOfFame_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WallOfFame" ADD CONSTRAINT "WallOfFame_motId_fkey" FOREIGN KEY ("motId") REFERENCES "Mot"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Game" ADD CONSTRAINT "Game_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Game" ADD CONSTRAINT "Game_motId_fkey" FOREIGN KEY ("motId") REFERENCES "Mot"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
