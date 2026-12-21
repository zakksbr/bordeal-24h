import { getCurrentUser } from "@/lib/session";
import { getFavoriIds, rechercherAnnonces } from "@/lib/annonces";
import AnnonceCard from "./our-components/Annonces/AnnonceCard";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim() || undefined;

  const user = await getCurrentUser();
  const annonces = rechercherAnnonces({ query });
  const favoris = getFavoriIds(user?.id);

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold text-gray-900 sm:text-3xl">
          {query ? `Résultats pour « ${query} »` : "Petites annonces"}
        </h1>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {annonces.map((annonce) => (
            <AnnonceCard
              key={annonce.id}
              id={annonce.id}
              titre={annonce.titre}
              description={annonce.description}
              prix={annonce.prix}
              location={annonce.location}
              images={annonce.images}
              createdAt={annonce.created_at}
              category={annonce.categorie}
              isFavorite={favoris.has(annonce.id)}
            />
          ))}
        </div>

        {annonces.length === 0 && (
          <p className="text-center text-gray-500">
            {query ? "Aucune annonce ne correspond à votre recherche." : "Aucune annonce pour le moment."}
          </p>
        )}
      </main>
    </div>
  );
}
