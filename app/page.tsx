"use client";

import { supabase } from "@/lib/supabaseClient";
import { useUser } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import type { AnnonceCardProps } from "./our-components/Annonces/AnnonceCard";
import AnnonceCard from "./our-components/Annonces/AnnonceCard";

export default function Home() {
  const { isSignedIn } = useUser();

  const [ads, setAds] = useState<AnnonceCardProps[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAnnonces() {
      if (!isSignedIn) {
        setLoading(false);
        return;
      }

      setLoading(true);

      const { data: annoncesData, error: annoncesError } = await supabase
        .from("annonces")
        .select("*")
        .eq("is_hidden", false)
        .order("created_at", { ascending: false });

      if (annoncesError) {
        setError(annoncesError.message);
        setLoading(false);
        return;
      }

      const { data: favorisData } = await supabase
        .from("favoris")
        .select("annonce_id");

      const favoriIds = new Set(favorisData?.map((f) => f.annonce_id) || []);

      const formatted: AnnonceCardProps[] = annoncesData.map((annonce) => ({
        id: annonce.id,
        titre: annonce.titre,
        description: annonce.description || "",
        prix: annonce.prix,
        location: annonce.location || "",
        images: annonce.images || [],
        createdAt: annonce.created_at,
        category: undefined,
        isFavorite: favoriIds.has(annonce.id),
      }));

      setAds(formatted);
      setLoading(false);
    }

    fetchAnnonces();
  }, [isSignedIn]);

  const handleToggleFavorite = async (id: string) => {
    const USER_ID = "aaaaaaaa-1234-5678-1234-567812345678";

    const currentAd = ads.find((ad) => ad.id === id);

    if (!currentAd) return;

    if (currentAd.isFavorite) {
      await supabase
        .from("favoris")
        .delete()
        .eq("user_id", USER_ID)
        .eq("annonce_id", id);
    } else {
      await supabase.from("favoris").insert({
        user_id: USER_ID,
        annonce_id: id,
      });
    }

    setAds((prev) =>
      prev.map((ad) =>
        ad.id === id ? { ...ad, isFavorite: !ad.isFavorite } : ad,
      ),
    );
  };

  if (!isSignedIn) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Veuillez vous connecter
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold text-gray-900 sm:text-3xl">
          Petites annonces
        </h1>

        {loading && (
          <div className="text-center text-gray-500">Chargement...</div>
        )}

        {error && (
          <div className="text-center text-red-500">Erreur : {error}</div>
        )}

        {!loading && !error && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {ads.map((ad) => (
                <AnnonceCard
                  key={ad.id}
                  {...ad}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>

            {ads.length === 0 && (
              <p className="text-center text-gray-500">
                Aucune annonce pour le moment.
              </p>
            )}
          </>
        )}
      </main>
    </div>
  );
}
