"use client";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import React, { useState } from "react";

interface AnnonceCategoryProps {
  setDataValid?: (isValid: boolean) => void;
  sendData: (data: any) => void;
}

const AnnonceCategory = ({ setDataValid, sendData }: AnnonceCategoryProps) => {
  const categories = [
    "Immobilier",
    "Véhicules",
    "Emploi",
    "Mode",
    "Maison & Jardin",
    "Électronique",
    "Multimédia",
    "Loisirs",
    "Animaux",
    "Services",
    "Vacances",
    "Matériel Pro",
    "Jeux & Jouets",
    "Sport",
    "Livres",
    "Musique",
    "Collection",
    "Bricolage",
    "Santé & Beauté",
    "Alimentation",
  ] as const;

  const [selectedCategory, setSelectedCategory] = useState("");

  const handleChange = (value: string | null) => {
    if (!value) {
      setSelectedCategory("");
      setDataValid?.(false);
      return;
    }

    setSelectedCategory(value);
    setDataValid?.(true);
    sendData({ category: value });
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      <h1 className="font-bold text-3xl">
        Sélectionnez la catégorie de votre produit
      </h1>

      <Combobox items={categories} onValueChange={handleChange}>
        <ComboboxInput placeholder="Sélectionnez la catégorie de votre produit" />

        <ComboboxContent>
          <ComboboxEmpty>No items found.</ComboboxEmpty>

          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>

      {selectedCategory && (
        <p className="text-sm text-muted-foreground">
          Catégorie sélectionnée : {selectedCategory}
        </p>
      )}
    </div>
  );
};

export default AnnonceCategory;
