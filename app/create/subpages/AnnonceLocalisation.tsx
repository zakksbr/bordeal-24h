import CitySearchField from "@/app/our-components/SearchField/CitySearchBar";
import React from "react";

interface AnnonceLocalisationProps {
  setDataValid: (isValid: boolean) => void;
  sendData: (data: any) => void;
}

const AnnonceLocalisation = ({
  setDataValid,
  sendData,
}: AnnonceLocalisationProps) => {
  return (
    <div className="flex flex-col items-center space-y-6">
      <h1 className="font-bold text-3xl">Ou habitez-vous ?</h1>
      <CitySearchField
        onCitySelect={(city) => {
          setDataValid(true);
          sendData({ localisation: city });
        }}
      />
    </div>
  );
};

export default AnnonceLocalisation;
