import { SquarePlus } from "lucide-react";
import React from "react";
import UserAvatar from "./UserAvatarDropdown/UserAvatar";
const NavbarRightSide = () => {
  return (
    <div className="flex items-center space-x-4">
      <SquarePlus />
      <UserAvatar />
    </div>
  );
};

export default NavbarRightSide;
