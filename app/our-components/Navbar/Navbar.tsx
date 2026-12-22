import React from "react";
import NavbarLeftSide from "./NavbarLeftSide";
import NavbarRightSide from "./NavbarRightSide";
import { getCurrentUser } from "@/lib/session";

const Navbar = async () => {
  const user = await getCurrentUser();

  return (
    // On applique ici le style du header de la page profil
    <header className="flex items-center justify-between p-4 border-b-2 border-[#2ca2d4] bg-white shadow-sm mb-8">
      <NavbarLeftSide />
      {/* NavbarRightSide contient les liens, les messages et le compte */}
      <NavbarRightSide prenom={user?.prenom ?? null} />
    </header>
  );
};

export default Navbar;
