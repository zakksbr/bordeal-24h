"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import AnnonceCard from "@/app/our-components/Annonces/AnnonceCard";
import Navbar from "@/app/our-components/Navbar/Navbar";

type FavoriWithAnnonce = {
  annonce_id: string;
  created_at: string;
  annonces: any;
};

export default function FavorisPage() {
  const [loading, setLoading] = useState(true);
  const [favoris, setFavoris] = useState<FavoriWithAnnonce[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const fetchFavoris = async (uid: string | null) => {
      if (!mounted) return;
      setLoading(true);
      if (!uid) {
        setFavoris([]);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("favoris")
        .select("*, annonces(*)")
        .eq("user_id", uid)
        .order("created_at", { ascending: false });

      if (error) {
        console.error(error);
        setFavoris([]);
      } else {
        setFavoris((data as FavoriWithAnnonce[]) || []);
      }

      setLoading(false);
    };

    // Check current session first
    (async () => {
      setLoading(true);
      const { data: sessionData } = await supabase.auth.getSession();
      const uid = sessionData?.session?.user?.id ?? null;
      setUserId(uid);
      await fetchFavoris(uid);
      // subscribe to auth changes to update UI when user signs in/out
      const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
        const newUid = session?.user?.id ?? null;
        setUserId(newUid);
        fetchFavoris(newUid);
      });

      return () => {
        mounted = false;
        // unsubscribe
        try {
          sub?.subscription?.unsubscribe?.();
        } catch (e) {
          // older supabase versions expose unsubscribe directly on returned object
          try {
            (sub as any)?.unsubscribe?.();
          } catch (e) {
            // ignore
          }
        }
      };
    })();
  }, []);

  const handleToggle = async (annonceId: string) => {
    if (!userId) return;

    // Optimiste: retirer de la liste si présent
    const exists = favoris.find((f) => f.annonce_id === annonceId);

    try {
      if (exists) {
        // supprimer
        await supabase
          .from("favoris")
          .delete()
          .eq("user_id", userId)
          .eq("annonce_id", annonceId);

        setFavoris((prev) => prev.filter((f) => f.annonce_id !== annonceId));
      } else {
        // ajouter
        const { data, error } = await supabase
          .from("favoris")
          .insert({ user_id: userId, annonce_id: annonceId })
          .select()
          .single();

        if (error || !data) throw error || new Error("Erreur ou donnée manquante");

        // Re-fetch annonce details in case
        const { data: annData } = await supabase
          .from("annonces")
          .select("*")
          .eq("id", annonceId)
          .single();

        setFavoris((prev) => [
          { annonce_id: annonceId, created_at: data.created_at, annonces: annData },
          ...prev,
        ]);
      }
    } catch (err) {
      console.error("Erreur toggle favori", err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <Navbar />
      </header>

      <main className="p-6">
        <h1 className="text-lg font-semibold text-gray-900 mb-4">Mes favoris</h1>
        {loading ? (
          <div className="text-gray-500">Chargement...</div>
        ) : !userId ? (
          <div className="text-gray-600">Connectez-vous pour voir vos favoris.</div>
        ) : favoris.length === 0 ? (
          <div className="text-gray-600">Vous n'avez pas encore de favoris.</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {favoris.map((f) => {
              const a = f.annonces;
              if (!a) return null;

              const images = Array.isArray(a.images) ? a.images : a.images ? [a.images] : [];

              return (
                <AnnonceCard
                  key={f.annonce_id}
                  id={f.annonce_id}
                  titre={a.titre || a.title || "Annonce"}
                  description={a.description || ""}
                  prix={Number(a.prix ?? a.price ?? 0)}
                  location={a.location || a.ville || ""}
                  images={images}
                  createdAt={a.created_at || f.created_at}
                  category={a.categories?.[0] || a.category}
                  isFavorite={true}
                  onToggleFavorite={handleToggle}
                  href={`/annonces/${f.annonce_id}`}
                />
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
