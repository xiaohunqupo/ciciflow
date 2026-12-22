<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed } from 'vue'
import type { NodeProps } from '@xyflow/vue'
import { COLLAPSED_IN, COLLAPSED_OUT } from '../../core/ids'
import { useCiciContext } from '../../composables/context'
import { detectPreviewKind, fileUrl } from '../../preview/fileValue'
import type { CiciNodeData } from '../../types/node'
import FieldHandle from '../fields/FieldHandle.vue'
import FieldRow from '../fields/FieldRow.vue'
import NodeHeader from './NodeHeader.vue'
import PreviewPane from '../preview/PreviewPane.vue'

const props = defineProps<NodeProps>()
const nodeData = computed(() => props.data as CiciNodeData)
const ctx = useCiciContext()

const node = computed(() => ctx.nodes.value.find((item) => item.id === props.id))
const template = computed(() => (node.value ? ctx.resolveNodeTemplate(node.value) : ctx.registry.get(nodeData.value.type)))
const customView = computed(() => ctx.nodeViews.value[nodeData.value.type])
const nodeIssues = computed(() => ctx.issues.value.filter((issue) => issue.nodeId === props.id))
const invalid = computed(() => nodeIssues.value.length > 0)

const fieldShowsPreview = computed(() =>
  (['image', 'file'] as const).some((name) => {
    const value = nodeData.value.inputs[name]?.value
    return Boolean(fileUrl(value) && !ctx.isConnected(props.id, name))
  }),
)

const mediaPreview = computed(() => {
  if (fieldShowsPreview.value) {
    return null
  }
  const candidates = [
    nodeData.value.inputs.image?.value,
    nodeData.value.inputs.file?.value,
    nodeData.value.outputs.image?.value,
    nodeData.value.outputs.file?.value,
    nodeData.value.previewValue,
  ]
  for (const value of candidates) {
    const kind = detectPreviewKind(value)
    if (kind !== 'unknown' && fileUrl(value)) {
      return value
    }
  }
  return null
})

const showPreviewPane = computed(() => Boolean(nodeData.value.preview && nodeData.value.previewValue != null))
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
