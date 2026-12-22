<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { loadPdfJs } from '../../preview/loaders'
import { pdfWorkerSrc } from '../../preview/pdfWorker'
import { readFileBuffer } from '../../preview/fileValue'

const props = defineProps<{ url: string; expanded?: boolean }>()
const host = ref<HTMLElement | null>(null)
const pages = ref(0)
const error = ref('')

onMounted(async () => {
  try {
    const pdfjs = await loadPdfJs()
    pdfjs.GlobalWorkerOptions.workerSrc = await pdfWorkerSrc()
    const data = await readFileBuffer(props.url)
    const doc = await pdfjs.getDocument({ data }).promise
    pages.value = doc.numPages
    const target = host.value
    if (!target) {
      return
    }
    const lastPage = props.expanded ? doc.numPages : 1
    for (let index = 1; index <= lastPage; index += 1) {
      const page = await doc.getPage(index)
      const viewport = page.getViewport({ scale: props.expanded ? 1.25 : 1 })
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')
      if (!context) {
        throw new Error('无法创建画布')
      }
      canvas.width = viewport.width
      canvas.height = viewport.height
      await page.render({ canvasContext: context, viewport, canvas: null }).promise
      target.appendChild(canvas)
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err)
  }
})
</script>

<template>
  <p v-if="error" class="cici-preview__empty">{{ error }}</p>
  <div v-else ref="host" class="cici-doc-preview nodrag nowheel">
    <p v-if="pages > 1 && !expanded" class="cici-file-fallback__meta">共 {{ pages }} 页，当前显示第 1 页</p>
  </div>
</template>
