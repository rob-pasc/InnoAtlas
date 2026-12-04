import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import svgr from 'vite-plugin-svgr'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'

// Which Excel workbook the app loads. `--mode live` (npm run dev:live /
// build:live, the site deployed at innovationslandkarte-bodensee.eu) uses the
// actual project data; every other mode uses the example set. Only the chosen
// file is bundled into the build.
const DATASETS = {
  example: 'InnoAtlasExampleDataSet.xlsx',
  live:    'InnoAtlasDataSet.xlsx',
} as const

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Deployed origin for absolute link-preview URLs in index.html (og:image).
  // From the hosting environment (Render, prototype) or .env.live (live build).
  // Default to '' so builds without it emit a relative URL instead of the
  // literal %VITE_SITE_URL% placeholder. Read through loadEnv: assigning
  // process.env first would shadow the value in the .env files.
  process.env.VITE_SITE_URL = loadEnv(mode, process.cwd(), 'VITE_').VITE_SITE_URL ?? ''

  const file = mode === 'live' ? DATASETS.live : DATASETS.example
  const datasetPath = fileURLToPath(new URL(`../src/data/${file}`, import.meta.url))
  if (!existsSync(datasetPath)) {
    throw new Error(`[vite] Dataset not found: src/data/${file}`)
  }

  return {
    resolve: {
      // `@dataset?url` in parseProjects.ts → the chosen workbook
      alias: [{ find: /^@dataset(?=\?|$)/, replacement: datasetPath }],
    },
    plugins: [
      svgr(),
      tailwindcss(),
      react(),
      babel({ presets: [reactCompilerPreset()] }),
    ],
    server: {
      watch: {
        // WSL2: inotify doesn't fire on /mnt/c (Windows FS) → fall back to polling
        usePolling: true,
        interval: 300,
      },
    },
  }
})
