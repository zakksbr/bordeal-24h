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
  const subPages = [
    <AnnonceTitle setDataValid={setIsDataValid} />,
    <AnnonceDescription setDataValid={setIsDataValid} />,
    <AnnonceCategory setDataValid={setIsDataValid} />,
    <AnnonceLocalisation setDataValid={setIsDataValid} />,
    <AnnoncePrice setDataValid={setIsDataValid} />,
    <AnnoncePhotos setDataValid={setIsDataValid} />,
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
        }}
      >
        {currentStep === subPages.length - 1 ? "Publier" : "Suivant"}
      </Button>
    </div>
  );
};

export default Page;
