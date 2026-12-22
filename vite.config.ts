import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

function pdfWorkerAsset() {
  return {
    name: 'ciciflow-pdf-worker',
    generateBundle(this: { emitFile: (file: { type: 'asset'; fileName: string; source: Buffer }) => void }) {
      const workerPath = resolve(__dirname, 'node_modules/pdfjs-dist/build/pdf.worker.min.mjs')
      if (!existsSync(workerPath)) {
        return
      }
      this.emitFile({
        type: 'asset',
        fileName: 'pdf.worker.min.mjs',
        source: readFileSync(workerPath),
      })
    },
  }
}

export default defineConfig({
  plugins: [
    vue(),
    dts({
      include: ['src'],
      tsconfigPath: './tsconfig.json',
    }),
    pdfWorkerAsset(),
  ],
  define: {
    __CICIFLOW_LIB__: true,
  },
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'Ciciflow',
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'ciciflow.js' : 'ciciflow.cjs'),
    },
    rollupOptions: {
      external: [
        'vue',
        '@xyflow/vue',
        'tdesign-vue-next',
        'tdesign-icons-vue-next',
        'pdfjs-dist',
        'mammoth',
        'exceljs',
        /^tdesign-vue-next\//,
        /^tdesign-icons-vue-next\//,
        /^pdfjs-dist\//,
      ],
      output: {
        globals: {
          vue: 'Vue',
          '@xyflow/vue': 'VueFlow',
          'tdesign-vue-next': 'TDesign',
          'tdesign-icons-vue-next': 'TDesignIconVueNext',
        },
      },
    },
  },
})
