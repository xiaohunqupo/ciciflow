<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed } from 'vue'
import type { NodeProps } from '@xyflow/vue'
import { COLLAPSED_IN, COLLAPSED_OUT } from '../../core/ids'
import { useCiciContext } from '../../composables/context'
import type { CiciNodeData } from '../../types/node'
import FieldHandle from '../fields/FieldHandle.vue'
import FieldRow from '../fields/FieldRow.vue'
import NodeHeader from './NodeHeader.vue'

const props = defineProps<NodeProps>()
const nodeData = computed(() => props.data as CiciNodeData)
const ctx = useCiciContext()

const node = computed(() => ctx.nodes.value.find((item) => item.id === props.id))
const template = computed(() => (node.value ? ctx.resolveNodeTemplate(node.value) : ctx.registry.get(nodeData.value.type)))
const customView = computed(() => ctx.nodeViews.value[nodeData.value.type])
const nodeIssues = computed(() => ctx.issues.value.filter((issue) => issue.nodeId === props.id))
const invalid = computed(() => nodeIssues.value.length > 0)
function asImageUrl(value: unknown): string {
  if (typeof value === 'string' && /^(data:image|https?:|blob:)/.test(value)) {
    return value
  }
  if (value && typeof value === 'object' && 'url' in value) {
    return String((value as { url: string }).url)
  }
  return ''
}

const imagePreview = computed(() =>
  asImageUrl(nodeData.value.inputs.image?.value) ||
  asImageUrl(nodeData.value.outputs.image?.value) ||
  asImageUrl(nodeData.value.previewValue),
)
</script>

<template>
  <div
    class="cici-node"
    :class="{
      'is-selected': selected,
      'is-invalid': invalid,
      'is-collapsed': nodeData.collapsed,
      [`is-${nodeData.runStatus ?? 'idle'}`]: true,
    }"
  >
    <NodeHeader :id="id" :data="nodeData" :invalid="invalid" />

    <div v-if="nodeData.collapsed" class="cici-node__collapsed">
      <FieldHandle :id="COLLAPSED_IN" type="target" color="#94a3b8" :connectable="false" />
      <span>{{ Object.keys(template?.inputs ?? {}).length }} 入 / {{ Object.keys(template?.outputs ?? {}).length }} 出</span>
      <FieldHandle :id="COLLAPSED_OUT" type="source" color="#94a3b8" :connectable="false" />
    </div>

    <div v-else class="cici-node__body">
      <div v-if="Object.keys(template?.outputs ?? {}).length" class="cici-node__outputs">
        <FieldRow
          v-for="field in template?.outputs ?? {}"
          :key="`out-${field.name}`"
          :node-id="id"
          :template="field"
          kind="output"
        />
      </div>
      <FieldRow
        v-for="field in template?.inputs ?? {}"
        :key="`in-${field.name}`"
        :node-id="id"
        :template="field"
        kind="input"
      />
      <component :is="customView" v-if="customView && node" :node="node" :data="nodeData" />
      <img v-if="imagePreview" class="cici-image-preview" :src="imagePreview" alt="node preview" />
      <p v-if="nodeData.runMessage" class="cici-node__message">{{ nodeData.runMessage }}</p>
    </div>
  </div>
</template>
