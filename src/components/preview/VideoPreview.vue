<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{ url: string; expanded?: boolean }>()
const video = ref<HTMLVideoElement | null>(null)

function showFirstFrame() {
  const target = video.value
  if (!target || props.expanded) {
    return
  }
  if (target.currentTime < 0.1) {
    target.currentTime = 0.1
  }
}
</script>

<template>
  <video
    ref="video"
    class="cici-media-preview nodrag nowheel"
    :src="url"
    :controls="Boolean(expanded)"
    muted
    playsinline
    preload="metadata"
    @loadeddata="showFirstFrame"
  />
</template>
