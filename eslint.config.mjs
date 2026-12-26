import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores([".sprint4-local/**", ".s8-demo/**", ".s8-local/**", ".next/**", ".next-demo/**", "out/**", "build/**", "next-env.d.ts", "supabase/.temp/**"]),
  js.configs.recommended,
  ...tseslint.configs.recommended,
  reactHooks.configs.flat.recommended
]);
