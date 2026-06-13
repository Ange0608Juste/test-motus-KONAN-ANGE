// components/auth/RegisterForm.tsx
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import Link from 'next/link';

const RegisterSchema = z.object({
  pseudo: z.string().min(3, 'Pseudo : 3 caractères minimum').max(20).regex(/^[a-zA-Z0-9_]+$/, 'Lettres, chiffres et _ uniquement'),
  password: z.string().min(6, 'Mot de passe : 6 caractères minimum'),
  numero_secu: z.string().min(13, 'Numéro de sécurité sociale invalide').max(15),
});

export default function RegisterForm() {
  const [form, setForm] = useState({ pseudo: '', password: '', numero_secu: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError('');
    const parsed = RegisterSchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.issues.forEach((err) => {
        if (err.path.length > 0) {
          fieldErrors[String(err.path[0])] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setLoading(true);
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      router.push('/login?registered=1');
    } else {
      setServerError(data.error ?? 'Erreur serveur');
    }
  }

  return (
    <div className="min-h-screen bg-[#0e6b7a] flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-sm">
        <h1 className="text-2xl font-bold text-[#0e6b7a] mb-6 text-center tracking-widest">MOTUS</h1>
        <h2 className="text-lg font-semibold text-gray-700 mb-4 text-center">Inscription</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {(['pseudo', 'password', 'numero_secu'] as const).map(field => (
            <div key={field}>
              <input
                className="border border-gray-300 rounded px-3 py-2 w-full focus:outline-none focus:border-[#0e6b7a]"
                name={field}
                type={field === 'password' ? 'password' : 'text'}
                placeholder={field === 'numero_secu' ? 'Numéro de sécurité sociale' : field === 'password' ? 'Mot de passe' : 'Pseudo'}
                value={form[field]}
                onChange={handleChange}
              />
              {errors[field] && <p className="text-red-500 text-xs mt-1">{errors[field]}</p>}
            </div>
          ))}
          {serverError && <p className="text-red-500 text-sm">{serverError}</p>}
          <button
            type="submit" disabled={loading}
            className="bg-[#0e6b7a] text-white font-bold py-2 rounded hover:bg-[#0d5f6e] disabled:opacity-50 mt-1"
          >
            {loading ? 'Inscription...' : "S'inscrire"}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-600">
          Déjà un compte ?{' '}
          <Link href="/login" className="text-[#0e6b7a] font-semibold hover:underline">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}
