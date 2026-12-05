import { defineConfig } from "@playwright/test";

export default defineConfig({
    testDir: "./e2e",
    testMatch: "**/*.e2e.ts",
    reporter: process.env.CI ? "github" : "list",
    use: {
        baseURL: "http://localhost:5173",
        trace: "retain-on-failure",
        permissions: ["camera", "microphone"],
        launchOptions: {
            args: [
                "--use-fake-device-for-media-stream",
                "--use-fake-ui-for-media-stream",
            ],
        },
    },
    webServer: [
        {
            command: "npx tsx src/server.ts",
            cwd: "server",
            port: 8081,
            env: {PORT: "8081", POSTHOG_KEY: ""},
            reuseExistingServer: !process.env.CI,
        },
        {
            command: "npm run dev",
            cwd: "client",
            url: "http://localhost:5173",
            env: {
                VITE_WS_URL: "ws://localhost:8081",
                VITE_POSTHOG_KEY: "",
            },
            reuseExistingServer: !process.env.CI,
        },
    ],
});