import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "apps/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "src/lib/mindar/*.js",
    // Worktree session Claude Code (salinan repo lain)
    ".claude/**",
  ]),
]);

export default eslintConfig;
