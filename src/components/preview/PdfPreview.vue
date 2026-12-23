<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import { loadPdfJs } from '../../preview/loaders'
import { pdfWorkerSrc } from '../../preview/pdfWorker'
import { readFileBuffer } from '../../preview/fileValue'

const props = defineProps<{ url: string; expanded?: boolean }>()
const host = ref<HTMLElement | null>(null)
const pages = ref(0)
const error = ref('')
let generation = 0

async function render() {
  const current = ++generation
  error.value = ''
  pages.value = 0
  await nextTick()
  const target = host.value
  if (!target || !props.url) {
    return
  }
  target.querySelectorAll('canvas').forEach((canvas) => canvas.remove())
  try {
    const pdfjs = await loadPdfJs()
    pdfjs.GlobalWorkerOptions.workerSrc = await pdfWorkerSrc()
    const data = await readFileBuffer(props.url)
    const doc = await pdfjs.getDocument({ data }).promise
    if (current !== generation) {
      return
    }
    pages.value = doc.numPages
    const lastPage = props.expanded ? doc.numPages : 1
    for (let index = 1; index <= lastPage; index += 1) {
      const page = await doc.getPage(index)
      const base = page.getViewport({ scale: 1 })
      const width = target.clientWidth || base.width
      const scale = props.expanded ? 1.25 : Math.min(width / base.width, 140 / base.height)
      const viewport = page.getViewport({ scale })
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')
      if (!context) {
        throw new Error('无法创建画布')
      }
      canvas.width = viewport.width
      canvas.height = viewport.height
      await page.render({ canvasContext: context, viewport, canvas: null }).promise
      if (current !== generation) {
        return
      }
      target.appendChild(canvas)
    }
  } catch (err) {
    if (current !== generation) {
      return
    }
    error.value = err instanceof Error ? err.message : String(err)
  }
}

onMounted(render)
watch(() => [props.url, props.expanded] as const, render)
</script>

<template>
  <p v-if="error" class="cici-preview__empty">{{ error }}</p>
  <div v-show="!error" ref="host" class="cici-doc-preview nodrag nowheel">
    <p v-if="pages > 1 && !expanded" class="cici-file-fallback__meta">共 {{ pages }} 页，当前显示第 1 页</p>
  </div>
</template>
