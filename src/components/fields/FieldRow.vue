<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed } from 'vue'
import { LinkIcon, RefreshIcon } from 'tdesign-icons-vue-next'
import { Tooltip as TTooltip } from 'tdesign-vue-next'
import { fieldColor } from '../../core/fieldTypes'
import { resolveFieldWidget } from '../../core/fieldWidgets'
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
const color = computed(() => fieldColor(props.template.type.name, ctx.fieldTypes.value))
const connected = computed(() => props.kind === 'input' && ctx.isConnected(props.nodeId, props.template.name))
const error = computed(() => (props.kind === 'input' ? ctx.fieldError(props.nodeId, props.template.name) : undefined))
const exposed = computed(() =>
  ctx.exposedFields.value.some((item) => item.nodeId === props.nodeId && item.fieldName === props.template.name),
)
const value = computed(() => {
  const node = ctx.nodes.value.find((item) => item.id === props.nodeId)
  return node?.data.inputs[props.template.name]?.value
})
const typeLabel = computed(() => {
  const cardinality = props.template.type.cardinality
  const suffix = cardinality === 'COLLECTION' ? '[]' : cardinality === 'SINGLE_OR_COLLECTION' ? '?' : ''
  return `${props.template.type.name}${suffix}`
})
const stacked = computed(() => {
  if (props.kind === 'output' || connected.value || !props.template.stateful) {
    return false
  }
  return (
    props.template.ui === 'textarea' ||
    props.template.ui === 'slider' ||
    props.template.type.name === 'Json' ||
    props.template.type.name === 'Image' ||
    props.template.type.name === 'File' ||
    Boolean(resolveFieldWidget(props.template.type.name, ctx.fieldWidgets.value, ctx.fieldTypes.value))
  )
})
const fieldTip = computed(() => {
  const parts = [typeLabel.value]
  if (props.template.description) {
    parts.push(props.template.description)
  }
  if (error.value) {
    parts.push(error.value)
  }
  return parts.join(' · ')
})
</script>

<template>
  <div
    class="cici-field"
    :class="[
      `is-${kind}`,
      {
        'is-invalid': Boolean(error),
        'is-exposed': exposed,
        'is-connected': connected,
        'is-stacked': stacked,
        'is-inline': !stacked,
      },
    ]"
  >
    <FieldHandle
      v-if="kind === 'input'"
      :id="template.name"
      type="target"
      :color="color"
      :title="`${template.title} · ${typeLabel}`"
    />
    <div class="cici-field__body">
      <div class="cici-field__main">
        <t-tooltip :content="fieldTip" placement="top">
          <span class="cici-field__label" :title="template.description">
            <link-icon v-if="exposed" class="cici-field__link" />
            {{ template.title }}
            <i v-if="template.required && kind === 'input'">*</i>
          </span>
        </t-tooltip>
        <div v-if="kind === 'input' && !ctx.readonly.value" class="cici-field__actions">
          <t-tooltip content="重置为默认值" placement="top">
            <button type="button" class="cici-field__action nodrag" aria-label="重置" @click="ctx.resetField(nodeId, template.name)">
              <refresh-icon />
            </button>
          </t-tooltip>
          <t-tooltip :content="exposed ? '移出表单' : '加入表单'" placement="top">
            <button type="button" class="cici-field__action nodrag" :aria-label="exposed ? '移出表单' : '加入表单'" @click="ctx.toggleExposed(nodeId, template.name)">
              <link-icon />
            </button>
          </t-tooltip>
        </div>
        <FieldInput
          v-if="kind === 'input' && !connected && !stacked"
          :template="template"
          :value="value"
          :invalid="Boolean(error)"
          :disabled="ctx.readonly.value"
          @change="ctx.updateField(nodeId, template.name, $event)"
        />
        <span v-else-if="kind === 'input' && connected" class="cici-field__connected">已连接</span>
      </div>
      <FieldInput
        v-if="kind === 'input' && !connected && stacked"
        :template="template"
        :value="value"
        :invalid="Boolean(error)"
        :disabled="ctx.readonly.value"
        @change="ctx.updateField(nodeId, template.name, $event)"
      />
    </div>
    <FieldHandle
      v-if="kind === 'output'"
      :id="template.name"
      type="source"
      :color="color"
      :title="`${template.title} · ${typeLabel}`"
    />
  </div>
</template>
