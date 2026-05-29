"use client";
import { SquarePlus } from "lucide-react";
import React from "react";
import Link from "next/link";
import UserAvatar from "./UserAvatarDropdown/UserAvatar";
import { useRouter } from "next/navigation";

const NavbarRightSide = () => {
  const router = useRouter();
  return (
    <div className="flex items-center space-x-4">
      <SquarePlus />
      <Link
        href="/mes-annonces"
        className="text-sm font-medium text-gray-700 hover:text-indigo-600"
      >
        Mes annonces
      </Link>
      <Link
        href="/profile"
        className="text-sm font-medium text-gray-700 hover:text-indigo-600"
      >
        Mon profil
      </Link>
      <Link
        href="/messages"
        className="text-sm font-medium text-gray-700 hover:text-indigo-600"
      >
        Messages
      </Link>
      <UserAvatar />
    </div>
  );
};

export default NavbarRightSide;
