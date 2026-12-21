"use client";

// ============================================================
// Types locaux (correspondent à ta structure Supabase)
// ============================================================
export interface AnnonceCardProps {
  id: string; // uuid
  titre: string; // colonne 'titre'
  description: string; // colonne 'description'
  prix: number; // numeric de la DB (converti en nombre)
  location: string; // texte libre (ex: "Lyon, Auvergne-Rhône-Alpes")
  images: string[]; // text[] de la DB
  createdAt: string; // colonne 'created_at' (timestamp ISO)
  category?: string | null; // colonne 'categorie', badge optionnel
  isFavorite: boolean; // état initial
  onToggleFavorite?: (id: string, isFavorite: boolean) => void; // appelé après le changement
  showFavorite?: boolean;
  href?: string; // lien vers la page détail
}

// ============================================================
// Composant
// ============================================================
import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { basculerFavori } from "@/app/actions/annonces";

const FALLBACK_IMAGE = "/images/placeholder-ad.svg";

const categoryColors: Record<string, string> = {
  Immobilier: "bg-blue-100 text-blue-800",
  Véhicules: "bg-green-100 text-green-800",
  Mode: "bg-purple-100 text-purple-800",
  Multimédia: "bg-yellow-100 text-yellow-800",
  Maison: "bg-orange-100 text-orange-800",
  "Maison & Jardin": "bg-orange-100 text-orange-800",
  Électronique: "bg-sky-100 text-sky-800",
  Sport: "bg-emerald-100 text-emerald-800",
  Livres: "bg-pink-100 text-pink-800",
  Services: "bg-indigo-100 text-indigo-800",
  Musique: "bg-amber-100 text-amber-800",
  "Jeux & Jouets": "bg-rose-100 text-rose-800",
  Emploi: "bg-red-100 text-red-800",
  default: "bg-gray-100 text-gray-800",
};

const AnnonceCard: React.FC<AnnonceCardProps> = ({
  id,
  titre,
  description,
  prix,
  location,
  images,
  createdAt,
  category,
  isFavorite: isFavoriteInitial,
  onToggleFavorite,
  showFavorite = true,
  href = `/annonces/${id}`,
}) => {
  const mainImage = images?.[0] || FALLBACK_IMAGE;
  const [isFavorite, setIsFavorite] = React.useState(isFavoriteInitial);
  const router = useRouter();
  const pathname = usePathname();

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFavorite((v) => !v); // affichage immédiat
    const etat = await basculerFavori(id);
    if (etat === null) {
      setIsFavorite(isFavoriteInitial);
      router.push(`/sign-in?next=${encodeURIComponent(pathname)}`);
      return;
    }
    setIsFavorite(etat);
    onToggleFavorite?.(id, etat);
  };

  const formatPrice = (value: number): string =>
    new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    }).format(value);

  const timeAgo = (dateString: string): string => {
    const now = new Date();
    const date = new Date(dateString);
    const diffDays = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24),
    );
    if (diffDays === 0) return "Aujourd'hui";
    if (diffDays === 1) return "Hier";
    if (diffDays < 30) return `Il y a ${diffDays} jours`;
    return date.toLocaleDateString("fr-FR");
  };

  const cardContent = (
    <div className="group relative flex flex-col overflow-hidden rounded-xl bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md h-4/5">
      {/* Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
        <img
          src={mainImage}
          alt={titre}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_IMAGE) {
              e.currentTarget.src = FALLBACK_IMAGE;
            }
          }}
        />
        {showFavorite && (
        <button
          type="button"
          onClick={handleFavoriteClick}
          className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 backdrop-blur-sm transition-colors hover:bg-white"
          aria-label={
            isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"
          }
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill={isFavorite ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth={2}
            className={`h-5 w-5 ${
              isFavorite ? "text-red-500" : "text-gray-600"
            } transition-colors`}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
            />
          </svg>
        </button>
        )}
      </div>

      {/* Contenu */}
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <div className="flex items-center justify-between">
          {category ? (
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                categoryColors[category] || categoryColors.default
              }`}
            >
              {category}
            </span>
          ) : (
            <span />
          )}
          <time className="text-xs text-gray-400" dateTime={createdAt}>
            {timeAgo(createdAt)}
          </time>
        </div>

        <h3 className="line-clamp-1 text-sm font-semibold text-gray-900 sm:text-base">
          {titre}
        </h3>

        <p className="line-clamp-2 text-xs text-gray-600 sm:text-sm">
          {description}
        </p>

        <div className="mt-auto flex items-end justify-between pt-2">
          <span className="text-lg font-bold text-gray-900">
            {formatPrice(prix)}
          </span>
          <span className="text-xs text-gray-500 sm:text-sm">{location}</span>
        </div>
      </div>
    </div>
  );

  return href ? (
    <Link
      href={href}
      className="block focus:outline-none focus:ring-2 focus:ring-[#2ca2d4] rounded-xl"
    >
      {cardContent}
    </Link>
  ) : (
    cardContent
  );
};

export default React.memo(AnnonceCard);
