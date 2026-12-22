<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed } from 'vue'
import { Button as TButton, Tag as TTag } from 'tdesign-vue-next'
import { fieldColor } from '../../core/fieldTypes'
import { useCiciContext } from '../../composables/context'
import type { FieldTemplate } from '../../types/field'
import FieldHandle from './FieldHandle.vue'
import FieldInput from './FieldInput.vue'

const props = defineProps<{
  nodeId: string
  template: FieldTemplate
  kind: 'input' | 'output'
}>()

const ctx = useCiciContext()
const color = computed(() => fieldColor(props.template.type.name, ctx.fieldTypes))
const connected = computed(() => props.kind === 'input' && ctx.isConnected(props.nodeId, props.template.name))
const error = computed(() => (props.kind === 'input' ? ctx.fieldError(props.nodeId, props.template.name) : undefined))
const exposed = computed(() =>
  ctx.exposedFields.value.some((item) => item.nodeId === props.nodeId && item.fieldName === props.template.name),
)
const value = computed(() => {
  const node = ctx.nodes.value.find((item) => item.id === props.nodeId)
  return node?.data.inputs[props.template.name]?.value
})
</script>

<template>
  <div class="cici-field" :class="[`is-${kind}`, { 'is-invalid': Boolean(error), 'is-exposed': exposed }]">
    <FieldHandle
      v-if="kind === 'input'"
      :id="template.name"
      type="target"
      :color="color"
    />
    <div class="cici-field__body">
      <div class="cici-field__label">
        <span :title="template.description">
          {{ template.title }}
          <i v-if="template.required && kind === 'input'">*</i>
        </span>
        <t-tag size="small" variant="light">{{ template.type.name }}{{ template.type.cardinality === 'COLLECTION' ? '[]' : '' }}</t-tag>
      </div>
      <FieldInput
        v-if="kind === 'input' && !connected"
        :template="template"
        :value="value"
        :invalid="Boolean(error)"
        @change="ctx.updateField(nodeId, template.name, $event)"
      />
      <t-tag v-else-if="kind === 'input' && connected" size="small" theme="primary" variant="light">已连接</t-tag>
      <div v-if="kind === 'input'" class="cici-field__actions">
        <t-button size="small" variant="text" class="nodrag" @click="ctx.resetField(nodeId, template.name)">重置</t-button>
        <t-button size="small" variant="text" class="nodrag" @click="ctx.toggleExposed(nodeId, template.name)">
          {{ exposed ? '移出表单' : '加入表单' }}
        </t-button>
      </div>
      <div v-if="error" class="cici-field__error">{{ error }}</div>
    </div>
    <FieldHandle
      v-if="kind === 'output'"
      :id="template.name"
      type="source"
      :color="color"
    />
  </div>
</template>
