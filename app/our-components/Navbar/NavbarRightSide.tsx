import { SquarePlus } from "lucide-react";
import React from "react";
import Link from "next/link";
import UserAvatar from "./UserAvatarDropdown/UserAvatar";

const NavbarRightSide = () => {
  return (
    <div className="flex items-center space-x-4">
      <SquarePlus />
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