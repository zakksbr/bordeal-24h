import React from "react";

interface AnnoncePriceProps {
  setDataValid: (isValid: boolean) => void;
  sendData: (data: any) => void;
}

const AnnoncePrice = ({ setDataValid, sendData }: AnnoncePriceProps) => {
  return (
    <div className="flex flex-col items-center space-y-6">
      <h1 className="font-bold text-3xl">
        Quel est le prix de votre annonce ?
      </h1>
      <input
        type="number"
        placeholder="ex. 500"
        className="border border-slate-300 rounded-2xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-slate-500"
        onChange={(e) => {
          if (e.target.value.length > 0) {
            setDataValid(true);
            sendData({ price: parseFloat(e.target.value) });
          }
        }}
      />
    </div>
  );
};

export default AnnoncePrice;
