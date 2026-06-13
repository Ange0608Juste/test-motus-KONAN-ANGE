// __tests__/lib/game-logic.test.ts
import { checkAttempt, calculateScore } from '@/lib/game-logic';

describe('checkAttempt', () => {
  it('retourne correct pour toutes les lettres si la tentative est exacte', () => {
    const result = checkAttempt('MOTUS', 'MOTUS');
    expect(result).toEqual([
      { letter: 'M', status: 'correct' },
      { letter: 'O', status: 'correct' },
      { letter: 'T', status: 'correct' },
      { letter: 'U', status: 'correct' },
      { letter: 'S', status: 'correct' },
    ]);
  });

  it('retourne absent pour les lettres absentes du mot', () => {
    const result = checkAttempt('MOTUS', 'BBBBB');
    expect(result.every(h => h.status === 'absent')).toBe(true);
  });

  it('retourne present pour les lettres mal placées', () => {
    const result = checkAttempt('MOTUS', 'SUTOM');
    expect(result[0]).toEqual({ letter: 'S', status: 'present' });
    expect(result[1]).toEqual({ letter: 'U', status: 'present' });
    expect(result[2]).toEqual({ letter: 'T', status: 'correct' });
    expect(result[3]).toEqual({ letter: 'O', status: 'present' });
    expect(result[4]).toEqual({ letter: 'M', status: 'present' });
  });

  it('applique la déduplication — occurrences excédentaires = absent', () => {
    const result = checkAttempt('ABCDE', 'AAABC');
    expect(result[0].status).toBe('correct');
    expect(result[1].status).toBe('absent');
    expect(result[2].status).toBe('absent');
    expect(result[3].status).toBe('present');
    expect(result[4].status).toBe('present');
  });

  it("vérifie l'exemple de la spec : MOTEUR / MARCHE", () => {
    const result = checkAttempt('MOTEUR', 'MARCHE');
    expect(result[0]).toEqual({ letter: 'M', status: 'correct' });
    expect(result[1]).toEqual({ letter: 'A', status: 'absent' });
    expect(result[2]).toEqual({ letter: 'R', status: 'present' });
    expect(result[3]).toEqual({ letter: 'C', status: 'absent' });
    expect(result[4]).toEqual({ letter: 'H', status: 'absent' });
    expect(result[5]).toEqual({ letter: 'E', status: 'present' });
  });
});

describe('calculateScore', () => {
  it('retourne 600 pour 1 tentative', () => expect(calculateScore(1)).toBe(600));
  it('retourne 100 pour 6 tentatives', () => expect(calculateScore(6)).toBe(100));
  it('retourne 400 pour 3 tentatives', () => expect(calculateScore(3)).toBe(400));
});
