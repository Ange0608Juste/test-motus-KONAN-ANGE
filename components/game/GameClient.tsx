// components/game/GameClient.tsx
'use client';
import { useReducer, useEffect, useCallback } from 'react';
import GameBoard from './GameBoard';
import Keyboard from './Keyboard';
import { Hint, HintStatus } from '@/lib/game-logic';

interface GameState {
  gameId: number | null;
  wordLength: number;
  firstLetter: string;
  difficulte: 'facile' | 'moyen' | 'difficile';
  attempts: string[];
  hints: Hint[][];
  currentInput: string;
  letterStatuses: Record<string, HintStatus>;
  won: boolean;
  finished: boolean;
  message: string;
  loading: boolean;
}

type Action =
  | { type: 'SET_GAME'; payload: { gameId: number; wordLength: number; firstLetter: string; difficulte: string; attempts?: string[]; hints?: Hint[][] } }
  | { type: 'ADD_LETTER'; letter: string }
  | { type: 'REMOVE_LETTER' }
  | { type: 'SUBMIT_RESULT'; payload: { attempt: string; hints: Hint[]; won: boolean; finished: boolean; secret?: string; attemptsLeft: number } }
  | { type: 'SET_MESSAGE'; message: string }
  | { type: 'SET_LOADING'; loading: boolean }
  | { type: 'SET_DIFFICULTE'; difficulte: 'facile' | 'moyen' | 'difficile' };

function buildLetterStatuses(attempts: string[], hints: Hint[][]): Record<string, HintStatus> {
  const statuses: Record<string, HintStatus> = {};
  const priority: HintStatus[] = ['correct', 'present', 'absent'];
  attempts.forEach((attempt, ai) => {
    hints[ai].forEach(hint => {
      const current = statuses[hint.letter];
      if (!current || priority.indexOf(hint.status) < priority.indexOf(current)) {
        statuses[hint.letter] = hint.status;
      }
    });
  });
  return statuses;
}

const initialState: GameState = {
  gameId: null, wordLength: 7, firstLetter: '', difficulte: 'moyen',
  attempts: [], hints: [], currentInput: '', letterStatuses: {},
  won: false, finished: false, message: '', loading: false,
};

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'SET_GAME':
      return {
        ...initialState,
        ...action.payload,
        difficulte: action.payload.difficulte as 'facile' | 'moyen' | 'difficile',
        currentInput: action.payload.firstLetter,
        attempts: action.payload.attempts ?? [],
        hints: action.payload.hints ?? [],
        letterStatuses: buildLetterStatuses(action.payload.attempts ?? [], action.payload.hints ?? []),
      };
    case 'ADD_LETTER':
      if (state.currentInput.length >= state.wordLength) return state;
      return { ...state, currentInput: state.currentInput + action.letter };
    case 'REMOVE_LETTER':
      if (state.currentInput.length <= 1) return state;
      return { ...state, currentInput: state.currentInput.slice(0, -1) };
    case 'SUBMIT_RESULT': {
      const newAttempts = [...state.attempts, action.payload.attempt];
      const newHints = [...state.hints, action.payload.hints];
      const newLetterStatuses = buildLetterStatuses(newAttempts, newHints);
      const msg = action.payload.won
        ? '🎉 Bravo ! Vous avez trouvé le mot !'
        : action.payload.finished
        ? `😞 Perdu ! Le mot était : ${action.payload.secret}`
        : `${action.payload.attemptsLeft} essai(s) restant(s)`;
      return {
        ...state,
        attempts: newAttempts,
        hints: newHints,
        letterStatuses: newLetterStatuses,
        won: action.payload.won,
        finished: action.payload.finished,
        currentInput: state.firstLetter,
        message: msg,
      };
    }
    case 'SET_MESSAGE': return { ...state, message: action.message };
    case 'SET_LOADING': return { ...state, loading: action.loading };
    case 'SET_DIFFICULTE': return { ...state, difficulte: action.difficulte };
    default: return state;
  }
}

