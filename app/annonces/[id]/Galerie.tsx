"use client";

import { useState } from "react";

const FALLBACK_IMAGE = "/images/placeholder-ad.svg";

export default function Galerie({ images, titre }: { images: string[]; titre: string }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const liste = images.length > 0 ? images : [FALLBACK_IMAGE];

  const onError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    if (!e.currentTarget.src.endsWith(FALLBACK_IMAGE)) {
      e.currentTarget.src = FALLBACK_IMAGE;
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Image principale */}
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-gray-100">
        <img
          src={liste[currentImageIndex]}
          alt={titre}
          className="h-full w-full object-cover"
          onError={onError}
        />
      </div>

      {/* Galerie d'images miniatures */}
      {liste.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {liste.map((image, index) => (
            <button
              key={index}
              onClick={() => setCurrentImageIndex(index)}
              className={`h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg transition-all ${
                currentImageIndex === index ? "ring-2 ring-indigo-500" : "opacity-60 hover:opacity-100"
              }`}
            >
              <img
                src={image}
                alt={`${titre} ${index + 1}`}
                className="h-full w-full object-cover"
                onError={onError}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
