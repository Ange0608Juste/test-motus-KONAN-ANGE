// components/LeaderboardTable.tsx
interface ScoreEntry {
  rank: number;
  pseudo: string;
  score: number;
  nbAttempts: number;
  difficulte: string;
  createdAt: string;
}

interface LeaderboardTableProps {
  scores: ScoreEntry[];
  currentPseudo: string;
}

const medals = ['🥇', '🥈', '🥉'];

export default function LeaderboardTable({ scores, currentPseudo }: LeaderboardTableProps) {
  return (
    <div className="min-h-screen bg-[#0e6b7a] flex flex-col items-center py-8 px-4">
      <h1 className="text-white text-2xl font-bold tracking-widest mb-6">🏆 WALL OF FAME</h1>
      <div className="w-full max-w-md bg-white rounded-lg overflow-hidden shadow-lg">
        <table className="w-full">
          <thead>
            <tr className="bg-[#0e6b7a] text-white">
              <th className="py-3 px-4 text-left">#</th>
              <th className="py-3 px-4 text-left">Joueur</th>
              <th className="py-3 px-4 text-right">Score</th>
              <th className="py-3 px-4 text-center hidden sm:table-cell">Essais</th>
              <th className="py-3 px-4 text-center hidden sm:table-cell">Niveau</th>
            </tr>
          </thead>
          <tbody>
            {scores.map((entry) => (
              <tr
                key={entry.rank}
                className={`border-b border-gray-100 ${entry.pseudo === currentPseudo ? 'bg-teal-50 font-bold' : ''}`}
              >
                <td className="py-3 px-4">
                  {entry.rank <= 3 ? medals[entry.rank - 1] : entry.rank}
                </td>
                <td className="py-3 px-4">
                  {entry.pseudo}
                  {entry.pseudo === currentPseudo && <span className="ml-2 text-[#0e6b7a] text-xs">← vous</span>}
                </td>
                <td className="py-3 px-4 text-right font-mono text-[#0e6b7a]">{entry.score}</td>
                <td className="py-3 px-4 text-center hidden sm:table-cell text-gray-500">{entry.nbAttempts}/6</td>
                <td className="py-3 px-4 text-center hidden sm:table-cell text-gray-500 capitalize">{entry.difficulte}</td>
              </tr>
            ))}
            {scores.length === 0 && (
              <tr><td colSpan={5} className="py-8 text-center text-gray-400">Aucun score enregistré</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <a
        href="/play"
        className="mt-6 bg-yellow-400 text-gray-900 font-bold px-6 py-2 rounded hover:bg-yellow-300"
      >
        ▶ Jouer
      </a>
    </div>
  );
}
