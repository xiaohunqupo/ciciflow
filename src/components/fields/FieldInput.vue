<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useCiciContext } from '../../composables/context'
import { resolveFieldWidget } from '../../core/fieldWidgets'
import { asFileValue, mimeFromName, mimeFromUrl } from '../../preview/fileValue'
import type { FileValue } from '../../types/file'
import PreviewPane from '../preview/PreviewPane.vue'
import {
  Button as TButton,
  ColorPicker as TColorPicker,
  Input as TInput,
  InputNumber as TInputNumber,
  Select as TSelect,
  Slider as TSlider,
  Switch as TSwitch,
  Textarea as TTextarea,
} from 'tdesign-vue-next'
import type { FieldTemplate } from '../../types/field'

const props = defineProps<{
  template: FieldTemplate
  value: unknown
  disabled?: boolean
  invalid?: boolean
}>()

const emit = defineEmits<{
  change: [value: unknown]
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const ctx = useCiciContext()
const widget = computed(() =>
  resolveFieldWidget(props.template.type.name, ctx.fieldWidgets.value, ctx.fieldTypes.value),
)

const imageUrl = computed(() => asFileValue(props.value)?.url ?? (typeof props.value === 'string' ? props.value : ''))
const previewValue = computed(() => (imageUrl.value ? props.value : null))

const selectOptions = computed(() =>
  (props.template.constraints?.choices ?? []).map((choice) => ({
    label: props.template.constraints?.choiceLabels?.[choice] ?? choice,
    value: choice,
  })),
)

const status = computed(() => (props.invalid ? 'error' : 'default'))

function onNumberChange(value: number | string | undefined) {
  if (value === undefined || value === '') {
    emit('change', undefined)
    return
  }
  const parsed = typeof value === 'number' ? value : Number(value)
  emit('change', Number.isNaN(parsed) ? value : parsed)
}

function onSliderChange(value: number | number[]) {
  emit('change', Array.isArray(value) ? value[0] : value)
}

function onFile(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) {
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    const url = String(reader.result ?? '')
    emit('change', {
      url,
      name: file.name,
      mime: file.type || mimeFromName(file.name),
      size: file.size,
    } satisfies FileValue)
  }
  reader.readAsDataURL(file)
}

function onFileUrl(url: string) {
  const current = asFileValue(props.value)
  const urlChanged = current?.url !== url
  emit('change', {
    url,
    name: urlChanged ? undefined : current?.name,
    mime: urlChanged ? mimeFromUrl(url) : current?.mime || mimeFromUrl(url),
    size: urlChanged ? undefined : current?.size,
  } satisfies FileValue)
}
</script>

<template>
  <div class="cici-field-input nodrag nowheel" :class="{ 'is-invalid': invalid, 'is-disabled': disabled }">
    <component
      :is="widget"
      v-if="widget"
      :template="template"
      :value="value"
      :disabled="disabled"
      :invalid="invalid"
      @change="emit('change', $event)"
    />
    <t-textarea
      v-else-if="template.type.name === 'String' && template.ui === 'textarea'"
      :disabled="disabled"
      :status="status"
      :value="value == null ? '' : String(value)"
      :autosize="{ minRows: 2, maxRows: 6 }"
      @change="emit('change', $event)"
    />
    <t-select
      v-else-if="template.type.name === 'Enum' || template.ui === 'dropdown'"
      size="small"
      :disabled="disabled"
      :status="status"
      :value="value == null ? '' : String(value)"
      :options="selectOptions"
      placeholder="请选择"
      clearable
      @change="emit('change', $event ?? '')"
    />
    <t-switch
      v-else-if="template.type.name === 'Boolean'"
      size="small"
      :disabled="disabled"
      :value="Boolean(value)"
      @change="emit('change', $event)"
    />
    <div v-else-if="template.type.name === 'Integer' || template.type.name === 'Float'" class="cici-number">
      <t-input-number
        size="small"
        theme="normal"
        :disabled="disabled"
        :status="status"
        :min="template.constraints?.min"
        :max="template.constraints?.max"
        :step="template.constraints?.step ?? (template.type.name === 'Integer' ? 1 : 0.1)"
        :decimal-places="template.type.name === 'Integer' ? 0 : undefined"
        :value="typeof value === 'number' ? value : undefined"
        @change="onNumberChange"
      />
      <t-slider
        v-if="template.ui === 'slider'"
        :disabled="disabled"
        :min="template.constraints?.min ?? 0"
        :max="template.constraints?.max ?? 100"
        :step="template.constraints?.step ?? 1"
        :value="typeof value === 'number' ? value : 0"
        @change="onSliderChange"
      />
    </div>
    <t-color-picker
      v-else-if="template.type.name === 'Color'"
      size="small"
      format="HEX"
      :disabled="disabled"
      :color-modes="['monochrome']"
      :show-primary-color-preview="false"
      :value="typeof value === 'string' && value ? value : '#000000'"
      @change="emit('change', $event)"
    />
    <div v-else-if="template.type.name === 'Image'" class="cici-image-field">
      <t-input
        size="small"
        placeholder="图片 URL"
        :disabled="disabled"
        :status="status"
        :value="imageUrl"
        @change="onFileUrl(String($event ?? ''))"
      />
      <t-button size="small" variant="outline" :disabled="disabled" @click="fileInput?.click()">选择图片</t-button>
      <input ref="fileInput" type="file" accept="image/*" hidden @change="onFile" />
      <PreviewPane v-if="previewValue" compact :value="previewValue" :renderers="ctx.previewRenderers.value" />
    </div>
    <div v-else-if="template.type.name === 'File'" class="cici-image-field">
      <t-input
        size="small"
        placeholder="文件 URL"
        :disabled="disabled"
        :status="status"
        :value="imageUrl"
        @change="onFileUrl(String($event ?? ''))"
      />
      <t-button size="small" variant="outline" :disabled="disabled" @click="fileInput?.click()">选择文件</t-button>
      <input ref="fileInput" type="file" hidden @change="onFile" />
      <PreviewPane v-if="previewValue" compact :value="previewValue" :renderers="ctx.previewRenderers.value" />
    </div>
    <t-textarea
      v-else-if="template.type.name === 'Json'"
      :disabled="disabled"
      :status="status"
      :value="typeof value === 'string' ? value : JSON.stringify(value ?? null, null, 2)"
      :autosize="{ minRows: 3, maxRows: 8 }"
      @change="emit('change', $event)"
    />
    <t-input
      v-else-if="template.stateful"
      size="small"
      :disabled="disabled"
      :status="status"
      :value="value == null ? '' : String(value)"
      @change="emit('change', $event)"
    />
    <span v-else class="cici-stateless">仅连线</span>
  </div>
</template>
