// app/leaderboard/page.tsx
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import LeaderboardTable from '@/components/LeaderboardTable';

export default async function LeaderboardPage() {
  const session = await auth();
  if (!session) redirect('/login');

  const entries = await prisma.wallOfFame.findMany({
    include: { user: { select: { pseudo: true } } },
    orderBy: { score: 'desc' },
    take: 20,
  });

  const scores = entries.map((entry, index) => ({
    rank: index + 1,
    pseudo: entry.user.pseudo,
    score: entry.score,
    nbAttempts: entry.nbAttempts,
    difficulte: entry.difficulte,
    createdAt: entry.createdAt.toISOString(),
  }));

  return <LeaderboardTable scores={scores} currentPseudo={session.user.name ?? ''} />;
}
