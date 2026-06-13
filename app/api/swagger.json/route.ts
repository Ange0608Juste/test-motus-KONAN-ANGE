// app/api/swagger.json/route.ts
import { NextResponse } from 'next/server';

const spec = {
  openapi: '3.0.0',
  info: {
    title: 'Motus API',
    version: '1.0.0',
    description: 'API du jeu Motus',
  },
  servers: [{ url: 'http://localhost:3000' }],
  components: {
    securitySchemes: {
      cookieAuth: { type: 'apiKey', in: 'cookie', name: 'next-auth.session-token' },
    },
  },
  paths: {
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Inscription',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['pseudo', 'password', 'numero_secu'],
                properties: {
                  pseudo: { type: 'string', minLength: 3, maxLength: 20 },
                  password: { type: 'string', minLength: 6 },
                  numero_secu: { type: 'string', minLength: 13, maxLength: 15 },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Compte créé' },
          400: { description: 'Données invalides' },
          409: { description: 'Pseudo déjà pris' },
        },
      },
    },
    '/api/auth/signin': {
      post: {
        tags: ['Auth'],
        summary: 'Connexion (NextAuth credentials)',
        responses: { 200: { description: 'Session créée' } },
      },
    },
    '/api/game': {
      get: {
        tags: ['Game'],
        summary: 'Récupérer la partie en cours',
        security: [{ cookieAuth: [] }],
        responses: {
          200: { description: 'Partie en cours ou null' },
          401: { description: 'Non authentifié' },
        },
      },
      post: {
        tags: ['Game'],
        summary: 'Nouvelle partie',
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['difficulte'],
                properties: {
                  difficulte: { type: 'string', enum: ['facile', 'moyen', 'difficile'] },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Nouvelle partie créée' },
          401: { description: 'Non authentifié' },
          503: { description: 'Aucun mot disponible' },
        },
      },
      put: {
        tags: ['Game'],
        summary: 'Soumettre une tentative',
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['gameId', 'attempt'],
                properties: {
                  gameId: { type: 'number' },
                  attempt: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Indices retournés' },
          400: { description: 'Mauvaise longueur' },
          401: { description: 'Non authentifié' },
          409: { description: 'Partie déjà terminée' },
          422: { description: 'Mot inconnu' },
        },
      },
    },
    '/api/leaderboard': {
      get: {
        tags: ['Leaderboard'],
        summary: 'Classement Wall of Fame (top 20)',
        security: [{ cookieAuth: [] }],
        responses: {
          200: { description: 'Liste des scores' },
          401: { description: 'Non authentifié' },
        },
      },
    },
  },
};

export function GET() {
  return NextResponse.json(spec);
}
