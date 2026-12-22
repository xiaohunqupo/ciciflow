<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
defineProps<{ url: string }>()
</script>

<template>
  <video class="cici-media-preview nodrag nowheel" :src="url" controls />
</template>
