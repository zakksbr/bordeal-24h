"use client";
import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import React from "react";
<<<<<<< HEAD
=======
import { Mail01 } from "@untitledui/icons/Mail01";
import SearchBar from "../SearchField/SearchBar";
>>>>>>> brancheRaf

const NavbarLeftSide = () => {
  return (
    <div className="flex items-center space-x-4">
<<<<<<< HEAD
      {/* Logos + lien Accueil */}
      <Link href="/" className="flex items-center space-x-2 shrink-0">
        <div className="relative h-10 w-10 overflow-hidden rounded-lg bg-gray-100">
          <Image
            src="/logoTrBordeal.png"
            alt="Bordeal Logo"
            fill
            className="object-contain p-1"
            priority
          />
        </div>
      </Link>

      {/* Barre de recherche */}
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Rechercher une annonce..."
          className="w-full rounded-lg border border-gray-300 bg-gray-50 py-2 pl-10 pr-4 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 outline-none"
        />
      </div>
=======
      {/* Logos */}
      <Image src="/logoRound.png" alt="Logo" width={40} height={40} />
      <Image src="/bordeal-text.png" alt="Logo" width={40} height={40} />

      {/* Search Bar */}
      <SearchBar />
>>>>>>> brancheRaf
    </div>
  );
};

export default NavbarLeftSide;