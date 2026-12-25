<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed } from 'vue'
import type { NodeProps } from '@xyflow/vue'
import { Textarea as TTextarea } from 'tdesign-vue-next'
import { DRAG_HANDLE_CLASS } from '../../core/ids'
import { useCiciContext } from '../../composables/context'
import type { CiciNodeData } from '../../types/node'

const props = defineProps<NodeProps>()
const nodeData = computed(() => props.data as CiciNodeData)
const ctx = useCiciContext()

function onChange(value: string | number) {
  if (ctx.readonly.value) {
    return
  }
  ctx.nodes.value = ctx.nodes.value.map((node) =>
    node.id === props.id ? { ...node, data: { ...node.data, notes: String(value ?? '') } } : node,
  )
}
</script>

<template>
  <div class="cici-notes" :class="{ 'is-selected': selected }">
    <header :class="DRAG_HANDLE_CLASS">
      <strong class="cici-node__title">{{ ctx.locale.value === 'zh' ? '便签' : 'Notes' }}</strong>
    </header>
    <t-textarea
      class="nodrag nowheel"
      :value="nodeData.notes ?? ''"
      :autosize="{ minRows: 5, maxRows: 10 }"
      :placeholder="ctx.locale.value === 'zh' ? '写下说明' : 'Write a note'"
      :disabled="ctx.readonly.value"
      @change="onChange"
    />
  </div>
</template>
