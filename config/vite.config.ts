import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import svgr from 'vite-plugin-svgr'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { findTextLimitViolations } from '../src/config/textLimits.ts'

// Which Excel workbook the app loads. `--mode live` (npm run dev:live /
// build:live, the site deployed at innovationslandkarte-bodensee.eu) uses the
// actual project data; every other mode uses the example set. Only the chosen
// file is bundled into the build.
const DATASETS = {
  example: 'InnoAtlasExampleDataSet.xlsx',
  live:    'InnoAtlasDataSet.xlsx',
} as const

// Checks the free-text columns of every sheet against TEXT_LIMITS
// (src/config/textLimits.ts). A build fails while a text is too long, so it
// can't reach the deployed site; the dev server only warns.
function textLimitsCheck(datasetPath: string, file: string): Plugin {
  let isBuild = false
  return {
    name: 'innoatlas:text-limits',
    configResolved(config) {
      isBuild = config.command === 'build'
    },
    async buildStart() {
      const XLSX = await import('xlsx')
      const workbook = XLSX.read(readFileSync(datasetPath))
      const problems = workbook.SheetNames.flatMap((sheet) =>
        XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets[sheet]).flatMap((row) =>
          findTextLimitViolations(row).map(({ column, length, limit }) =>
            `  ${sheet}, ID ${row['ID']}: ${column} has ${length} characters (limit ${limit}, ${length - limit} too many)`,
          ),
        ),
      )
      if (!problems.length) return
      const message = `Texts too long in src/data/${file}:\n${problems.join('\n')}`
      if (isBuild) this.error(message)
      else this.warn(message)
    },
  }
}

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
      textLimitsCheck(datasetPath, file),
      svgr(),
      tailwindcss(),
      react(),
      babel({ presets: [reactCompilerPreset()] }),
    ],
    build: {
      rolldownOptions: {
        output: {
          // Sort the emitted files by kind instead of keeping them all side by
          // side in dist/assets/: logos get their own folder, other images
          // join the ones copied from public/images/ in dist/images/. JS, CSS
          // and the dataset stay at the top level of dist/assets/.
          assetFileNames: ({ names, originalFileNames }) => {
            if (originalFileNames.some((f) => f.includes('/assets/logos/'))) {
              return 'assets/logos/[name]-[hash][extname]'
            }
            if (/\.(svg|png|jpe?g|webp|avif|gif)$/i.test(names[0] ?? '')) {
              return 'images/[name]-[hash][extname]'
            }
            return 'assets/[name]-[hash][extname]'
          },
        },
      },
    },
    server: {
      watch: {
        // WSL2: inotify doesn't fire on /mnt/c (Windows FS) → fall back to polling
        usePolling: true,
        interval: 300,
      },
    },
  }
})
