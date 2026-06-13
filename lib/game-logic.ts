// lib/game-logic.ts
export type HintStatus = 'correct' | 'present' | 'absent';

export interface Hint {
  letter: string;
  status: HintStatus;
}

export function checkAttempt(secret: string, attempt: string): Hint[] {
  const hints: Hint[] = attempt.split('').map(letter => ({ letter, status: 'absent' as HintStatus }));
  const remaining: (string | null)[] = secret.split('');

  // Premier passage : lettres bien placées
  for (let i = 0; i < attempt.length; i++) {
    if (attempt[i] === secret[i]) {
      hints[i].status = 'correct';
      remaining[i] = null;
    }
  }

  // Deuxième passage : lettres présentes mais mal placées
  for (let i = 0; i < attempt.length; i++) {
    if (hints[i].status === 'correct') continue;
    const idx = remaining.indexOf(attempt[i]);
    if (idx !== -1) {
      hints[i].status = 'present';
      remaining[idx] = null;
    }
  }

  return hints;
}

export function calculateScore(nbAttempts: number): number {
  return (6 - nbAttempts + 1) * 100;
}
