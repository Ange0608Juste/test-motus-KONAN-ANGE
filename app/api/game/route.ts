// app/api/game/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { checkAttempt, calculateScore } from '@/lib/game-logic';
import { Difficulte } from '@prisma/client';

function unauthorized() {
  return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
}

// GET — partie en cours
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();
  const userId = parseInt(session.user.id);

  const game = await prisma.game.findFirst({
    where: { userId, finishedAt: null },
    include: { mot: true },
    orderBy: { startedAt: 'desc' },
  });

  if (!game) return NextResponse.json({ game: null });

  return NextResponse.json({
    game: {
      id: game.id,
      wordLength: game.mot.longueur,
      firstLetter: game.mot.word[0].toUpperCase(),
      attempts: game.attempts,
      hints: game.hints,
      won: game.won,
      difficulte: game.mot.difficulte,
    },
  });
}

// POST — nouvelle partie
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();
  const userId = parseInt(session.user.id);

  const body = await req.json();
  const parsed = z
    .object({ difficulte: z.enum(['facile', 'moyen', 'difficile']) })
    .safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Difficulté invalide' }, { status: 400 });
  }

  const difficulte = parsed.data.difficulte as Difficulte;

  // Terminer la partie en cours si existante
  await prisma.game.updateMany({
    where: { userId, finishedAt: null },
    data: { finishedAt: new Date() },
  });

  // Sélectionner un mot aléatoire selon la difficulté
  const count = await prisma.mot.count({ where: { difficulte } });
  if (count === 0) {
    return NextResponse.json({ error: 'Aucun mot disponible pour ce niveau' }, { status: 503 });
  }
  const skip = Math.floor(Math.random() * count);
  const mot = await prisma.mot.findFirst({
    where: { difficulte },
    skip,
  });

  const game = await prisma.game.create({
    data: { userId, motId: mot!.id, attempts: [], hints: [] },
  });

  return NextResponse.json({
    gameId: game.id,
    wordLength: mot!.longueur,
    firstLetter: mot!.word[0].toUpperCase(),
    difficulte: mot!.difficulte,
  });
}

// PUT — soumettre une tentative
export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();
  const userId = parseInt(session.user.id);

  const body = await req.json();
  const parsed = z
    .object({ gameId: z.number(), attempt: z.string().min(1) })
    .safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Données invalides' }, { status: 400 });
  }

  const game = await prisma.game.findUnique({
    where: { id: parsed.data.gameId },
    include: { mot: true },
  });

  if (!game || game.userId !== userId) {
    return NextResponse.json({ error: 'Partie introuvable' }, { status: 404 });
  }
  if (game.finishedAt !== null) {
    return NextResponse.json({ error: 'Cette partie est déjà terminée' }, { status: 409 });
  }

  const attemptUpper = parsed.data.attempt.toUpperCase();

  if (attemptUpper.length !== game.mot.longueur) {
    return NextResponse.json(
      { error: `Le mot doit faire ${game.mot.longueur} lettres` },
      { status: 400 }
    );
  }

  const hints = checkAttempt(game.mot.word.toUpperCase(), attemptUpper);
  const newAttempts = [...game.attempts, attemptUpper];
  const newHints = [...(game.hints as object[]), hints];
  const won = hints.every(h => h.status === 'correct');
  const finished = won || newAttempts.length >= 6;

  await prisma.game.update({
    where: { id: game.id },
    data: {
      attempts: newAttempts,
      hints: newHints,
      won,
      finishedAt: finished ? new Date() : undefined,
    },
  });

  if (finished && won) {
    const score = calculateScore(newAttempts.length);
    await prisma.wallOfFame.create({
      data: {
        userId,
        score,
        nbAttempts: newAttempts.length,
        difficulte: game.mot.difficulte,
        motId: game.motId,
      },
    });
  }

  return NextResponse.json({
    hints,
    won,
    finished,
    attemptsLeft: 6 - newAttempts.length,
    secret: finished ? game.mot.word.toUpperCase() : undefined,
  });
}
