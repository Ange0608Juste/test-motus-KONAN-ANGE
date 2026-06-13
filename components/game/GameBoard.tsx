// components/game/GameBoard.tsx
import GameRow from './GameRow';
import { Hint } from '@/lib/game-logic';

const MAX_ATTEMPTS = 6;

interface GameBoardProps {
  wordLength: number;
  attempts: string[];
  hints: Hint[][];
  currentInput: string;
  currentRow: number;
}

export default function GameBoard({ wordLength, attempts, hints, currentInput, currentRow }: GameBoardProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {Array.from({ length: MAX_ATTEMPTS }).map((_, rowIndex) => {
        const isSubmitted = rowIndex < attempts.length;
        const isActive = rowIndex === currentRow && rowIndex < MAX_ATTEMPTS;

        return (
          <GameRow
            key={rowIndex}
            wordLength={wordLength}
            attempt={isSubmitted ? attempts[rowIndex] : undefined}
            hints={isSubmitted ? hints[rowIndex] : undefined}
            isActive={isActive}
            currentInput={isActive ? currentInput : undefined}
          />
        );
      })}
    </div>
  );
}
