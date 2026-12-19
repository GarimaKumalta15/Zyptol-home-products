import { defineConfig } from "vitest/config";

export default defineConfig({
  base: "./",
  build: { target: "es2022", sourcemap: false, cssMinify: true },
  test: { environment: "jsdom", include: ["tests/**/*.test.ts"] },
});
