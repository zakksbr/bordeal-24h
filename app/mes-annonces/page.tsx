"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import Navbar from "@/app/our-components/Navbar/Navbar";
import AnnonceCard from "@/app/our-components/Annonces/AnnonceCard";

type AnnonceLocal = {
  id: string;
  titre?: string;
  description?: string;
  prix?: number;
  location?: string;
  images?: string[] | string;
  created_at?: string;
  category?: string;
  categories?: string[];
};

export default function MesAnnoncesPage() {
  const [loading, setLoading] = useState(true);
  const [annonces, setAnnonces] = useState<AnnonceLocal[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const fetchAnnonces = async (uid: string | null) => {
      if (!mounted) return;
      setLoading(true);
      if (!uid) {
        setAnnonces([]);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("annonces")
        .select("*")
        .eq("user_id", uid)
        .order("created_at", { ascending: false });

      if (error) {
        console.error(error);
        setAnnonces([]);
      } else {
        setAnnonces((data as AnnonceLocal[]) || []);
      }

      setLoading(false);
    };

    let unsubscribeFn: (() => void) | undefined;

    const init = async () => {
      setLoading(true);
      const { data: sessionData } = await supabase.auth.getSession();
      const uid = sessionData?.session?.user?.id ?? null;
      setUserId(uid);
      await fetchAnnonces(uid);

      const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
        const newUid = session?.user?.id ?? null;
        setUserId(newUid);
        fetchAnnonces(newUid);
      });

      unsubscribeFn = () => {
        try {
          sub?.subscription?.unsubscribe?.();
        } catch {
          try {
            (sub as any)?.unsubscribe?.();
          } catch {
            /* ignore */
          }
        }
      };
    };

    init();

    return () => {
      mounted = false;
      unsubscribeFn?.();
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <Navbar />
      </header>

      <main className="p-6">
        <h1 className="text-lg font-semibold text-gray-900 mb-4">Mes annonces</h1>

        {loading ? (
          <div className="text-gray-500">Chargement...</div>
        ) : !userId ? (
          <div className="text-gray-600">Connectez-vous pour voir vos annonces.</div>
        ) : annonces.length === 0 ? (
          <div className="text-gray-600">Vous n'avez publié aucune annonce pour le moment.</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {annonces.map((a) => {
              const images = Array.isArray(a.images) ? a.images : a.images ? [a.images] : [];

              return (
                <AnnonceCard
                  key={a.id}
                  id={a.id}
                  titre={a.titre || "Annonce"}
                  description={a.description || ""}
                  prix={Number(a.prix ?? 0)}
                  location={a.location || ""}
                  images={images}
                  createdAt={a.created_at || ""}
                  category={a.categories?.[0] || a.category}
                  isFavorite={false}
                />
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
