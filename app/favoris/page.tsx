import { redirect } from "next/navigation";
import AnnonceCard from "@/app/our-components/Annonces/AnnonceCard";
import { getAnnoncesFavorites } from "@/lib/annonces";
import { getCurrentUser } from "@/lib/session";

export default async function FavorisPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in?next=/favoris");

  const favoris = getAnnoncesFavorites(user.id);

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold text-gray-900 sm:text-3xl">Mes favoris</h1>
        {favoris.length === 0 ? (
          <div className="text-gray-600">Vous n&apos;avez pas encore de favoris.</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {favoris.map((a) => (
              <AnnonceCard
                key={a.id}
                id={a.id}
                titre={a.titre}
                description={a.description}
                prix={a.prix}
                location={a.location}
                images={a.images}
                createdAt={a.created_at}
                category={a.categorie}
                isFavorite={true}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
