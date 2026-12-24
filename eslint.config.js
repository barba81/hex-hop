import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import react from "eslint-plugin-react";
import unusedImports from "eslint-plugin-unused-imports";
import unicorn from "eslint-plugin-unicorn";
import importX from "eslint-plugin-import-x";
import { createTypeScriptImportResolver } from "eslint-import-resolver-typescript";
import prettier from "eslint-config-prettier";

export default [
  // Ignore generated/build files
  {
    ignores: ["dist/**", "src-tauri/**", "_scratch/**", ".agents/**", ".claude/**"],
  },

  // ESLint recommended JavaScript rules
  js.configs.recommended,

  // TypeScript ESLint recommended rules
  ...tseslint.configs.recommended,

  // React recommended rules
  react.configs.flat.recommended,

  // React JSX runtime
  react.configs.flat["jsx-runtime"],

  // Explicit version: 'detect' crashes eslint-plugin-react on ESLint 10. Keep in step with package.json.
  { settings: { react: { version: "19.2" } } },

  // Your application configuration
  {
    files: ["**/*.{ts,tsx}"],

    languageOptions: {
      ecmaVersion: "latest",
      globals: globals.browser,
    },

    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
      "unused-imports": unusedImports,
      unicorn,
    },

    rules: {
      ...reactHooks.configs.recommended.rules,

      "react-refresh/only-export-components": [
        "warn",
        {
          allowConstantExport: true,
        },
      ],

      // Optimization & clean code
      "react/jsx-no-useless-fragment": "warn",
      "react/no-unstable-nested-components": "error",
      "react/jsx-no-leaked-render": "warn",

      // Unused imports & variables
      "@typescript-eslint/no-unused-vars": "off",

      "unused-imports/no-unused-imports": "error",

      "unused-imports/no-unused-vars": [
        "warn",
        {
          vars: "all",
          varsIgnorePattern: "^_",
          args: "after-used",
          argsIgnorePattern: "^_",
          ignoreRestSiblings: true,
        },
      ],

      "@typescript-eslint/consistent-type-imports": "warn",

      // File naming
      "unicorn/filename-case": [
        "error",
        {
          case: "kebabCase",
        },
      ],

      // Console
      "no-console": [
        "warn",
        {
          allow: ["warn", "error", "info"],
        },
      ],

      "react-hooks/exhaustive-deps": "error",

      // Absolute imports
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["../**"],
              message: "Use absolute imports (e.g., @/components/...) instead of relative parent paths.",
            },
          ],
        },
      ],
    },
  },

  // Import boundaries: shared → features → app (spec 0001, child 0001)
  {
    files: ["src/**/*.{ts,tsx}"],

    plugins: {
      "import-x": importX,
    },

    settings: {
      "import-x/resolver-next": [createTypeScriptImportResolver({ project: "./tsconfig.json" })],
    },

    rules: {
      "import-x/no-restricted-paths": [
        "error",
        {
          zones: [
            // features never import each other
            {
              target: "./src/features/_deprecated/block-list",
              from: "./src/features",
              except: ["./_deprecated/block-list"],
            },
            {
              target: "./src/features/_deprecated/gradient-generator",
              from: "./src/features",
              except: ["./_deprecated/gradient-generator"],
            },
            {
              target: "./src/features/_deprecated/settings",
              from: "./src/features",
              except: ["./_deprecated/settings"],
            },
            // features never import the app layer
            { target: "./src/features", from: "./src/app" },
            // shared code never imports features or app
            {
              target: [
                "./src/api",
                "./src/components",
                "./src/config",
                "./src/hooks",
                "./src/lib",
                "./src/stores",
                "./src/types",
              ],
              from: ["./src/features", "./src/app"],
            },
          ],
        },
      ],
    },
  },

  // Type-aware promise rules: this app is mostly async Tauri calls, so a promise nobody awaits
  // or handles would hide its error. Mark fire-and-forget calls with `void`.
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
    },
  },

  // shadcn/ui files (generated): they export cva variants next to the component on purpose
  {
    files: ["src/components/ui/**"],
    rules: { "react-refresh/only-export-components": "off" },
  },

  // Deprecated code: warn wherever new code still leans on it (see src/features/_deprecated/README.md)
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/features/_deprecated/**", "src/components/_deprecated/**"],
    rules: {
      // The typescript-eslint copy of the rule, so it doesn't replace the "no ../ imports" rule above.
      "@typescript-eslint/no-restricted-imports": [
        "warn",
        {
          patterns: [
            {
              group: ["@/features/_deprecated/**"],
              message: "Deprecated feature: move what you need into a new feature instead of importing it.",
            },
            {
              group: ["@/components/_deprecated/**"],
              message: "Deprecated component (old design): only the deprecated features should use it.",
            },
          ],
        },
      ],
    },
  },

  // Node-context files
  {
    files: ["vite.config.ts", "*.config.ts"],

    languageOptions: {
      globals: globals.node,
    },
  },
  // Last: turns off rules that would fight Prettier's formatting
  prettier,
];
