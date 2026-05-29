"use client";
import Image from "next/image";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/base/input/input";
import React from "react";
import { Mail01 } from "@untitledui/icons/Mail01";

const NavbarLeftSide = () => {
  return (
    <div className="flex items-center space-x-4">
      {/* Logos */}
      <Image src="/bordealLogo.png" alt="Logo" width={40} height={40} />
      <Image src="/logo.png" alt="Logo" width={40} height={40} />

      {/* Search Bar */}
      <Input
        isRequired
        icon={Mail01}
        label="Email"
        hint="This is a hint text to help user."
        placeholder="olivia@untitledui.com"
        tooltip="This is a tooltip"
      />
    </div>
  );
};

export default NavbarLeftSide;
