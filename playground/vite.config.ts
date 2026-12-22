import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'node:path'

export default defineConfig({
  root: resolve(__dirname),
  plugins: [vue()],
  resolve: {
    alias: {
      'ciciflow/style.css': resolve(__dirname, '../src/styles.css'),
      ciciflow: resolve(__dirname, '../src/index.ts'),
    },
  },
  define: {
    __CICIFLOW_LIB__: false,
  },
  server: {
    port: 5173,
  },
})
