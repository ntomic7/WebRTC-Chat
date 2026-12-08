import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'
import posthog from '@posthog/rollup-plugin'

const uploadSourceMaps = Boolean(process.env.POSTHOG_API_KEY &&
                                            process.env.POSTHOG_PROJECT_ID);

export default defineConfig({
  plugins: [svelte(), uploadSourceMaps && posthog({
    personalApiKey: process.env.POSTHOG_API_KEY!,
    projectId: process.env.POSTHOG_PROJECT_ID!,
    host: process.env.POSTHOG_HOST! ?? process.env.VITE_POSTHOG_HOST!,
    sourcemaps: {
      releaseName: 'webrtc-chat',
    },
  })],
})
