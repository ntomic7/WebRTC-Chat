import { defineConfig } from "@playwright/test";

export default defineConfig({
    testDir: "./e2e",
    testMatch: "**/*.e2e.ts",
    reporter: process.env.CI ? "github" : "list",
    use: {
        baseURL: "http://localhost:5173",
        trace: "retain-on-failure",
    },
    webServer: [
        {
            command: "npx tsx src/server.ts",
            cwd: "server",
            port: 8080,
            reuseExistingServer: !process.env.CI,
        },
        {
            command: "npm run dev",
            cwd: "client",
            url: "http://localhost:5173",
            reuseExistingServer: !process.env.CI,
        },
    ],
});