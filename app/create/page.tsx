"use client";
import React from "react";
import ProgressTracker from "../our-components/AnnonceCreation/ProgressTracker";
import { Button } from "@/components/ui/button";
import AnnonceTitle from "./subpages/AnnonceTitle";
import AnnonceDescription from "./subpages/AnnonceDescription";
import AnnoncePhotos from "./subpages/AnnoncePhotos";
import AnnoncePrice from "./subpages/AnnoncePrice";
import AnnonceLocalisation from "./subpages/AnnonceLocalisation";
import AnnonceCategory from "./subpages/AnnonceCategory";

const Page = () => {
  const [currentStep, setCurrentStep] = React.useState(0);
  const [isDataValid, setIsDataValid] = React.useState(false);
  // data: Omit<Annonce, "id" | "created_at" | "is_hidden">
  const [annonceData, setAnnonceData] = React.useState({
    title: "",
    description: "",
    price: 0,
    category: "",
    localisation: "",
    photos: [] as string[],
  });

  const subPages = [
    <AnnonceTitle
      setDataValid={setIsDataValid}
      sendData={(data) => {
        setAnnonceData((prev) => ({ ...prev, title: data.title }));
      }}
    />,
    <AnnonceDescription
      setDataValid={setIsDataValid}
      sendData={(data) => {
        setAnnonceData((prev) => ({ ...prev, description: data.description }));
      }}
    />,
    <AnnonceCategory
      setDataValid={setIsDataValid}
      sendData={(data) => {
        setAnnonceData((prev) => ({ ...prev, category: data.category }));
      }}
    />,
    <AnnonceLocalisation
      setDataValid={setIsDataValid}
      sendData={(data) => {
        setAnnonceData((prev) => ({
          ...prev,
          localisation: data.localisation,
        }));
      }}
    />,
    <AnnoncePrice
      setDataValid={setIsDataValid}
      sendData={(data) => {
        setAnnonceData((prev) => ({ ...prev, price: data.price }));
      }}
    />,
    <AnnoncePhotos
      setDataValid={setIsDataValid}
      sendData={(data) => {
        setAnnonceData((prev) => ({ ...prev, photos: data }));
      }}
    />,
  ];
  const currentSubPage = subPages[currentStep];
  return (
    <div className="h-screen border flex flex-col items-center justify-center gap-10">
      <ProgressTracker currentStep={currentStep} totalSteps={subPages.length} />

      <div className="w-full h-72 flex items-center justify-center p-4">
        {currentSubPage}
      </div>

      <Button
        disabled={!isDataValid}
        className="font-bold text-lg p-4 scale-125"
        onClick={() => {
          setCurrentStep((prev) => Math.min(prev + 1, subPages.length - 1));
          setIsDataValid(false);
          console.log(annonceData);
        }}
      >
        {currentStep === subPages.length - 1 ? "Publier" : "Suivant"}
      </Button>
    </div>
  );
};

export default Page;
