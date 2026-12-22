<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { loadPdfJs } from '../../preview/loaders'
import { readFileBuffer } from '../../preview/fileValue'

const props = defineProps<{ url: string }>()
const canvas = ref<HTMLCanvasElement | null>(null)
const pages = ref(0)
const error = ref('')

onMounted(async () => {
  try {
    const pdfjs = await loadPdfJs()
    const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default
    const data = await readFileBuffer(props.url)
    const doc = await pdfjs.getDocument({ data }).promise
    pages.value = doc.numPages
    const page = await doc.getPage(1)
    const viewport = page.getViewport({ scale: 1 })
    const target = canvas.value
    if (!target) {
      return
    }
    const context = target.getContext('2d')
    if (!context) {
      throw new Error('无法创建画布')
    }
    target.width = viewport.width
    target.height = viewport.height
    await page.render({ canvasContext: context, viewport, canvas: target }).promise
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err)
  }
})
</script>

<template>
  <p v-if="error" class="cici-preview__empty">{{ error }}</p>
  <div v-else class="cici-doc-preview nodrag nowheel">
    <canvas ref="canvas" />
    <p v-if="pages > 1" class="cici-file-fallback__meta">共 {{ pages }} 页，当前显示第 1 页</p>
  </div>
</template>
