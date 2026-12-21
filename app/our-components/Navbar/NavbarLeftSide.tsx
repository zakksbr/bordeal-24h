import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import React from "react";

const NavbarLeftSide = () => {
  return (
    <div className="flex items-center space-x-8 flex-1">
      
      {/* Zone Logos cliquable (Retour Accueil) */}
      <Link href="/" className="flex items-center space-x-3 shrink-0 transition-transform hover:scale-105">
        
        {/* 1. Le logo circulaire corrigé */}
        <div className="relative flex items-center">
            <Image 
              src="/bordealLogo.png" 
              alt="Logo Bordeal Icône" 
              width={50} 
              height={50} 
              priority 
              className="rounded-full"
            />
        </div>

        {/* 2. Le nouveau logo texte (bordeal-2.png) */}
        <div className="relative flex items-center">
            <Image 
              src="/bordeal-2.png" 
              alt="Bordeal Texte" 
              width={120} 
              height={40} 
              priority 
              className="object-contain"
            />
        </div>
      </Link>

      {/* Barre de recherche re-stylisée avec vos couleurs */}
      <form action="/" className="hidden md:block flex-1 max-w-xl relative">
        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#2ca2d4]" />
        
        <input
          type="search"
          name="q"
          placeholder="Rechercher une annonce..."
          className="h-10 w-full border-2 border-[#2ca2d4] rounded-lg bg-gray-50 py-2 pl-10 pr-4 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:bg-white transition-all"
        />
      </form>

    </div>
  );
};

export default NavbarLeftSide;