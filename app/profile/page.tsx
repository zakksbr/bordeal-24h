import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import ProfilForm from "./ProfilForm";

export default async function Page() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in?next=/profile");

  return (
    <ProfilForm
      key={user.email}
      initial={{ nom: user.nom, prenom: user.prenom, email: user.email, telephone: user.telephone }}
    />
  );
}
