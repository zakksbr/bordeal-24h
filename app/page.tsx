'use client'

import { useEffect, useState } from 'react'
import Navbar from './our-components/Navbar/Navbar'
import AnnonceCard from './our-components/Annonces/AnnonceCard'
import type { AnnonceCardProps } from './our-components/Annonces/AnnonceCard'
import { supabase } from '@/lib/supabaseClient'

export default function Home() {
  const [ads, setAds] = useState<AnnonceCardProps[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Récupération initiale des annonces
  useEffect(() => {
    async function fetchAnnonces() {
      setLoading(true)
      const { data: annoncesData, error: annoncesError } = await supabase
        .from('annonces')
        .select('*')
        .eq('is_hidden', false) // n'afficher que les annonces visibles
        .order('created_at', { ascending: false })

      if (annoncesError) {
        setError(annoncesError.message)
        setLoading(false)
        return
      }

      // Récupération des favoris pour l'utilisateur courant (si connecté)
      // Ici on peut récupérer tous les favoris si RLS est désactivée,
      // mais l'idéal est de filtrer par user_id si un utilisateur est connecté.
      // Pour l'instant, on prend tous les favoris (test) car pas de session.
      const { data: favorisData } = await supabase
        .from('favoris')
        .select('annonce_id')

      // Ensemble des IDs des annonces en favoris
      const favoriIds = new Set(favorisData?.map(f => f.annonce_id) || [])

      // Transformation des données pour correspondre à AnnonceCardProps
      const formatted: AnnonceCardProps[] = annoncesData.map(annonce => ({
        id: annonce.id,
        titre: annonce.titre,
        description: annonce.description || '',
        prix: annonce.prix,
        location: annonce.location || '',
        images: annonce.images || [],
        createdAt: annonce.created_at,
        category: undefined, // À adapter quand la colonne existera
        isFavorite: favoriIds.has(annonce.id),
        // Le href peut être configuré directement dans AnnonceCard (par défaut /annonces/{id})
      }))

      setAds(formatted)
      setLoading(false)
    }

    fetchAnnonces()
  }, [])

  // Gestion du toggle favori (avec mise à jour dans la base)
  const handleToggleFavorite = async (id: string) => {
    // On suppose qu'un utilisateur est connecté, sinon l'action n'aura pas d'effet.
    // Pour le test, on peut utiliser un user_id fixe (celui du script de test)
    const USER_ID = 'aaaaaaaa-1234-5678-1234-567812345678' // à remplacer par l'ID utilisateur connecté

    const currentAd = ads.find(ad => ad.id === id)
    if (!currentAd) return

    if (currentAd.isFavorite) {
      // Supprimer le favori
      await supabase
        .from('favoris')
        .delete()
        .eq('user_id', USER_ID)
        .eq('annonce_id', id)
    } else {
      // Ajouter le favori
      await supabase
        .from('favoris')
        .insert({ user_id: USER_ID, annonce_id: id })
    }

    // Mise à jour optimiste de l'état local
    setAds(prev =>
      prev.map(ad =>
        ad.id === id ? { ...ad, isFavorite: !ad.isFavorite } : ad
      )
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="container mx-auto px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold text-gray-900 sm:text-3xl">
          Petites annonces
        </h1>

        {/* Gestion du chargement et des erreurs */}
        {loading && (
          <div className="text-center text-gray-500">Chargement...</div>
        )}
        {error && (
          <div className="text-center text-red-500">
            Erreur : {error}
          </div>
        )}

        {/* Grille d'annonces */}
        {!loading && !error && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {ads.map(ad => (
                <AnnonceCard
                  key={ad.id}
                  {...ad}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>

            {ads.length === 0 && (
              <p className="text-center text-gray-500">Aucune annonce pour le moment.</p>
            )}
          </>
        )}
      </main>
    </div>
  )
}