import SearchBar from "@/app/our-components/SearchField/SearchBar";
import React from "react";

interface AnnonceDescriptionProps {
  setDataValid?: (isValid: boolean) => void;
  sendData: (data: any) => void;
}

const AnnonceDescription = ({
  setDataValid,
  sendData,
}: AnnonceDescriptionProps) => {
  return (
    <div className="flex flex-col items-center space-y-6">
      <h1 className="font-bold text-3xl">
        Ajoutez une description a votre annonce
      </h1>
      <textarea
        placeholder="Décrivez votre produit en détail..."
        className="w-full h-40 p-4 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        onChange={(e) => {
          setDataValid && setDataValid(e.target.value.trim().length > 0);
          if (sendData) {
            sendData({ description: e.target.value.trim() });
          }
        }}
      />
    </div>
  );
};

export default AnnonceDescription;
