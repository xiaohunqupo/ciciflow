<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed } from 'vue'
import type { NodeProps } from '@xyflow/vue'
import { useCiciContext } from '../../composables/context'
import type { CiciNodeData } from '../../types/node'
import FieldHandle from '../fields/FieldHandle.vue'
import NodeHeader from './NodeHeader.vue'
import PreviewPane from '../preview/PreviewPane.vue'

const props = defineProps<NodeProps>()
const nodeData = computed(() => props.data as CiciNodeData)
const ctx = useCiciContext()

const fieldTitle = computed(() => {
  const resolved = ctx.registry.get('preview')
  return resolved ? ctx.displayTemplate(resolved).inputs.value?.title ?? 'Value' : 'Value'
})

const preview = computed(() => {
  if (nodeData.value.previewValue != null) {
    return nodeData.value.previewValue
  }
  const inputs = Object.fromEntries(
    Object.entries(nodeData.value.inputs).map(([name, field]) => [name, field.value]),
  )
  return inputs.value ?? inputs.file ?? inputs.image ?? Object.values(inputs).find((item) => item != null)
})
</script>

<template>
  <div class="cici-node cici-preview" :class="{ 'is-selected': selected, [`is-${nodeData.runStatus ?? 'idle'}`]: true }">
    <NodeHeader :id="id" :data="nodeData" :collapsible="false" />
    <div class="cici-node__body">
      <div class="cici-field is-input is-stacked">
        <FieldHandle id="value" type="target" color="#94a3b8" :title="`${fieldTitle} · Any`" />
        <div class="cici-field__body">
          <div class="cici-field__main">
            <span class="cici-field__label">{{ fieldTitle }}</span>
          </div>
          <PreviewPane compact :value="preview" :renderers="ctx.previewRenderers.value" />
        </div>
      </div>
    </div>
  </div>
</template>
