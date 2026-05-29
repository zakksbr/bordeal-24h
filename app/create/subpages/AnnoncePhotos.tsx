"use client";

import React, { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";

interface AnnoncePhotosProps {
  setDataValid: (isValid: boolean) => void;
  sendData?: (data: any) => void;
}

const AnnoncePhotos = ({ setDataValid, sendData }: AnnoncePhotosProps) => {
  const [photos, setPhotos] = useState<File[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDataValid(photos.length > 0);
    if (sendData) {
      sendData(photos);
    }
  }, [photos, setDataValid]);

  const handlePhotosChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const files = Array.from(e.target.files);

    setPhotos((prev) => [...prev, ...files]);
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="flex flex-col items-center space-y-6 w-full">
      <h1 className="font-bold text-3xl">Ajoutez des photos à votre annonce</h1>

      {/* Aperçus */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
        {photos.map((photo, index) => (
          <div
            key={index}
            className="relative h-40 rounded-xl overflow-hidden border"
          >
            <img
              src={URL.createObjectURL(photo)}
              alt=""
              className="w-full h-full object-cover"
            />

            <button
              type="button"
              onClick={() => removePhoto(index)}
              className="absolute top-2 right-2 bg-black/70 text-white rounded-full p-1"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>

      {/* Input caché */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handlePhotosChange}
        className="hidden"
      />

      {/* Bouton custom */}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition"
      >
        <ImagePlus size={20} />
        Ajouter des photos
      </button>
    </div>
  );
};

export default AnnoncePhotos;
