<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed, ref } from 'vue'
import type { NodeProps } from '@xyflow/vue'
import { ChevronDownIcon, ChevronRightIcon } from 'tdesign-icons-vue-next'
import { Button as TButton, Input as TInput, Tag as TTag } from 'tdesign-vue-next'
import { COLLAPSED_IN, COLLAPSED_OUT, DRAG_HANDLE_CLASS } from '../../core/ids'
import { useCiciContext } from '../../composables/context'
import type { CiciNodeData } from '../../types/node'
import FieldHandle from '../fields/FieldHandle.vue'
import FieldRow from '../fields/FieldRow.vue'

const props = defineProps<NodeProps>()
const nodeData = computed(() => props.data as CiciNodeData)
const ctx = useCiciContext()
const renaming = ref(false)
const draft = ref('')

const template = computed(() => ctx.registry.get(nodeData.value.type))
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

const statusTheme = computed(() => {
  if (nodeData.value.runStatus === 'success') {
    return 'success'
  }
  if (nodeData.value.runStatus === 'error' || invalid.value) {
    return 'danger'
  }
  if (nodeData.value.runStatus === 'running') {
    return 'primary'
  }
  return 'default'
})

const statusText = computed(() => {
  if (nodeData.value.runStatus === 'running') {
    return '运行中'
  }
  if (nodeData.value.runStatus === 'success') {
    return '成功'
  }
  if (nodeData.value.runStatus === 'error' || invalid.value) {
    return '异常'
  }
  return ''
})

function startRename() {
  draft.value = nodeData.value.title
  renaming.value = true
}

function commitRename() {
  renaming.value = false
  if (draft.value.trim()) {
    ctx.renameNode(props.id, draft.value.trim())
  }
}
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
    <header class="cici-node__header" :class="DRAG_HANDLE_CLASS">
      <t-button
        class="cici-node__collapse nodrag"
        size="small"
        variant="text"
        shape="square"
        @click="ctx.toggleCollapsed(id)"
      >
        <chevron-right-icon v-if="nodeData.collapsed" />
        <chevron-down-icon v-else />
      </t-button>
      <t-input
        v-if="renaming"
        v-model="draft"
        class="cici-node__title-input nodrag"
        size="small"
        @blur="commitRename"
        @enter="commitRename"
      />
      <strong v-else class="cici-node__title" @dblclick="startRename">{{ nodeData.title }}</strong>
      <t-tag size="small" variant="light">{{ nodeData.type }}</t-tag>
      <t-tag
        v-if="statusText"
        class="cici-node__status"
        size="small"
        :theme="statusTheme"
        variant="light"
        :title="nodeData.runMessage || nodeIssues[0]?.message || ''"
      >
        {{ statusText }}
      </t-tag>
    </header>

    <div v-if="nodeData.collapsed" class="cici-node__collapsed">
      <FieldHandle :id="COLLAPSED_IN" type="target" color="#94a3b8" :connectable="false" />
      <span>{{ Object.keys(template?.inputs ?? {}).length }} 入 / {{ Object.keys(template?.outputs ?? {}).length }} 出</span>
      <FieldHandle :id="COLLAPSED_OUT" type="source" color="#94a3b8" :connectable="false" />
    </div>

    <div v-else class="cici-node__body">
      <FieldRow
        v-for="field in template?.inputs ?? {}"
        :key="`in-${field.name}`"
        :node-id="id"
        :template="field"
        kind="input"
      />
      <img v-if="imagePreview" class="cici-image-preview" :src="imagePreview" alt="node preview" />
      <FieldRow
        v-for="field in template?.outputs ?? {}"
        :key="`out-${field.name}`"
        :node-id="id"
        :template="field"
        kind="output"
      />
      <p v-if="nodeData.runMessage" class="cici-node__message">{{ nodeData.runMessage }}</p>
    </div>
  </div>
</template>
