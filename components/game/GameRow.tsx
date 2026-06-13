// components/game/GameRow.tsx
import GameCell from './GameCell';
import { Hint } from '@/lib/game-logic';

interface GameRowProps {
  wordLength: number;
  attempt?: string;
  hints?: Hint[];
  isActive?: boolean;
  currentInput?: string;
}

export default function GameRow({ wordLength, attempt, hints, isActive, currentInput }: GameRowProps) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: wordLength }).map((_, i) => {
        if (hints && attempt) {
          return <GameCell key={i} letter={attempt[i]} status={hints[i].status} />;
        }
        if (isActive) {
          const letter = currentInput?.[i];
          return <GameCell key={i} letter={letter} status={letter ? 'active' : 'empty'} />;
        }
        return <GameCell key={i} status="empty" />;
      })}
    </div>
  );
}
