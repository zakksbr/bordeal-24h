import { redirect } from "next/navigation";
import AuthForm from "@/app/our-components/Auth/AuthForm";
import { sInscrire } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/session";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  if (await getCurrentUser())
    redirect(next?.startsWith("/") && !next.startsWith("//") ? next : "/");
  return <AuthForm mode="inscription" action={sInscrire} next={next} />;
}
