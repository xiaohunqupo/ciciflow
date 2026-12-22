<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed } from 'vue'
import { BaseEdge, getBezierPath, type EdgeProps } from '@xyflow/vue'

const props = defineProps<EdgeProps>()
const path = computed(() => {
  const [edgePath, labelX, labelY] = getBezierPath(props)
  return { edgePath, labelX, labelY }
})
</script>

<template>
  <BaseEdge :id="id" :path="path.edgePath" :label="label" :label-x="path.labelX" :label-y="path.labelY" />
</template>
