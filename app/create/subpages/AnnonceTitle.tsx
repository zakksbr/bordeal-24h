import SearchBar from "@/app/our-components/SearchField/SearchBar";
import React from "react";

interface AnnonceTitleProps {
  setDataValid: (isValid: boolean) => void;
  sendData: (data: any) => void;
}

const AnnonceTitle = ({ setDataValid, sendData }: AnnonceTitleProps) => {
  return (
    <div className="flex flex-col items-center space-y-6">
      <h1 className="font-bold text-3xl">
        Comment voulez-vous nommer votre annonce?
      </h1>
      <SearchBar
        placeholder="ex. iPhone 13 Pro..."
        onChange={(value) => {
          setDataValid(value.trim().length > 0);
          if (sendData) {
            sendData({ title: value.trim() });
          }
        }}
      />
    </div>
  );
};

export default AnnonceTitle;
