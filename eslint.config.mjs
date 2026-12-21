import { createConfigForNuxt } from "@nuxt/eslint-config/flat";
import stylistic from "@stylistic/eslint-plugin";
import prettier from "eslint-config-prettier/flat";

// ESLint wraps exported functions in an export declaration.
const functions = ["function", { selector: "[declaration.type=FunctionDeclaration]" }];

export default createConfigForNuxt(
  {},
  { ignores: ["playwright-report/**", "test-results/**"] },
  {
    plugins: { "@stylistic": stylistic },
    rules: {
      "@stylistic/padding-line-between-statements": [
        "error",
        { blankLine: "always", prev: "import", next: "*" },
        { blankLine: "any", prev: "import", next: "import" },
        { blankLine: "always", prev: "*", next: functions },
        { blankLine: "always", prev: functions, next: "*" },
      ],
    },
  },
  {
    files: ["app/**/*.vue"],
    rules: { "vue/padding-line-between-blocks": "error" },
  },
  {
    files: ["app/components/**/*.vue"],
    rules: {
      "vue/multi-word-component-names": [
        "error",
        { ignores: ["Campfire", "Experience", "Journal", "Lookout", "Passport", "Wilderness", "Workbench"] },
      ],
    },
  },
  prettier,
);
