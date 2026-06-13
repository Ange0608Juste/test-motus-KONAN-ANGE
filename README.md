# Motus

Jeu de devinettes de mots inspiré du Motus télévisé. Trouvez le mot secret en 6 essais maximum.

---

## Prérequis

| Outil | Version minimale |
|---|---|
| Node.js | 20+ |
| npm | 10+ |
| PostgreSQL | 14+ (dev local) |
| Docker + Docker Compose | 24+ (déploiement) |

---

## Lancement en développement (sans Docker)

### 1. Installer les dépendances

```bash
npm install
```

### 2. Configurer les variables d'environnement

```bash
cp .env.example .env
```

Éditer `.env` :

```env
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/motus_db
NEXTAUTH_SECRET=une-chaine-aleatoire-de-32-caracteres-minimum
NEXTAUTH_URL=http://localhost:3000
NUMERO_SECU_ENCRYPTION_KEY=exactement-32-caracteres-ici!!
```

> Pour générer un secret sécurisé : `openssl rand -base64 32`

### 3. Créer la base de données et appliquer les migrations

```bash
npx prisma migrate dev
```

### 4. Peupler la base avec des mots français

```bash
npx prisma db seed
```

> Les mots sont récupérés via l'API open source [trouve-mot.fr](https://trouve-mot.fr) (gratuite, sans clé). Un fallback avec des mots intégrés est utilisé si l'API est inaccessible.

### 5. Lancer le serveur de développement

```bash
npm run dev
```

Ouvrir **http://localhost:3000**

---

## Lancement en production (sans Docker)

```bash
npm run build
npm run start
```

Ouvrir **http://localhost:3000**

---

## Lancement avec Docker

### Prérequis Docker

S'assurer que l'utilisateur a les droits Docker (sans `sudo`) :

```bash
sudo usermod -aG docker $USER
# Se déconnecter et reconnecter, ou exécuter :
newgrp docker
```

### 1. Configurer les variables d'environnement

```bash
cp .env.example .env
```

Éditer `.env` avec les valeurs souhaitées :

```env
NEXTAUTH_SECRET=une-chaine-aleatoire-de-32-caracteres-minimum
NEXTAUTH_URL=http://localhost:3000
NUMERO_SECU_ENCRYPTION_KEY=exactement-32-caracteres-ici!!
POSTGRES_USER=motus_user
POSTGRES_PASSWORD=motus_pass
POSTGRES_DB=motus
```

### 2. Construire et démarrer tous les services

```bash
docker compose up --build
```

L'application démarre automatiquement :
1. Lance PostgreSQL et attend qu'il soit prêt
2. Applique les migrations Prisma
3. Peuple la base avec ~300 mots français
4. Lance le serveur Next.js sur le port 3000

Ouvrir **http://localhost:3000**

### Autres commandes Docker utiles

```bash
# Démarrer en arrière-plan
docker compose up --build -d

# Voir les logs
docker compose logs -f

# Arrêter les services
docker compose down

# Arrêter et supprimer les données (base de données)
docker compose down -v

# Reconstruire l'image après un changement de code
docker compose up --build
```

---

## Documentation API (Swagger)

Disponible sur **http://localhost:3000/swagger**

---

## Commandes utiles

```bash
# Lancer les tests
npx jest

# Vérifier les types TypeScript
npx tsc --noEmit

# Ouvrir l'interface Prisma Studio (base de données)
npx prisma studio

# Réinitialiser et re-peupler la base
npx prisma migrate reset
npx prisma db seed
```

---

## Architecture

```
Next.js 15 App Router (full-stack)
├── Frontend : React 19 + Tailwind CSS
│   ├── Grille de jeu adaptive (5–10 lettres selon difficulté)
│   ├── Clavier AZERTY virtuel avec retour visuel des indices
│   └── Pages protégées par NextAuth v5 (JWT 24h)
├── Backend : API Routes Next.js
│   ├── POST /api/auth/register — inscription (bcrypt + AES-256)
│   ├── GET  /api/game          — partie en cours
│   ├── POST /api/game          — nouvelle partie
│   ├── PUT  /api/game          — soumettre une tentative
│   └── GET  /api/leaderboard   — Wall of Fame (top 20)
└── Base de données : PostgreSQL + Prisma ORM
    ├── User       — authentification, numéro sécu chiffré
    ├── Mot        — dictionnaire peuplé via trouve-mot.fr
    ├── Game       — état des parties en cours
    └── WallOfFame — classement avec niveau et nombre d'essais
```

## Niveaux de difficulté

| Niveau | Longueur du mot | Essais max |
|---|---|---|
| Facile | 5–6 lettres | 6 |
| Moyen | 7–8 lettres | 6 |
| Difficile | 9–10 lettres | 6 |

## Indices visuels

| Indicateur | Signification |
|---|---|
| Bordure rouge / carré | Lettre bien placée |
| Bordure jaune / arrondie | Lettre présente mais mal placée |
| Fond bleu | Lettre absente du mot |

---

## Variables d'environnement

Voir [`.env.example`](.env.example) pour la liste complète des variables requises.
