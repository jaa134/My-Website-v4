import { createConfigForNuxt } from "@nuxt/eslint-config/flat";
import prettier from "eslint-config-prettier/flat";

export default createConfigForNuxt(
  {},
  { ignores: ["playwright-report/**", "test-results/**"] },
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
