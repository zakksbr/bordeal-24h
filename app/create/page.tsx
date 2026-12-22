import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import CreateForm from "./CreateForm";

export default async function Page() {
  if (!(await getCurrentUser())) redirect("/sign-in?next=/create");
  return <CreateForm />;
}
