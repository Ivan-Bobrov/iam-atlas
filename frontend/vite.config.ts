/// <reference types="vitest/config" />
import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

import { thirdPartyLicenses } from "./third-party-licenses.ts"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), thirdPartyLicenses()],
  resolve: {
    alias: {
      "@test": path.resolve(import.meta.dirname, "./test-support"),
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  test: {
    clearMocks: true,
    coverage: {
      exclude: [
        "src/**/*.test.{ts,tsx}",
        "src/**/test-support/**",
        "test-support/**",
        "src/main.tsx",
        "src/components/ui/**",
      ],
      include: ["src/**/*.{ts,tsx}"],
      provider: "v8",
      reporter: ["text", "html"],
      reportsDirectory: "./coverage",
    },
    environment: "jsdom",
    globals: false,
    include: ["src/**/*.test.{ts,tsx}"],
    restoreMocks: true,
    setupFiles: "./test-support/vitest/setup.ts",
  },
})
