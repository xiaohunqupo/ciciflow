<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed } from 'vue'
import type { NodeProps } from '@xyflow/vue'
import { COLLAPSED_IN, COLLAPSED_OUT } from '../../core/ids'
import { useCiciContext } from '../../composables/context'
import { detectPreviewKind, fileUrl, resolveFileValue } from '../../preview/fileValue'
import type { CiciNodeData } from '../../types/node'
import FieldHandle from '../fields/FieldHandle.vue'
import FieldRow from '../fields/FieldRow.vue'
import NodeHeader from './NodeHeader.vue'
import PreviewPane from '../preview/PreviewPane.vue'

const props = defineProps<NodeProps>()
const nodeData = computed(() => props.data as CiciNodeData)
const ctx = useCiciContext()

const node = computed(() => ctx.nodes.value.find((item) => item.id === props.id))
const template = computed(() => {
  const resolved = node.value ? ctx.resolveNodeTemplate(node.value) : ctx.registry.get(nodeData.value.type)
  return resolved ? ctx.displayTemplate(resolved) : undefined
})
const customView = computed(() => ctx.nodeViews.value[nodeData.value.type])
const nodeIssues = computed(() => ctx.issues.value.filter((issue) => issue.nodeId === props.id))
const invalid = computed(() => nodeIssues.value.length > 0)

const fieldShowsPreview = computed(() =>
  Object.values(template.value?.inputs ?? {}).some((field) => {
    if (field.type.name !== 'Image' && field.type.name !== 'File') {
      return false
    }
    const value = nodeData.value.inputs[field.name]?.value
    return Boolean(fileUrl(value) && !ctx.isConnected(props.id, field.name))
  }),
)

const mediaPreview = computed(() => {
  if (fieldShowsPreview.value) {
    return null
  }
  const candidates = [
    ...Object.values(nodeData.value.inputs).map((field) => field.value),
    ...Object.values(nodeData.value.outputs).map((field) => field.value),
    nodeData.value.previewValue,
  ]
  for (const value of candidates) {
    const kind = detectPreviewKind(value)
    if (resolveFileValue(value) && kind !== 'unknown') {
      return value
    }
  }
  return null
})

const showPreviewPane = computed(
  () => Boolean(nodeData.value.preview && nodeData.value.previewValue != null) && !fieldShowsPreview.value,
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
      <PreviewPane
        v-if="showPreviewPane"
        compact
        :value="nodeData.previewValue"
        :renderers="ctx.previewRenderers.value"
      />
      <PreviewPane
        v-else-if="mediaPreview"
        compact
        :value="mediaPreview"
        :renderers="ctx.previewRenderers.value"
      />
      <p v-if="nodeData.runMessage" class="cici-node__message">{{ nodeData.runMessage }}</p>
    </div>
  </div>
</template>
