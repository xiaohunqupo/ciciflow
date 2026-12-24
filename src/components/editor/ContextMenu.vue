<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { Button as TButton } from 'tdesign-vue-next'

defineProps<{
  open: boolean
  x: number
  y: number
  nodeId?: string
}>()

const emit = defineEmits<{
  copy: []
  paste: []
  duplicate: []
  remove: []
  collapse: []
  fit: []
  connector: []
  add: []
  close: []
}>()
</script>

<template>
  <div v-if="open" class="cici-menu" :style="{ left: `${x}px`, top: `${y}px` }" @mouseleave="emit('close')">
    <t-button v-if="nodeId" variant="text" block @click="emit('copy')">复制</t-button>
    <t-button variant="text" block @click="emit('paste')">粘贴</t-button>
    <t-button v-if="nodeId" variant="text" block @click="emit('duplicate')">复制一份</t-button>
    <t-button v-if="nodeId" variant="text" block @click="emit('collapse')">折叠/展开</t-button>
    <t-button v-if="nodeId" variant="text" block @click="emit('fit')">适应选中</t-button>
    <t-button v-if="!nodeId" variant="text" block @click="emit('add')">添加节点</t-button>
    <t-button v-if="!nodeId" variant="text" block @click="emit('connector')">添加 Connector</t-button>
    <t-button v-if="nodeId" variant="text" theme="danger" block @click="emit('remove')">删除</t-button>
  </div>
</template>
