import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import svgr from 'vite-plugin-svgr'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'

// Deployed origin for absolute link-preview URLs in index.html (og:image).
// Set it in the hosting environment (e.g. Render); default to '' so local
// builds emit a relative URL instead of the literal %VITE_SITE_URL% placeholder.
process.env.VITE_SITE_URL ??= ''

// Which Excel workbook the app loads. `--mode real` (npm run dev:real /
// build:real) uses the actual project data; every other mode uses the example
// set. Only the chosen file is bundled into the build.
const DATASETS = {
  example: 'InnoAtlasExampleDataSet.xlsx',
  real:    'InnoAtlasDataSet.xlsx',
} as const

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const file = mode === 'real' ? DATASETS.real : DATASETS.example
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
