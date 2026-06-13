// app/api/leaderboard/route.ts
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  }

  const scores = await prisma.wallOfFame.findMany({
    include: { user: { select: { pseudo: true } } },
    orderBy: { score: 'desc' },
    take: 20,
  });

  return NextResponse.json({
    leaderboard: scores.map((entry, index) => ({
      rank: index + 1,
      pseudo: entry.user.pseudo,
      score: entry.score,
      nbAttempts: entry.nbAttempts,
      difficulte: entry.difficulte,
      createdAt: entry.createdAt,
    })),
  });
}
