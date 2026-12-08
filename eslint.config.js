/* eslint.config.js — configuration « plate » d'ESLint : JavaScript recommandé, typescript-eslint et règles des hooks React. */
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";

export default tseslint.config(
  {
    ignores: ["dist/", "dist-pages/", "node_modules/", "ancien/", "audio/", "photos/", "reports/", "research_notes/", "donnees/",
      "test-results/", "playwright-report/", "public/"],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_", caughtErrors: "none" }],
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "separate-type-imports" }],
      /* les expressions courtes « a && f() » sont courantes ici */
      "@typescript-eslint/no-unused-expressions": ["error", { allowShortCircuit: true, allowTernary: true }],
      "no-control-regex": "off",
      /* « let ok = false; try { ok = … } catch { ok = false } » : écrit exprès, pour la lisibilité */
      "no-useless-assignment": "off",
    },
  },
  {
    files: ["src/client/**/*.{ts,tsx}"],
    ...reactHooks.configs.flat.recommended,
  },
  {
    files: ["**/*.{js,mjs}"],
    languageOptions: { globals: { ...globals.node } },
  },
);
