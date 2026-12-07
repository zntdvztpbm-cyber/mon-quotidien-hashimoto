import type { NextConfig } from "next";

const config: NextConfig = {
  // Les pages déjà visitées ou préparées restent prêtes 30 s : revenir sur un onglet est immédiat.
  experimental: { staleTimes: { dynamic: 30, static: 180 } },
};

export default config;
