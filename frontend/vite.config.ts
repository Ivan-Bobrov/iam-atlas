/// <reference types="vitest/config" />
import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import {defineConfig} from "vite"

// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), tailwindcss()],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
    test: {
        clearMocks: true,
        coverage: {
            exclude: ["src/**/*.test.{ts,tsx}", "src/test/**"],
            include: ["src/app/**/*.{ts,tsx}", "src/features/home/**/*.{ts,tsx}"],
            provider: "v8",
            reporter: ["text", "html"],
            reportsDirectory: "./coverage",
        },
        environment: "jsdom",
        globals: false,
        restoreMocks: true,
        setupFiles: "./src/test/setup.ts",
    },
})
