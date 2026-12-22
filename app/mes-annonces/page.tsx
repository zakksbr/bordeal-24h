import Link from "next/link";
import { redirect } from "next/navigation";
import AnnonceCard from "@/app/our-components/Annonces/AnnonceCard";
import { supprimerMonAnnonce } from "@/app/actions/annonces";
import { rechercherAnnonces } from "@/lib/annonces";
import { getCurrentUser } from "@/lib/session";

export default async function MesAnnoncesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in?next=/mes-annonces");

  const annonces = rechercherAnnonces({ userId: user.id, includeHidden: true });

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Mes annonces</h1>
          <Link
            href="/create"
            className="rounded-xl border-2 border-[#2ca2d4] bg-[#2ca2d4] px-4 py-2 font-semibold text-white shadow-md hover:bg-blue-600"
          >
            Déposer une annonce
          </Link>
        </div>

        {annonces.length === 0 ? (
          <div className="text-gray-600">Vous n&apos;avez publié aucune annonce pour le moment.</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {annonces.map((a) => (
              <div key={a.id} className="flex flex-col gap-2">
                <AnnonceCard
                  id={a.id}
                  titre={a.titre}
                  description={a.description}
                  prix={a.prix}
                  location={a.location}
                  images={a.images}
                  createdAt={a.created_at}
                  category={a.categorie}
                  isFavorite={false}
                  showFavorite={false}
                />
                <form action={supprimerMonAnnonce} className="text-right">
                  <input type="hidden" name="id" value={a.id} />
                  <button
                    type="submit"
                    className="rounded-xl px-3 py-1 text-sm font-medium text-red-500 hover:bg-red-50 hover:text-red-700"
                  >
                    Supprimer
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
