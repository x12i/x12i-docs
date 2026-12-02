import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    setupFiles: ["./src/test-setup.ts"],
    env: {
      MODE: "prod",
      mode: "prod",
    },
  },
});
