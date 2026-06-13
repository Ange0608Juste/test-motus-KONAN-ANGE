// components/auth/LoginForm.tsx
'use client';
import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import Link from 'next/link';

const LoginSchema = z.object({
  pseudo: z.string().min(1, 'Pseudo requis'),
  password: z.string().min(1, 'Mot de passe requis'),
});

export default function LoginForm() {
  const [pseudo, setPseudo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const parsed = LoginSchema.safeParse({ pseudo, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setLoading(true);
    const result = await signIn('credentials', { pseudo, password, redirect: false });
    setLoading(false);
    if (result?.error) {
      setError('Pseudo ou mot de passe incorrect');
    } else {
      router.push('/play');
    }
  }

  return (
    <div className="min-h-screen bg-[#0e6b7a] flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-sm">
        <h1 className="text-2xl font-bold text-[#0e6b7a] mb-6 text-center tracking-widest">MOTUS</h1>
        <h2 className="text-lg font-semibold text-gray-700 mb-4 text-center">Connexion</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-[#0e6b7a]"
            type="text" placeholder="Pseudo" value={pseudo}
            onChange={e => setPseudo(e.target.value)} autoComplete="username"
          />
          <input
            className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-[#0e6b7a]"
            type="password" placeholder="Mot de passe" value={password}
            onChange={e => setPassword(e.target.value)} autoComplete="current-password"
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="submit" disabled={loading}
            className="bg-[#0e6b7a] text-white font-bold py-2 rounded hover:bg-[#0d5f6e] disabled:opacity-50"
          >
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-600">
          Pas encore de compte ?{' '}
          <Link href="/register" className="text-[#0e6b7a] font-semibold hover:underline">S&apos;inscrire</Link>
        </p>
      </div>
    </div>
  );
}
