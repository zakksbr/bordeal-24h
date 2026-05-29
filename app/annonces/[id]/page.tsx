'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabaseClient'
import type { Annonce } from '@/server/annonces'

const FALLBACK_IMAGE = '/images/placeholder-ad.svg'

export default function AnnoncePage() {
  const params = useParams()
  const id = params.id as string
  const [annonce, setAnnonce] = useState<Annonce | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isFavorite, setIsFavorite] = useState(false)

  useEffect(() => {
    async function fetchAnnonce() {
      setLoading(true)
      const { data, error: fetchError } = await supabase
        .from('annonces')
        .select('*')
        .eq('id', id)
        .eq('is_hidden', false)
        .single()

      if (fetchError || !data) {
        setError('Annonce non trouvée')
        setLoading(false)
        return
      }

      setAnnonce(data)

      const { data: sessionData } = await supabase.auth.getSession()
      const userId = sessionData?.session?.user?.id

      if (userId) {
        const { data: favoritesData } = await supabase
          .from('favoris')
          .select('*')
          .eq('user_id', userId)
          .eq('annonce_id', id)
        
        setIsFavorite(!!(favoritesData && favoritesData.length > 0))
      }

      setLoading(false)
    }

    fetchAnnonce()
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <main className="container mx-auto px-4 py-8">
          <div className="text-center text-gray-500">Chargement...</div>
        </main>
      </div>
    )
  }

  if (error || !annonce) {
    return (
      <div className="min-h-screen bg-gray-50">
        <main className="container mx-auto px-4 py-8">
          <div className="rounded-lg bg-red-50 p-4 text-red-600">
            {error || 'Annonce non trouvée'}
          </div>
          <Link href="/" className="mt-4 inline-flex text-indigo-600 hover:text-indigo-700">
            ← Retour à l'accueil
          </Link>
        </main>
      </div>
    )
  }

  const images = annonce.images || [FALLBACK_IMAGE]

  const formatPrice = (value: number): string =>
    new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(value)

  const timeAgo = (dateString: string): string => {
    const now = new Date()
    const date = new Date(dateString)
    const diffDays = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24),
    )
    if (diffDays === 0) return 'Aujourd\'hui'
    if (diffDays === 1) return 'Hier'
    if (diffDays < 30) return `Il y a ${diffDays} jours`
    return date.toLocaleDateString('fr-FR')
  }

  const handleToggleFavorite = async () => {
    const { data: sessionData } = await supabase.auth.getSession()
    const USER_ID = sessionData?.session?.user?.id

    if (!USER_ID) {
      alert('Vous devez être connecté pour gérer vos favoris.')
      return
    }

    if (isFavorite) {
      await supabase
        .from('favoris')
        .delete()
        .eq('user_id', USER_ID)
        .eq('annonce_id', id)
    } else {
      await supabase
        .from('favoris')
        .insert({ user_id: USER_ID, annonce_id: id })
    }

    setIsFavorite(!isFavorite)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <Link href="/" className="mb-6 inline-flex text-indigo-600 hover:text-indigo-700">
          ← Retour aux annonces
        </Link>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Images - Colonne gauche */}
          <div className="flex flex-col gap-4">
            {/* Image principale */}
            <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-gray-100">
              <img
                src={images[currentImageIndex]}
                alt={annonce.titre}
                className="h-full w-full object-cover"
                onError={(e) => {
                  if (e.currentTarget.src !== FALLBACK_IMAGE) {
                    e.currentTarget.src = FALLBACK_IMAGE
                  }
                }}
              />
            </div>

            {/* Galerie d'images miniatures */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg transition-all ${
                      currentImageIndex === index
                        ? 'ring-2 ring-indigo-500'
                        : 'opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${annonce.titre} ${index + 1}`}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        if (e.currentTarget.src !== FALLBACK_IMAGE) {
                          e.currentTarget.src = FALLBACK_IMAGE
                        }
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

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
              <button
                onClick={handleToggleFavorite}
                className={`flex-1 flex items-center justify-center gap-2 rounded-lg px-6 py-3 font-medium transition-all ${
                  isFavorite
                    ? 'bg-red-100 text-red-600 hover:bg-red-200'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill={isFavorite ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth={2}
                  className="h-5 w-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                  />
                </svg>
                {isFavorite ? 'Dans les favoris' : 'Ajouter aux favoris'}
              </button>
              <button className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700 transition-all">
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
                Contacter le vendeur
              </button>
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
                  <dt className="text-sm font-medium text-gray-600">Location</dt>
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
