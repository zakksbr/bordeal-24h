import Link from "next/link";
import { getAnnonceById, getFavoriIds } from "@/lib/annonces";
import { getUserById } from "@/lib/users";
import { getCurrentUser } from "@/lib/session";
import FavoriButton from "./FavoriButton";
import Galerie from "./Galerie";

const formatPrice = (value: number): string =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);

const timeAgo = (dateString: string): string => {
  const now = new Date();
  const date = new Date(dateString);
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "aujourd'hui";
  if (diffDays === 1) return "hier";
  if (diffDays < 30) return `il y a ${diffDays} jours`;
  return `le ${date.toLocaleDateString("fr-FR")}`;
};

export default async function AnnoncePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  const annonce = getAnnonceById(id);
  const estProprietaire = !!user && annonce?.user_id === user.id;

  if (!annonce || (annonce.is_hidden && !estProprietaire)) {
    return (
      <div className="min-h-screen bg-gray-50">
        <main className="container mx-auto px-4 py-8">
          <div className="rounded-lg bg-red-50 p-4 text-red-600">Annonce non trouvée</div>
          <Link href="/" className="mt-4 inline-flex text-indigo-600 hover:text-indigo-700">
            ← Retour à l&apos;accueil
          </Link>
        </main>
      </div>
    );
  }

  const isFavorite = getFavoriIds(user?.id).has(annonce.id);
  const vendeur = getUserById(annonce.user_id);

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <Link href="/" className="mb-6 inline-flex text-indigo-600 hover:text-indigo-700">
          ← Retour aux annonces
        </Link>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Images - Colonne gauche */}
          <Galerie images={annonce.images} titre={annonce.titre} />

          {/* Détails - Colonne droite */}
          <div className="flex flex-col gap-6">
            {/* En-tête */}
            <div>
              <h1 className="mb-2 text-3xl font-bold text-gray-900">
                {annonce.titre}
              </h1>
              <p className="text-gray-600">
                {annonce.location}
              </p>
              <p className="text-sm text-gray-500 mt-2">
                Publié {timeAgo(annonce.created_at)}
              </p>
            </div>

            {/* Prix */}
            <div className="rounded-lg bg-indigo-50 p-6">
              <p className="mb-2 text-sm text-gray-600">Prix</p>
              <p className="text-4xl font-bold text-gray-900">
                {formatPrice(annonce.prix)}
              </p>
            </div>

            {/* Boutons d'action */}
            <div className="flex gap-4">
              <FavoriButton id={annonce.id} initial={isFavorite} />
              {estProprietaire ? (
                <Link
                  href="/mes-annonces"
                  className="flex-1 flex items-center justify-center gap-2 rounded-lg border-2 border-indigo-600 px-6 py-3 font-medium text-indigo-600 hover:bg-indigo-50 transition-all"
                >
                  C&apos;est votre annonce
                </Link>
              ) : (
              <Link
                href={`/messages?avec=${annonce.user_id}&annonce=${annonce.id}`}
                className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700 transition-all"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  className="h-5 w-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
                  />
                </svg>
                Contacter {vendeur ? vendeur.prenom : "le vendeur"}
              </Link>
              )}
            </div>

            {/* Description */}
            <div>
              <h2 className="mb-3 text-lg font-semibold text-gray-900">
                Description
              </h2>
              <p className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                {annonce.description}
              </p>
            </div>

            {/* Informations supplémentaires */}
            <div className="rounded-lg border border-gray-200 p-6">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                Informations
              </h2>
              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-medium text-gray-600">Localisation</dt>
                  <dd className="mt-1 text-gray-900">{annonce.location}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">Date de publication</dt>
                  <dd className="mt-1 text-gray-900">
                    {new Date(annonce.created_at).toLocaleDateString('fr-FR')}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
