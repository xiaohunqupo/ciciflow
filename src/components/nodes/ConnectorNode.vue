<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import type { NodeProps } from '@xyflow/vue'
import { DRAG_HANDLE_CLASS } from '../../core/ids'
import type { CiciNodeData } from '../../types/node'
import FieldHandle from '../fields/FieldHandle.vue'

defineProps<NodeProps>()
</script>

<template>
  <div class="cici-connector" :class="[DRAG_HANDLE_CLASS, { 'is-selected': selected }]">
    <FieldHandle id="value" type="target" color="#94a3b8" />
    <span />
    <FieldHandle id="value" type="source" color="#94a3b8" />
  </div>
</template>
