import { defineConfig } from "vitest/config";

const FILES_READ_FROM_DISK = ["lint/**/*.test.ts", "src/styles/tokens.test.ts"];

export default defineConfig({
  resolve: { tsconfigPaths: true },
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    env: { VITE_API_BASE_URL: "" },
    projects: [
      { extends: true, test: { name: "node", environment: "node", include: FILES_READ_FROM_DISK } },
      {
        extends: true,
        test: { name: "browser", environment: "jsdom", include: ["src/**/*.test.{ts,tsx}"], exclude: ["node_modules/**", "dist/**", ...FILES_READ_FROM_DISK] },
      },
    ],
  },
});
