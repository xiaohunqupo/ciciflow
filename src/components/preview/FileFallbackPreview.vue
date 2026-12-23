<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed } from 'vue'
import { resolveFileValue } from '../../preview/fileValue'
import type { FileValue } from '../../types/file'

const props = defineProps<{ file: FileValue; reason?: string }>()
const resolved = computed(() => resolveFileValue(props.file) ?? props.file)
</script>

<template>
  <div class="cici-file-fallback">
    <div>{{ resolved.name || '未命名文件' }}</div>
    <div v-if="resolved.mime" class="cici-file-fallback__meta">{{ resolved.mime }}</div>
    <div v-if="reason" class="cici-file-fallback__meta">{{ reason }}</div>
    <a :href="resolved.url" :download="resolved.name || true" target="_blank" rel="noreferrer">下载文件</a>
  </div>
</template>
