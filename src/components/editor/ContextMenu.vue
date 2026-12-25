<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed } from 'vue'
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

const mod = computed(() => (typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl'))
</script>

<template>
  <div v-if="open" class="cici-menu" :style="{ left: `${x}px`, top: `${y}px` }" @mouseleave="emit('close')">
    <t-button v-if="nodeId" variant="text" block @click="emit('copy')">
      <span>复制</span>
      <kbd>{{ mod }}+C</kbd>
    </t-button>
    <t-button variant="text" block @click="emit('paste')">
      <span>粘贴</span>
      <kbd>{{ mod }}+V</kbd>
    </t-button>
    <t-button v-if="nodeId" variant="text" block @click="emit('duplicate')">
      <span>复制一份</span>
      <kbd>{{ mod }}+D</kbd>
    </t-button>
    <t-button v-if="nodeId" variant="text" block @click="emit('collapse')">
      <span>折叠/展开</span>
    </t-button>
    <t-button v-if="nodeId" variant="text" block @click="emit('fit')">
      <span>适应选中</span>
    </t-button>
    <t-button v-if="!nodeId" variant="text" block @click="emit('add')">
      <span>添加节点</span>
      <kbd>Space / Shift+A</kbd>
    </t-button>
    <t-button v-if="!nodeId" variant="text" block @click="emit('connector')">
      <span>添加 Connector</span>
    </t-button>
    <t-button v-if="nodeId" variant="text" theme="danger" block @click="emit('remove')">
      <span>删除</span>
      <kbd>Delete</kbd>
    </t-button>
  </div>
</template>
