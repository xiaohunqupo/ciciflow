<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed } from 'vue'
import type { NodeProps } from '@xyflow/vue'
import { Empty as TEmpty, Tag as TTag } from 'tdesign-vue-next'
import { DRAG_HANDLE_CLASS } from '../../core/ids'
import type { CiciNodeData } from '../../types/node'
import FieldHandle from '../fields/FieldHandle.vue'

const props = defineProps<NodeProps>()
const nodeData = computed(() => props.data as CiciNodeData)

const preview = computed(() => nodeData.value.previewValue ?? nodeData.value.inputs.value?.value)
const imageUrl = computed(() => (typeof preview.value === 'string' && /^(data:image|https?:|blob:)/.test(preview.value) ? preview.value : ''))
const text = computed(() => {
  if (preview.value == null) {
    return ''
  }
  return typeof preview.value === 'string' ? preview.value : JSON.stringify(preview.value, null, 2)
})
</script>

<template>
  <div class="cici-node cici-preview" :class="{ 'is-selected': selected, [`is-${nodeData.runStatus ?? 'idle'}`]: true }">
    <header class="cici-node__header" :class="DRAG_HANDLE_CLASS">
      <strong>{{ nodeData.title }}</strong>
      <t-tag size="small" variant="light">preview</t-tag>
    </header>
    <div class="cici-node__body">
      <div class="cici-field is-input">
        <FieldHandle id="value" type="target" color="#94a3b8" />
        <div class="cici-field__body">
          <div class="cici-field__label"><span>Value</span></div>
          <img v-if="imageUrl" class="cici-image-preview" :src="imageUrl" alt="preview" />
          <pre v-else-if="text" class="cici-preview__text">{{ text }}</pre>
          <t-empty v-else size="small" description="暂无输出" />
        </div>
      </div>
    </div>
  </div>
</template>
