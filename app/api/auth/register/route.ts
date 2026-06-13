// app/api/auth/register/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { encrypt } from '@/lib/crypto';

const RegisterSchema = z.object({
  pseudo: z.string().min(3).max(20).regex(/^[a-zA-Z0-9_]+$/, 'Pseudo invalide'),
  password: z.string().min(6),
  numero_secu: z.string().min(13).max(15),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Données invalides', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { pseudo, password, numero_secu } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { pseudo } });
    if (existing) {
      return NextResponse.json({ error: 'Ce pseudo est déjà pris' }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const encryptedNumeroSecu = encrypt(numero_secu);

    const user = await prisma.user.create({
      data: { pseudo, password: hashedPassword, numero_secu: encryptedNumeroSecu },
    });

    return NextResponse.json({ id: user.id, pseudo: user.pseudo }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
