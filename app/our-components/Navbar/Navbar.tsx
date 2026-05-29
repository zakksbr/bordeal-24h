import React from "react";
import NavbarLeftSide from "./NavbarLeftSide";
import NavbarRightSide from "./NavbarRightSide";

const Navbar = () => {
  return (
    <div className="flex justify-between items-center p-4">
      <NavbarLeftSide />
      <NavbarRightSide />
    </div>
  );
};

export default Navbar;
