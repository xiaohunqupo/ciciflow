<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { BaseEdge, getBezierPath, type EdgeProps } from '@xyflow/vue'

const END_LENGTH = 22

const props = defineProps<EdgeProps>()
const path = computed(() => getBezierPath(props)[0])
const stroke = computed(() => {
  const style = props.style as { stroke?: string } | undefined
  return style?.stroke ?? '#94a3b8'
})
const showEnds = computed(() => props.reconnectable !== false)
const measure = ref<SVGPathElement | null>(null)
const pathLength = ref(0)

const endLength = computed(() => {
  if (pathLength.value <= 0) {
    return 0
  }
  return Math.min(END_LENGTH, pathLength.value * 0.28)
})

const sourceDash = computed(() => `${endLength.value} ${pathLength.value}`)
const targetDash = computed(() => `0 ${Math.max(pathLength.value - endLength.value, 0)} ${endLength.value}`)

async function updateLength() {
  await nextTick()
  pathLength.value = measure.value?.getTotalLength() ?? 0
}

watch(path, () => {
  void updateLength()
}, { immediate: true })
</script>

<template>
  <BaseEdge
    :id="id"
    :path="path"
    :marker-start="markerStart"
    :marker-end="markerEnd"
    :style="style"
    :interaction-width="interactionWidth"
  />
  <path ref="measure" class="cici-edge__measure" :d="path" fill="none" />
  <path
    v-if="showEnds && endLength > 0"
    class="cici-edge__end"
    :d="path"
    fill="none"
    :stroke="stroke"
    stroke-width="4"
    stroke-linecap="round"
    :stroke-dasharray="sourceDash"
  />
  <path
    v-if="showEnds && endLength > 0"
    class="cici-edge__end"
    :d="path"
    fill="none"
    :stroke="stroke"
    stroke-width="4"
    stroke-linecap="round"
    :stroke-dasharray="targetDash"
  />
</template>
