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
import { publierAnnonce } from "@/app/actions/annonces";

const Page = () => {
  const [currentStep, setCurrentStep] = React.useState(0);
  const [isDataValid, setIsDataValid] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [isPublishing, startPublishing] = React.useTransition();
  const [annonceData, setAnnonceData] = React.useState({
    title: "",
    description: "",
    price: 0,
    category: "",
    localisation: "",
    photos: [] as File[],
  });

  const subPages = [
    <AnnonceTitle
      key="titre"
      setDataValid={setIsDataValid}
      sendData={(data) => {
        setAnnonceData((prev) => ({ ...prev, title: data.title }));
      }}
    />,
    <AnnonceDescription
      key="description"
      setDataValid={setIsDataValid}
      sendData={(data) => {
        setAnnonceData((prev) => ({ ...prev, description: data.description }));
      }}
    />,
    <AnnonceCategory
      key="categorie"
      setDataValid={setIsDataValid}
      sendData={(data) => {
        setAnnonceData((prev) => ({ ...prev, category: data.category }));
      }}
    />,
    <AnnonceLocalisation
      key="localisation"
      setDataValid={setIsDataValid}
      sendData={(data) => {
        setAnnonceData((prev) => ({
          ...prev,
          localisation: data.localisation,
        }));
      }}
    />,
    <AnnoncePrice
      key="prix"
      setDataValid={setIsDataValid}
      sendData={(data) => {
        setAnnonceData((prev) => ({ ...prev, price: data.price }));
      }}
    />,
    <AnnoncePhotos
      key="photos"
      setDataValid={setIsDataValid}
      sendData={(data) => {
        setAnnonceData((prev) => ({ ...prev, photos: data as File[] }));
      }}
    />,
  ];
  const currentSubPage = subPages[currentStep];
  const isLastStep = currentStep === subPages.length - 1;

  const publier = () => {
    const formData = new FormData();
    formData.set("titre", annonceData.title);
    formData.set("description", annonceData.description);
    formData.set("categorie", annonceData.category);
    formData.set("location", annonceData.localisation);
    formData.set("prix", String(annonceData.price));
    annonceData.photos.forEach((photo) => formData.append("photos", photo));

    setError(null);
    startPublishing(async () => {
      const result = await publierAnnonce(formData);
      if (result?.error) setError(result.error);
    });
  };
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center gap-10">
      <ProgressTracker currentStep={currentStep} totalSteps={subPages.length} />

      <div className="w-full h-72 flex items-center justify-center p-4">
        {currentSubPage}
      </div>

      {error && <p className="text-red-500">{error}</p>}

      <Button
        disabled={!isDataValid || isPublishing}
        className="font-bold text-lg p-4 scale-125"
        onClick={() => {
          if (isLastStep) {
            publier();
            return;
          }
          setCurrentStep((prev) => Math.min(prev + 1, subPages.length - 1));
          setIsDataValid(false);
        }}
      >
        {isLastStep ? (isPublishing ? "Publication..." : "Publier") : "Suivant"}
      </Button>
    </div>
  );
};

export default Page;
