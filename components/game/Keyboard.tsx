// components/game/Keyboard.tsx
import { HintStatus } from '@/lib/game-logic';

const ROWS = [
  ['A', 'Z', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['Q', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M'],
  ['←', 'W', 'X', 'C', 'V', 'B', 'N', '✓'],
];

interface KeyboardProps {
  letterStatuses: Record<string, HintStatus>;
  onKey: (key: string) => void;
}

const keyStyle: Record<HintStatus, string> = {
  correct: 'bg-red-500 text-white border-red-500',
  present: 'bg-yellow-400 text-gray-800 border-yellow-400 rounded-full',
  absent: 'bg-blue-800 text-white border-blue-800',
};

export default function Keyboard({ letterStatuses, onKey }: KeyboardProps) {
  return (
    <div className="flex flex-col gap-1.5 items-center mt-4">
      {ROWS.map((row, ri) => (
        <div key={ri} className="flex gap-1">
          {row.map(key => {
            const status = letterStatuses[key];
            const base = 'min-w-[28px] h-9 px-2 flex items-center justify-center font-bold text-sm border-2 border-white/30 bg-white/90 text-[#0e6b7a] cursor-pointer select-none active:scale-95 transition-transform';
            const extra = status ? keyStyle[status] : '';
            const wide = key === '←' || key === '✓' ? 'min-w-[40px]' : '';
            return (
              <button
                key={key}
                className={`${base} ${extra} ${wide}`}
                onClick={() => onKey(key)}
              >
                {key}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
