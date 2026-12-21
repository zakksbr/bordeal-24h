"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AuthState } from "@/app/actions/auth";

type Props = {
  mode: "connexion" | "inscription";
  action: (state: AuthState, formData: FormData) => Promise<AuthState>;
  next?: string;
};

const inputClass =
  "w-full rounded-lg border-2 border-[#2ca2d4] bg-gray-50 px-4 py-2 text-gray-800 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 transition-all";

export default function AuthForm({ mode, action, next }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const inscription = mode === "inscription";

  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <div className="rounded-2xl border-2 border-[#2ca2d4] bg-white p-8 shadow-sm">
        <h1 className="mb-6 text-3xl font-bold text-[#2ca2d4]">
          {inscription ? "Créer un compte" : "Connexion"}
        </h1>

        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="next" value={next ?? "/"} />

          {inscription && (
            <div className="flex gap-3">
              <input name="prenom" placeholder="Prénom" required className={inputClass} />
              <input name="nom" placeholder="Nom" required className={inputClass} />
            </div>
          )}
          <input
            name="email"
            type="email"
            placeholder="Adresse e-mail"
            autoComplete="email"
            required
            className={inputClass}
          />
          <input
            name="password"
            type="password"
            placeholder="Mot de passe"
            autoComplete={inscription ? "new-password" : "current-password"}
            minLength={inscription ? 8 : undefined}
            required
            className={inputClass}
          />

          {state?.error && <p className="text-sm text-red-500">{state.error}</p>}

          <button
            type="submit"
            disabled={pending}
            className="mt-2 rounded-xl border-2 border-[#2ca2d4] bg-[#2ca2d4] px-6 py-2 font-semibold text-white shadow-md transition-all hover:bg-blue-600 disabled:opacity-60"
          >
            {pending ? "Patientez..." : inscription ? "S'inscrire" : "Se connecter"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          {inscription ? "Déjà un compte ?" : "Pas encore de compte ?"}{" "}
          <Link
            href={`${inscription ? "/sign-in" : "/sign-up"}${next ? `?next=${encodeURIComponent(next)}` : ""}`}
            className="font-medium text-[#2ca2d4] hover:text-blue-700"
          >
            {inscription ? "Se connecter" : "Créer un compte"}
          </Link>
        </p>
      </div>
    </div>
  );
}
