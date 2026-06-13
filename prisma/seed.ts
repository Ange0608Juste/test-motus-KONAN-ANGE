import 'dotenv/config';
import { PrismaClient, Difficulte } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// https://trouve-mot.fr — API gratuite, sans clé, mots français par longueur exacte
const TROUVE_MOT_BASE = 'https://trouve-mot.fr/api/size';

const DIFFICULTY_MAP: { difficulte: Difficulte; lengths: number[] }[] = [
  { difficulte: Difficulte.facile, lengths: [5, 6] },
  { difficulte: Difficulte.moyen, lengths: [7, 8] },
  { difficulte: Difficulte.difficile, lengths: [9, 10] },
];

const WORDS_PER_LENGTH = 50;

function normalize(word: string): string {
  return word
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
}

async function fetchWords(longueur: number, count: number): Promise<string[]> {
  try {
    const res = await fetch(`${TROUVE_MOT_BASE}/${longueur}/${count}`);
    if (!res.ok) return [];
    const data = await res.json() as { name: string }[];
    return data
      .map(entry => normalize(entry.name))
      .filter(w => w.length === longueur);
  } catch {
    return [];
  }
}

// Mots de secours si l'API est inaccessible
const FALLBACK_WORDS: { word: string; longueur: number; difficulte: Difficulte }[] = [
  { word: 'ARBRE', longueur: 5, difficulte: Difficulte.facile },
  { word: 'BLANC', longueur: 5, difficulte: Difficulte.facile },
  { word: 'BRAVE', longueur: 5, difficulte: Difficulte.facile },
  { word: 'CARTE', longueur: 5, difficulte: Difficulte.facile },
  { word: 'CHAIR', longueur: 5, difficulte: Difficulte.facile },
  { word: 'CHAMP', longueur: 5, difficulte: Difficulte.facile },
  { word: 'CHOSE', longueur: 5, difficulte: Difficulte.facile },
  { word: 'COEUR', longueur: 5, difficulte: Difficulte.facile },
  { word: 'CONTE', longueur: 5, difficulte: Difficulte.facile },
  { word: 'CORPS', longueur: 5, difficulte: Difficulte.facile },
  { word: 'COURT', longueur: 5, difficulte: Difficulte.facile },
  { word: 'DROIT', longueur: 5, difficulte: Difficulte.facile },
  { word: 'ECLAT', longueur: 5, difficulte: Difficulte.facile },
  { word: 'ECRAN', longueur: 5, difficulte: Difficulte.facile },
  { word: 'FABLE', longueur: 5, difficulte: Difficulte.facile },
  { word: 'FORCE', longueur: 5, difficulte: Difficulte.facile },
  { word: 'FRUIT', longueur: 5, difficulte: Difficulte.facile },
  { word: 'GLACE', longueur: 5, difficulte: Difficulte.facile },
  { word: 'GRACE', longueur: 5, difficulte: Difficulte.facile },
  { word: 'HERBE', longueur: 5, difficulte: Difficulte.facile },
  { word: 'ABRUPT', longueur: 6, difficulte: Difficulte.facile },
  { word: 'ACCORD', longueur: 6, difficulte: Difficulte.facile },
  { word: 'ARGENT', longueur: 6, difficulte: Difficulte.facile },
  { word: 'BEAUTE', longueur: 6, difficulte: Difficulte.facile },
  { word: 'BILLET', longueur: 6, difficulte: Difficulte.facile },
  { word: 'BOUCHE', longueur: 6, difficulte: Difficulte.facile },
  { word: 'CHAISE', longueur: 6, difficulte: Difficulte.facile },
  { word: 'CHEMIN', longueur: 6, difficulte: Difficulte.facile },
  { word: 'CINEMA', longueur: 6, difficulte: Difficulte.facile },
  { word: 'COMBAT', longueur: 6, difficulte: Difficulte.facile },
  { word: 'COURSE', longueur: 6, difficulte: Difficulte.facile },
  { word: 'CRAYON', longueur: 6, difficulte: Difficulte.facile },
  { word: 'DESERT', longueur: 6, difficulte: Difficulte.facile },
  { word: 'DEVANT', longueur: 6, difficulte: Difficulte.facile },
  { word: 'DRAGON', longueur: 6, difficulte: Difficulte.facile },
  { word: 'JARDIN', longueur: 6, difficulte: Difficulte.facile },
  { word: 'MAISON', longueur: 6, difficulte: Difficulte.facile },
  { word: 'MARCHE', longueur: 6, difficulte: Difficulte.facile },
  { word: 'MOTEUR', longueur: 6, difficulte: Difficulte.facile },
  { word: 'NATION', longueur: 6, difficulte: Difficulte.facile },
  { word: 'ABORDER', longueur: 7, difficulte: Difficulte.moyen },
  { word: 'ABSENCE', longueur: 7, difficulte: Difficulte.moyen },
  { word: 'ACCUEIL', longueur: 7, difficulte: Difficulte.moyen },
  { word: 'ALERTER', longueur: 7, difficulte: Difficulte.moyen },
  { word: 'APPELER', longueur: 7, difficulte: Difficulte.moyen },
  { word: 'ARBUSTE', longueur: 7, difficulte: Difficulte.moyen },
  { word: 'ARRIERE', longueur: 7, difficulte: Difficulte.moyen },
  { word: 'ATTAQUE', longueur: 7, difficulte: Difficulte.moyen },
  { word: 'AVANCER', longueur: 7, difficulte: Difficulte.moyen },
  { word: 'BALANCE', longueur: 7, difficulte: Difficulte.moyen },
  { word: 'BLOQUER', longueur: 7, difficulte: Difficulte.moyen },
  { word: 'BRILLER', longueur: 7, difficulte: Difficulte.moyen },
  { word: 'CABINET', longueur: 7, difficulte: Difficulte.moyen },
  { word: 'CAPITAL', longueur: 7, difficulte: Difficulte.moyen },
  { word: 'CHALEUR', longueur: 7, difficulte: Difficulte.moyen },
  { word: 'CHARBON', longueur: 7, difficulte: Difficulte.moyen },
  { word: 'COLLIER', longueur: 7, difficulte: Difficulte.moyen },
  { word: 'COULEUR', longueur: 7, difficulte: Difficulte.moyen },
  { word: 'COURAGE', longueur: 7, difficulte: Difficulte.moyen },
  { word: 'CUISINE', longueur: 7, difficulte: Difficulte.moyen },
  { word: 'ACIDULER', longueur: 8, difficulte: Difficulte.moyen },
  { word: 'ADDITION', longueur: 8, difficulte: Difficulte.moyen },
  { word: 'AFFICHER', longueur: 8, difficulte: Difficulte.moyen },
  { word: 'AGRANDIR', longueur: 8, difficulte: Difficulte.moyen },
  { word: 'ALLONGER', longueur: 8, difficulte: Difficulte.moyen },
  { word: 'ALTITUDE', longueur: 8, difficulte: Difficulte.moyen },
  { word: 'AMBIANTE', longueur: 8, difficulte: Difficulte.moyen },
  { word: 'APPROCHE', longueur: 8, difficulte: Difficulte.moyen },
  { word: 'ATTRAPER', longueur: 8, difficulte: Difficulte.moyen },
  { word: 'AVENTURE', longueur: 8, difficulte: Difficulte.moyen },
  { word: 'BACHELOR', longueur: 8, difficulte: Difficulte.moyen },
  { word: 'BAIGNOIR', longueur: 8, difficulte: Difficulte.moyen },
  { word: 'BALANCER', longueur: 8, difficulte: Difficulte.moyen },
  { word: 'BLOQUER', longueur: 7, difficulte: Difficulte.moyen },
  { word: 'BRULURES', longueur: 8, difficulte: Difficulte.moyen },
  { word: 'CARNAVAL', longueur: 8, difficulte: Difficulte.moyen },
  { word: 'CASTILLE', longueur: 8, difficulte: Difficulte.moyen },
  { word: 'CHAPERON', longueur: 8, difficulte: Difficulte.moyen },
  { word: 'CONTENIR', longueur: 8, difficulte: Difficulte.moyen },
  { word: 'CONTROLE', longueur: 8, difficulte: Difficulte.moyen },
  { word: 'ABOLITION', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'ABONDANTE', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'ACCOMPLIE', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'ACCROITRE', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'ACROBATIE', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'ADAPTABLE', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'ADMISSION', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'ADORATION', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'AFFECTION', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'AGRESSION', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'ALEATOIRE', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'ALLEGORIE', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'ALLIGATOR', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'ALLUMETTE', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'AMBIGUÏTE', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'AMPLIFIER', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'ANIMATION', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'ANONYMISE', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'APPARTENU', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'APPROCHER', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'ABSOLUMENT', longueur: 10, difficulte: Difficulte.difficile },
  { word: 'ACCESSIBLE', longueur: 10, difficulte: Difficulte.difficile },
  { word: 'ACROBATIES', longueur: 10, difficulte: Difficulte.difficile },
  { word: 'ADMIRATEUR', longueur: 10, difficulte: Difficulte.difficile },
  { word: 'ADMIRABLES', longueur: 10, difficulte: Difficulte.difficile },
  { word: 'AGENCEMENT', longueur: 10, difficulte: Difficulte.difficile },
  { word: 'AGGLOMERER', longueur: 10, difficulte: Difficulte.difficile },
  { word: 'AGRESSIVES', longueur: 10, difficulte: Difficulte.difficile },
  { word: 'AJUSTEMENT', longueur: 10, difficulte: Difficulte.difficile },
  { word: 'ALLEGEMENT', longueur: 10, difficulte: Difficulte.difficile },
  { word: 'ALLONGEANT', longueur: 10, difficulte: Difficulte.difficile },
  { word: 'AMBIVALENT', longueur: 10, difficulte: Difficulte.difficile },
  { word: 'AMELIORER', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'AMPLITUDES', longueur: 10, difficulte: Difficulte.difficile },
  { word: 'ANIMATIONS', longueur: 10, difficulte: Difficulte.difficile },
  { word: 'ANNONCIATEUR', longueur: 12, difficulte: Difficulte.difficile },
  { word: 'ANTICIPANT', longueur: 10, difficulte: Difficulte.difficile },
  { word: 'APPARTENIR', longueur: 10, difficulte: Difficulte.difficile },
  { word: 'APPRENDRE', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'APPRENTIS', longueur: 9, difficulte: Difficulte.difficile },
  { word: 'APPROBATEUR', longueur: 11, difficulte: Difficulte.difficile },
];

