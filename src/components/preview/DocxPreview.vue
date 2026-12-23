<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { ref, watch } from 'vue'
import { loadMammoth } from '../../preview/loaders'
import { readFileBuffer } from '../../preview/fileValue'

const props = defineProps<{ url: string }>()
const html = ref('')
const error = ref('')
let generation = 0

watch(
  () => props.url,
  async (url) => {
    const current = ++generation
    html.value = ''
    error.value = ''
    if (!url) {
      return
    }
    try {
      const mammoth = await loadMammoth()
      const result = await mammoth.convertToHtml({ arrayBuffer: await readFileBuffer(url) })
      if (current !== generation) {
        return
      }
      html.value = result.value
        .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
        .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
        .replace(/\s(href|src)\s*=\s*(['"])\s*javascript:[\s\S]*?\2/gi, '')
    } catch (err) {
      if (current !== generation) {
        return
      }
      error.value = err instanceof Error ? err.message : String(err)
    }
  },
  { immediate: true },
)
</script>

<template>
  <p v-if="error" class="cici-preview__empty">{{ error }}</p>
  <div v-else class="cici-doc-preview nodrag nowheel" v-html="html" />
</template>
