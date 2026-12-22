<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { loadMammoth } from '../../preview/loaders'
import { readFileBuffer } from '../../preview/fileValue'

const props = defineProps<{ url: string }>()
const html = ref('')
const error = ref('')

onMounted(async () => {
  try {
    const mammoth = await loadMammoth()
    const result = await mammoth.convertToHtml({ arrayBuffer: await readFileBuffer(props.url) })
    html.value = result.value
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
      .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/\s(href|src)\s*=\s*(['"])\s*javascript:[\s\S]*?\2/gi, '')
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err)
  }
})
</script>

<template>
  <p v-if="error" class="cici-preview__empty">{{ error }}</p>
  <div v-else class="cici-doc-preview nodrag nowheel" v-html="html" />
</template>