async function seedFromApi() {
  console.log('🌐 Mode API (trouve-mot.fr)');
  for (const { difficulte, lengths } of DIFFICULTY_MAP) {
    for (const longueur of lengths) {
      const words = await fetchWords(longueur, WORDS_PER_LENGTH * 2);
      const unique = [...new Set(words)].slice(0, WORDS_PER_LENGTH);
      let seeded = 0;
      for (const word of unique) {
        try {
          await prisma.mot.upsert({
            where: { word },
            update: {},
            create: { word, longueur, difficulte },
          });
          seeded++;
        } catch { /* doublon ignoré */ }
      }
      console.log(`  ${difficulte} (${longueur} lettres): ${seeded} mots`);
    }
  }
}

async function seedFromFallback() {
  console.log('📦 Mode fallback (mots intégrés)');
  const valid = FALLBACK_WORDS.filter(w => w.word.length === w.longueur);
  for (const entry of valid) {
    try {
      await prisma.mot.upsert({
        where: { word: entry.word },
        update: {},
        create: entry,
      });
    } catch { /* doublon ignoré */ }
  }
  const counts = await prisma.mot.groupBy({ by: ['difficulte'], _count: true });
  for (const c of counts) console.log(`  ${c.difficulte}: ${c._count} mots`);
}

async function main() {
  console.log('🌱 Seeding mots...');

  // Tester la disponibilité de l'API
  const apiAvailable = await fetch('https://trouve-mot.fr/api/size/5/1')
    .then(r => r.ok)
    .catch(() => false);

  if (apiAvailable) {
    await seedFromApi();
  } else {
    console.warn('⚠️  API trouve-mot.fr inaccessible, utilisation du fallback');
    await seedFromFallback();
  }

  console.log('✅ Seed terminé');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(async () => { await pool.end(); });
