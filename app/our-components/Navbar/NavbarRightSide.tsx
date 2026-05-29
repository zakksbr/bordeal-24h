"use client";

import { SquarePlus } from "lucide-react";
import Link from "next/link";
import { SignInButton, UserButton, useUser } from "@clerk/nextjs";

const NavbarRightSide = () => {
  const { isSignedIn } = useUser();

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

      {isSignedIn ? <UserButton /> : <SignInButton />}
    </div>
  );
};

export default NavbarRightSide;
