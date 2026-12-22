<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
defineProps<{ url: string; name?: string }>()
</script>

<template>
  <img class="cici-image-preview" :src="url" :alt="name || 'preview'" />
</template>