export default function GameClient({ pseudo }: { pseudo: string }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const startGame = useCallback(async (difficulte: string) => {
    dispatch({ type: 'SET_LOADING', loading: true });
    try {
      const res = await fetch('/api/game', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ difficulte }),
      });
      const data = await res.json();
      if (res.ok) {
        dispatch({ type: 'SET_GAME', payload: { gameId: data.gameId, wordLength: data.wordLength, firstLetter: data.firstLetter, difficulte: data.difficulte } });
      } else {
        dispatch({ type: 'SET_MESSAGE', message: data.error });
      }
    } finally {
      dispatch({ type: 'SET_LOADING', loading: false });
    }
  }, []);

  useEffect(() => {
    (async () => {
      const res = await fetch('/api/game');
      const data = await res.json();
      if (data.game) {
        dispatch({ type: 'SET_GAME', payload: { gameId: data.game.id, wordLength: data.game.wordLength, firstLetter: data.game.firstLetter, difficulte: data.game.difficulte, attempts: data.game.attempts, hints: data.game.hints as Hint[][] } });
      } else {
        await startGame('moyen');
      }
    })();
  }, [startGame]);

  const submitAttempt = useCallback(async () => {
    if (!state.gameId || state.currentInput.length !== state.wordLength || state.finished) return;
    dispatch({ type: 'SET_LOADING', loading: true });
    try {
      const res = await fetch('/api/game', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId: state.gameId, attempt: state.currentInput }),
      });
      const data = await res.json();
      if (res.ok) {
        dispatch({ type: 'SUBMIT_RESULT', payload: { attempt: state.currentInput, hints: data.hints, won: data.won, finished: data.finished, secret: data.secret, attemptsLeft: data.attemptsLeft } });
      } else {
        dispatch({ type: 'SET_MESSAGE', message: data.error });
      }
    } finally {
      dispatch({ type: 'SET_LOADING', loading: false });
    }
  }, [state.gameId, state.currentInput, state.wordLength, state.finished]);

  const handleKey = useCallback((key: string) => {
    if (state.finished || state.loading) return;
    if (key === '←' || key === 'Backspace') dispatch({ type: 'REMOVE_LETTER' });
    else if (key === '✓' || key === 'Enter') submitAttempt();
    else if (/^[A-ZÀ-Üa-zà-ü]$/.test(key)) dispatch({ type: 'ADD_LETTER', letter: key.toUpperCase() });
  }, [state.finished, state.loading, submitAttempt]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => handleKey(e.key);
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleKey]);

  return (
    <div className="min-h-screen bg-[#0e6b7a] flex flex-col items-center py-6 px-4">
      <div className="w-full max-w-md flex justify-between items-center mb-6">
        <h1 className="text-white text-2xl font-bold tracking-widest">MOTUS</h1>
        <div className="flex items-center gap-3">
          <select
            className="bg-[#0d5f6e] text-white border border-white/30 rounded px-2 py-1 text-sm"
            value={state.difficulte}
            onChange={e => {
              const d = e.target.value as 'facile' | 'moyen' | 'difficile';
              dispatch({ type: 'SET_DIFFICULTE', difficulte: d });
              startGame(d);
            }}
          >
            <option value="facile">Facile (5-6 lettres)</option>
            <option value="moyen">Moyen (7-8 lettres)</option>
            <option value="difficile">Difficile (9-10 lettres)</option>
          </select>
          <span className="text-white/80 text-sm">{pseudo}</span>
        </div>
      </div>

      <GameBoard
        wordLength={state.wordLength}
        attempts={state.attempts}
        hints={state.hints}
        currentInput={state.currentInput}
        currentRow={state.attempts.length}
      />

      {state.message && (
        <p className="mt-4 text-white font-semibold text-center">{state.message}</p>
      )}

      {state.finished && (
        <button
          className="mt-3 bg-yellow-400 text-gray-900 font-bold px-6 py-2 rounded hover:bg-yellow-300"
          onClick={() => startGame(state.difficulte)}
        >
          ▶ Nouvelle partie
        </button>
      )}

      <Keyboard letterStatuses={state.letterStatuses} onKey={handleKey} />

      <div className="flex gap-4 mt-4 text-xs text-white/70">
        <span className="border-2 border-red-500 px-2 py-0.5">■ Bien placée</span>
        <span className="border-2 border-yellow-400 rounded-full px-2 py-0.5">○ Mal placée</span>
        <span className="bg-blue-800 px-2 py-0.5">■ Absente</span>
      </div>
    </div>
  );
}
