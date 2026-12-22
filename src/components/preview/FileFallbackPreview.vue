<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import type { FileValue } from '../../types/file'

defineProps<{ file: FileValue; reason?: string }>()
</script>

<template>
  <div class="cici-file-fallback">
    <div>{{ file.name || '未命名文件' }}</div>
    <div v-if="file.mime" class="cici-file-fallback__meta">{{ file.mime }}</div>
    <div v-if="reason" class="cici-file-fallback__meta">{{ reason }}</div>
    <a :href="file.url" :download="file.name || true" target="_blank" rel="noreferrer">下载文件</a>
  </div>
</template>
