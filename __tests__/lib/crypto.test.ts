// __tests__/lib/crypto.test.ts
import { encrypt, decrypt } from '@/lib/crypto';

describe('crypto AES-256-CBC', () => {
  beforeEach(() => {
    process.env.NUMERO_SECU_ENCRYPTION_KEY = '12345678901234567890123456789012';
  });

  it('chiffre et déchiffre correctement', () => {
    const original = '1 23 45 678 901 23';
    const encrypted = encrypt(original);
    expect(encrypted).not.toBe(original);
    expect(decrypt(encrypted)).toBe(original);
  });

  it('produit des textes chiffrés différents pour la même entrée (IV aléatoire)', () => {
    const enc1 = encrypt('test');
    const enc2 = encrypt('test');
    expect(enc1).not.toBe(enc2);
  });

  it('lance une erreur si la clé est absente', () => {
    delete process.env.NUMERO_SECU_ENCRYPTION_KEY;
    expect(() => encrypt('test')).toThrow();
  });
});
