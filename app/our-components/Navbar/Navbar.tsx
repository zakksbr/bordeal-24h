import React from "react";
import NavbarLeftSide from "./NavbarLeftSide";
import NavbarRightSide from "./NavbarRightSide";

const Navbar = () => {
  return (
    // On applique ici le style du header de la page profil
    <header className="flex items-center justify-between p-4 border-b-2 border-[#2ca2d4] bg-white shadow-sm mb-8">
      <NavbarLeftSide />
      {/* NavbarRightSide contiendra nos Messages et l'Avatar */}
      <NavbarRightSide />
    </header>
  );
};

export default Navbar;