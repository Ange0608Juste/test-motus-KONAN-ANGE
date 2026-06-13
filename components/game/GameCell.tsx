// components/game/GameCell.tsx
import { HintStatus } from '@/lib/game-logic';

interface GameCellProps {
  letter?: string;
  status: 'empty' | 'active' | HintStatus;
}

const statusStyles: Record<string, string> = {
  empty: 'bg-[#0d5f6e] border border-white/20',
  active: 'bg-white text-[#0e6b7a]',
  correct: 'bg-white text-gray-800 border-4 border-red-500',
  present: 'bg-white text-gray-800 border-4 border-yellow-400 rounded-full',
  absent: 'bg-blue-800 text-white',
};

export default function GameCell({ letter, status }: GameCellProps) {
  return (
    <div
      className={`w-10 h-10 flex items-center justify-center font-bold text-base uppercase select-none transition-all ${statusStyles[status]}`}
    >
      {letter ?? ''}
    </div>
  );
}
