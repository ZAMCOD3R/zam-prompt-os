import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
export default defineConfig([...nextVitals, ...nextTs,
  // Hydration restores browser-owned theme, preferences and history after SSR.
  { rules: { "react-hooks/set-state-in-effect": "off" } },
  globalIgnores([".next/**", "evidence/**", "next-env.d.ts"])]);
