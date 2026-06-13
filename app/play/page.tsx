// app/play/page.tsx
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import GameClient from '@/components/game/GameClient';

export default async function PlayPage() {
  const session = await auth();
  if (!session) redirect('/login');
  return <GameClient pseudo={session.user.name ?? 'Joueur'} />;
}
