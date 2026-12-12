import { defineConfig } from "vitest/config";

// The unit tests run in a DOM (happy-dom) because the widgets are Lit elements.
// `vite.config.ts` stays the build configuration.
export default defineConfig({
    test: {
        environment: "happy-dom",
        include: ["test/**/*.test.ts"],
    },
});
