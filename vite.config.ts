import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'
import { resolve } from 'node:path'

export default defineConfig({
  plugins: [
    vue(),
    dts({
      include: ['src'],
      tsconfigPath: './tsconfig.json',
    }),
  ],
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
