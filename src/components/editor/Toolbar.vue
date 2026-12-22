<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import {
  AddIcon,
  DownloadIcon,
  FileCopyIcon,
  FullscreenIcon,
  PlayCircleIcon,
  RollbackIcon,
  RollfrontIcon,
  UploadIcon,
} from 'tdesign-icons-vue-next'
import { Button as TButton, Space as TSpace } from 'tdesign-vue-next'

withDefaults(
  defineProps<{
    workflowName: string
    hideBrand?: boolean
    readonly?: boolean
  }>(),
  {
    hideBrand: false,
    readonly: false,
  },
)

const emit = defineEmits<{
  add: []
  fit: []
  import: []
  export: []
  run: []
  form: []
  undo: []
  redo: []
}>()
</script>

<template>
  <div class="cici-toolbar">
    <strong v-if="!hideBrand" class="cici-toolbar__brand">ciciflow</strong>
    <span class="cici-toolbar__name">{{ workflowName }}</span>
    <t-space size="small">
      <t-button v-if="!readonly" size="small" variant="outline" @click="emit('add')">
        <template #icon><add-icon /></template>
        添加节点
      </t-button>
      <t-button size="small" variant="outline" @click="emit('fit')">
        <template #icon><fullscreen-icon /></template>
        适应视图
      </t-button>
      <t-button v-if="!readonly" size="small" variant="outline" @click="emit('undo')">
        <template #icon><rollback-icon /></template>
        撤销
      </t-button>
      <t-button v-if="!readonly" size="small" variant="outline" @click="emit('redo')">
        <template #icon><rollfront-icon /></template>
        重做
      </t-button>
      <t-button v-if="!readonly" size="small" variant="outline" @click="emit('import')">
        <template #icon><upload-icon /></template>
        导入
      </t-button>
      <t-button size="small" variant="outline" @click="emit('export')">
        <template #icon><download-icon /></template>
        导出
      </t-button>
      <t-button v-if="!readonly" size="small" variant="outline" @click="emit('form')">
        <template #icon><file-copy-icon /></template>
        表单
      </t-button>
      <t-button v-if="!readonly" size="small" theme="primary" @click="emit('run')">
        <template #icon><play-circle-icon /></template>
        运行
      </t-button>
    </t-space>
  </div>
</template>
