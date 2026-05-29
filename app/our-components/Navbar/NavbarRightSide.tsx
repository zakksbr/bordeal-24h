import { SquarePlus } from "lucide-react";
import React from "react";
import Link from "next/link";
import UserAvatar from "./UserAvatarDropdown/UserAvatar";
import { useRouter } from "next/navigation";

const NavbarRightSide = () => {
  const router = useRouter();
  return (
    <div className="flex items-center space-x-4">
      <SquarePlus
        className="h-6 w-6 text-gray-500 hover:text-indigo-600 cursor-pointer"
        onClick={() => router.push("/create")}
      />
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
