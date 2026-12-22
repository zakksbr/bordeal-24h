# Bordeal

Site de petites annonces entre étudiants, fait dans le cadre de l'épreuve de WEB du concours des 24h des IUT, Montpellier 2026.
Équipe 2 (unyfié) de l'IUT de Bordeaux composé de:

- Rafaël HOCQUEL
- Zakaria SABRI
- Nolan MAILLARD GOUAS
- Rafael PEETERS

## Stack

- Next.js 16 (App Router) et React 19
- Tailwind CSS 4, composants shadcn et Untitled UI
- Base SQLite dans un seul fichier, via le module `node:sqlite` inclus dans Node
- Connexion par email et mot de passe, sessions en cookie (aucun service externe)

## Lancer le site

Il faut **Node 22.13 ou plus récent** (Node 24 conseillé).

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000.

Au premier lancement, la base `data/bordeal.db` est créée avec 10 annonces d'exemple, 3 comptes et quelques messages.

| Compte | Mot de passe |
| --- | --- |
| lea@bordeal.fr | bordeal123 |
| hugo@bordeal.fr | bordeal123 |
| ines@bordeal.fr | bordeal123 |

Pour repartir d'une base neuve : `npm run reset-db`, puis relancer le site.

## Fonctionnalités

- Accueil avec toutes les annonces et la recherche de la navbar
- Page d'une annonce avec galerie, favoris et contact du vendeur
- Création d'annonce en 6 étapes, avec photos
- Mes annonces (avec suppression), mes favoris, messagerie, profil

## Organisation du code

- `app/` : pages et composants (`app/our-components/`)
- `app/actions/` : Server Actions (connexion, annonces, messages, profil)
- `lib/` : base de données (`db.ts`, `seed.ts`) et accès aux données
- `data/` : base SQLite et photos envoyées (non versionné)

## Déploiement avec Docker

```bash
docker compose up -d --build
```

Le site écoute sur le port 80. La base et les photos sont gardées dans le volume `bordeal-data`.
Les variables facultatives sont décrites dans `.env.example`.
