<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  CheckCircleFilledIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ErrorCircleFilledIcon,
  InfoCircleIcon,
  LoadingIcon,
} from 'tdesign-icons-vue-next'
import { Input as TInput, Tooltip as TTooltip } from 'tdesign-vue-next'
import { DRAG_HANDLE_CLASS } from '../../core/ids'
import { useCiciContext } from '../../composables/context'
import type { CiciNodeData } from '../../types/node'

const props = withDefaults(
  defineProps<{
    id: string
    data: CiciNodeData
    invalid?: boolean
    collapsible?: boolean
  }>(),
  {
    collapsible: true,
  },
)

const ctx = useCiciContext()
const renaming = ref(false)
const draft = ref('')
const node = computed(() => ctx.nodes.value.find((item) => item.id === props.id))
const template = computed(() => {
  const resolved = node.value ? ctx.resolveNodeTemplate(node.value) : ctx.registry.get(props.data.type)
  return resolved ? ctx.displayTemplate(resolved) : undefined
})
const title = computed(() => (node.value ? ctx.displayNodeTitle(node.value) : props.data.title))
const issues = computed(() => ctx.issues.value.filter((issue) => issue.nodeId === props.id))

const status = computed(() => {
  if (props.data.runStatus === 'running') {
    return 'running'
  }
  if (props.data.runStatus === 'error' || props.invalid) {
    return 'error'
  }
  if (props.data.runStatus === 'success') {
    return 'success'
  }
  return 'idle'
})

const statusTip = computed(() => {
  if (props.data.runMessage) {
    return props.data.runMessage
  }
  if (issues.value[0]?.message) {
    return issues.value[0].message
  }
  if (status.value === 'running') {
    if (typeof props.data.runProgress === 'number') {
      return `正在运行 ${Math.round(props.data.runProgress * 100)}%`
    }
    return '正在运行'
  }
  if (status.value === 'success') {
    return '运行成功'
  }
  return ''
})

function startRename() {
  if (ctx.readonly.value) {
    return
  }
  draft.value = title.value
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
  <header class="cici-node__header" :class="DRAG_HANDLE_CLASS">
    <button
      v-if="collapsible !== false && !ctx.readonly.value"
      type="button"
      class="cici-node__icon nodrag"
      :aria-label="data.collapsed ? '展开节点' : '折叠节点'"
      @click="ctx.toggleCollapsed(id)"
    >
      <chevron-right-icon v-if="data.collapsed" />
      <chevron-down-icon v-else />
    </button>
    <t-input
      v-if="renaming"
      v-model="draft"
      class="cici-node__title-input nodrag"
      size="small"
      @blur="commitRename"
      @enter="commitRename"
    />
    <strong v-else class="cici-node__title" :title="title" @dblclick="startRename">{{ title }}</strong>
    <t-tooltip v-if="status !== 'idle'" :content="statusTip" placement="top">
      <span class="cici-node__status nodrag" :class="`is-${status}`" tabindex="0">
        <loading-icon v-if="status === 'running'" />
        <check-circle-filled-icon v-else-if="status === 'success'" />
        <error-circle-filled-icon v-else />
      </span>
    </t-tooltip>
    <t-tooltip placement="top">
      <template #content>
        <div class="cici-node__info">
          <div>{{ template?.type ?? data.type }} · v{{ data.version }}</div>
          <div v-if="template?.category">{{ template.category }}</div>
          <div v-if="template?.description">{{ template.description }}</div>
        </div>
      </template>
      <button type="button" class="cici-node__icon nodrag" aria-label="节点信息">
        <info-circle-icon />
      </button>
    </t-tooltip>
  </header>
</template>
