import { LogOut, SquarePlus } from "lucide-react";
import Link from "next/link";
import { seDeconnecter } from "@/app/actions/auth";

const linkClass = "text-sm font-medium text-gray-700 hover:text-[#2ca2d4]";

const NavbarRightSide = ({ prenom }: { prenom: string | null }) => {
  return (
    <div className="flex items-center space-x-4">
      <Link
        href="/create"
        className="flex items-center gap-1 text-sm font-semibold text-[#2ca2d4] hover:text-blue-700"
      >
        <SquarePlus />
        <span className="hidden sm:inline">Déposer une annonce</span>
      </Link>

      {prenom ? (
        <>
          <Link href="/mes-annonces" className={linkClass}>
            Mes annonces
          </Link>
          <Link href="/favoris" className={linkClass}>
            Favoris
          </Link>
          <Link href="/messages" className={linkClass}>
            Messages
          </Link>
          <Link
            href="/profile"
            title="Mon profil"
            className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#2ca2d4] bg-gray-100 font-semibold text-[#2ca2d4]"
          >
            {prenom.charAt(0).toUpperCase()}
          </Link>
          <form action={seDeconnecter}>
            <button type="submit" title="Se déconnecter" className="text-gray-500 hover:text-red-500">
              <LogOut className="h-5 w-5" />
            </button>
          </form>
        </>
      ) : (
        <Link
          href="/sign-in"
          className="rounded-lg border-2 border-[#2ca2d4] px-4 py-1.5 text-sm font-semibold text-[#2ca2d4] hover:bg-[#2ca2d4] hover:text-white transition-colors"
        >
          Se connecter
        </Link>
      )}
    </div>
  );
};

export default NavbarRightSide;
