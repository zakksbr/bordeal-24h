import type { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { hashPassword } from "./password";

// Comptes de démo : mot de passe « bordeal123 » pour tous.
export const DEMO_PASSWORD = "bordeal123";

const USERS = [
  { key: "lea", prenom: "Léa", nom: "Martin", email: "lea@bordeal.fr", telephone: "06 11 22 33 44" },
  { key: "hugo", prenom: "Hugo", nom: "Bernard", email: "hugo@bordeal.fr", telephone: "06 55 66 77 88" },
  { key: "ines", prenom: "Inès", nom: "Dubois", email: "ines@bordeal.fr", telephone: "" },
] as const;

type UserKey = (typeof USERS)[number]["key"];

const ANNONCES: {
  key: string;
  user: UserKey;
  titre: string;
  description: string;
  prix: number;
  location: string;
  categorie: string;
  joursAvant: number;
}[] = [
  {
    key: "velo",
    user: "lea",
    titre: "Vélo de ville 28 pouces",
    description:
      "Vélo de ville en bon état, 7 vitesses, garde-boue et porte-bagages. Idéal pour aller à la fac. Antivol fourni.",
    prix: 90,
    location: "Talence",
    categorie: "Sport",
    joursAvant: 0,
  },
  {
    key: "bureau",
    user: "hugo",
    titre: "Bureau blanc + chaise",
    description:
      "Bureau 120 x 60 cm et chaise de bureau réglable. Quelques rayures sur le plateau, sinon parfait. À récupérer sur place.",
    prix: 45,
    location: "Bordeaux",
    categorie: "Maison & Jardin",
    joursAvant: 1,
  },
  {
    key: "calculatrice",
    user: "ines",
    titre: "Calculatrice graphique TI-83 Premium CE",
    description:
      "Calculatrice graphique avec câble de recharge et housse. Mode examen fonctionnel. Utilisée deux ans.",
    prix: 40,
    location: "Gradignan",
    categorie: "Électronique",
    joursAvant: 2,
  },
  {
    key: "livres",
    user: "hugo",
    titre: "Lot de livres BUT Informatique",
    description:
      "Lot de 5 livres : Java, SQL, réseaux, algorithmique et anglais technique. Très peu annotés. Vendu ensemble.",
    prix: 25,
    location: "Talence",
    categorie: "Livres",
    joursAvant: 3,
  },
  {
    key: "colocation",
    user: "lea",
    titre: "Chambre en colocation près du campus",
    description:
      "Chambre meublée de 12 m² dans une coloc de 3 étudiants, à 10 min à pied du tram B. Charges comprises, dispo en janvier.",
    prix: 380,
    location: "Pessac",
    categorie: "Immobilier",
    joursAvant: 4,
  },
  {
    key: "ecran",
    user: "ines",
    titre: "Écran 24 pouces Full HD",
    description:
      "Écran 24\" 1080p, 75 Hz, entrées HDMI et VGA. Câble HDMI inclus. Parfait pour un deuxième écran.",
    prix: 60,
    location: "Bordeaux",
    categorie: "Multimédia",
    joursAvant: 6,
  },
  {
    key: "frigo",
    user: "hugo",
    titre: "Mini-frigo pour studio",
    description:
      "Mini-frigo 45 L avec petit compartiment congélation. Silencieux, idéal pour une chambre étudiante.",
    prix: 50,
    location: "Pessac",
    categorie: "Maison & Jardin",
    joursAvant: 8,
  },
  {
    key: "cours",
    user: "ines",
    titre: "Cours particuliers de maths (collège / lycée)",
    description:
      "Étudiante en BUT Informatique, je donne des cours de maths jusqu'à la terminale. Prix à l'heure, à domicile ou en visio.",
    prix: 15,
    location: "Bordeaux",
    categorie: "Services",
    joursAvant: 10,
  },
  {
    key: "manette",
    user: "lea",
    titre: "Manette PS5 DualSense",
    description: "Manette officielle blanche, aucun drift, vendue avec son câble USB-C.",
    prix: 35,
    location: "Mérignac",
    categorie: "Jeux & Jouets",
    joursAvant: 12,
  },
  {
    key: "guitare",
    user: "hugo",
    titre: "Guitare acoustique pour débutant",
    description:
      "Guitare folk taille adulte avec housse, accordeur et médiators. Cordes changées récemment.",
    prix: 70,
    location: "Bègles",
    categorie: "Musique",
    joursAvant: 15,
  },
];

const MESSAGES: { from: UserKey; to: UserKey; annonce: string; content: string; minutesAvant: number }[] = [
  { from: "hugo", to: "lea", annonce: "velo", content: "Salut ! Le vélo est toujours dispo ?", minutesAvant: 180 },
  { from: "lea", to: "hugo", annonce: "velo", content: "Oui toujours ! Tu peux passer le voir à Talence.", minutesAvant: 170 },
  { from: "hugo", to: "lea", annonce: "velo", content: "Top, demain vers 18h ça te va ?", minutesAvant: 160 },
  { from: "ines", to: "hugo", annonce: "livres", content: "Bonjour, vous feriez le lot de livres à 20 € ?", minutesAvant: 60 },
];

function isoAvant(ms: number) {
  return new Date(Date.now() - ms).toISOString();
}

export function seed(db: DatabaseSync) {
  const userIds = {} as Record<UserKey, string>;
  const annonceIds: Record<string, string> = {};

  const insertUser = db.prepare(
    "INSERT INTO users (id, email, password_hash, prenom, nom, telephone) VALUES (?, ?, ?, ?, ?, ?)",
  );
  const insertAnnonce = db.prepare(
    "INSERT INTO annonces (id, user_id, titre, description, prix, location, categorie, images, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
  );
  const insertMessage = db.prepare(
    "INSERT INTO messages (id, sender_id, receiver_id, annonce_id, content, created_at) VALUES (?, ?, ?, ?, ?, ?)",
  );

  db.exec("BEGIN");
  try {
    for (const u of USERS) {
      userIds[u.key] = randomUUID();
      insertUser.run(userIds[u.key], u.email, hashPassword(DEMO_PASSWORD), u.prenom, u.nom, u.telephone);
    }
    for (const a of ANNONCES) {
      annonceIds[a.key] = randomUUID();
      insertAnnonce.run(
        annonceIds[a.key],
        userIds[a.user],
        a.titre,
        a.description,
        a.prix,
        a.location,
        a.categorie,
        JSON.stringify([`/images/annonces/${a.key}.svg`]),
        isoAvant(a.joursAvant * 86_400_000 + 3_600_000),
      );
    }
    for (const m of MESSAGES) {
      insertMessage.run(
        randomUUID(),
        userIds[m.from],
        userIds[m.to],
        annonceIds[m.annonce],
        m.content,
        isoAvant(m.minutesAvant * 60_000),
      );
    }
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
