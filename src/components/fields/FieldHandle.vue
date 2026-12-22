<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { Handle, Position } from '@xyflow/vue'

defineProps<{
  id: string
  type: 'source' | 'target'
  color: string
  connectable?: boolean
  title?: string
}>()
</script>

<template>
  <Handle
    :id="id"
    :type="type"
    :position="type === 'source' ? Position.Right : Position.Left"
    :connectable="connectable !== false"
    class="cici-handle"
    role="button"
    :aria-label="`${type === 'source' ? '输出' : '输入'} ${id}`"
    :title="title"
    :style="{ background: color }"
  />
</template>
