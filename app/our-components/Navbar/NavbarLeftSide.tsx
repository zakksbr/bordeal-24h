"use client";
import Image from "next/image";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/base/input/input";
import React from "react";
import { Mail01 } from "@untitledui/icons/Mail01";
import SearchBar from "../SearchField/SearchBar";

const NavbarLeftSide = () => {
  return (
    <div className="flex items-center space-x-4">
      {/* Logos */}
      <Image src="/logoRound.png" alt="Logo" width={40} height={40} />
      <Image src="/bordeal-text.png" alt="Logo" width={40} height={40} />

      {/* Search Bar */}
      <SearchBar />
    </div>
  );
};

export default NavbarLeftSide;
