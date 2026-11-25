import { fileURLToPath, URL } from 'node:url'
import { readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => {
  const name = command === 'serve' && !isPreview ? 'env.dev' : 'env.prod'
  const config = parseEnv(readFileSync(new URL(name, import.meta.url), 'utf8'))
  if (!config.BASE_URL) throw new Error(`${name} 必须配置 BASE_URL`)
  return {
    define: { 'import.meta.env.VITE_BASE_URL': JSON.stringify(config.BASE_URL) },
    plugins: [vue(), vueDevTools()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
})
