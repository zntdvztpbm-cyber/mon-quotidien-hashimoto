"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

export default function Retour() {
  const [invalide, setInvalide] = useState(false);

  useEffect(() => {
    const parametres = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const accessToken = parametres.get("access_token");
    const refreshToken = parametres.get("refresh_token");

    if (!accessToken || !refreshToken) {
      setInvalide(true);
      return;
    }

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken }).then(({ error }) => {
      if (error) {
        setInvalide(true);
      } else {
        window.location.replace("/espace");
      }
    });
  }, []);

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-12">
      <h1 className="font-titre text-3xl font-bold leading-tight">
        {invalide ? "Ce lien n’est plus valide" : "Connexion en cours…"}
      </h1>
      {invalide && (
        <p className="mt-4 text-lg leading-relaxed">
          Le lien a expiré ou a déjà été utilisé.{" "}
          <a href="/connexion" className="text-sauge underline">
            Reçois-en un nouveau
          </a>
          .
        </p>
      )}
    </main>
  );
}
