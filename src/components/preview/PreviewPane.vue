<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Dialog as TDialog } from 'tdesign-vue-next'
import { detectPreviewKind, resolveFileValue } from '../../preview/fileValue'
import { matchPreviewRenderer, mergePreviewRenderers } from '../../preview/renderers'
import { getPreviewThumbnail } from '../../preview/thumbnail'
import type { PreviewRenderer } from '../../types/preview'

defineOptions({ name: 'PreviewPane' })

const props = withDefaults(
  defineProps<{
    value: unknown
    renderers?: PreviewRenderer[]
    compact?: boolean
  }>(),
  {
    compact: false,
  },
)

const loading = ref(false)
const error = ref('')
const ready = ref(false)
const active = ref<PreviewRenderer | null>(null)
const dialogOpen = ref(false)
const thumbnail = ref('')
let generation = 0

const file = computed(() => resolveFileValue(props.value))
const kind = computed(() => detectPreviewKind(props.value))
const kindLabel = computed(() => {
  const labels: Record<string, string> = {
    image: '图片',
    audio: '音频',
    video: '视频',
    pdf: 'PDF',
    docx: 'Word',
    xlsx: 'Excel',
    csv: 'CSV',
    json: 'JSON',
    text: '文本',
    file: '文件',
    unknown: '预览',
  }
  return labels[kind.value] ?? '预览'
})
const title = computed(() => file.value?.name || kindLabel.value)
const canOpen = computed(() => props.value != null && props.value !== '')

const componentProps = computed(() => {
  if (active.value?.id === 'text' || active.value?.id === 'json') {
    return file.value ? { url: file.value.url, value: props.value } : { value: props.value }
  }
  if (active.value?.id === 'file') {
    return { file: file.value, reason: error.value || undefined }
  }
  if (file.value) {
    return { url: file.value.url, name: file.value.name, expanded: true }
  }
  return { value: props.value, expanded: true }
})

watch(
  () => [props.value, props.compact] as const,
  async () => {
    if (!props.compact) {
      return
    }
    const current = ++generation
    thumbnail.value = ''
    error.value = ''
    if (props.value == null || props.value === '') {
      loading.value = false
      return
    }
    loading.value = true
    try {
      const next = await getPreviewThumbnail(props.value)
      if (current !== generation) {
        return
      }
      thumbnail.value = next ?? ''
    } finally {
      if (current === generation) {
        loading.value = false
      }
    }
  },
  { immediate: true },
)

watch(
  () => [props.value, props.renderers, props.compact] as const,
  async () => {
    if (props.compact) {
      return
    }
    const current = ++generation
    error.value = ''
    ready.value = false
    active.value = null
    if (props.value == null || props.value === '') {
      return
    }
    const renderer = matchPreviewRenderer(props.value, mergePreviewRenderers(props.renderers))
    if (!renderer) {
      active.value = mergePreviewRenderers(props.renderers).find((item) => item.id === 'text') ?? null
      ready.value = Boolean(active.value)
      return
    }
    active.value = renderer
    if (!renderer.load) {
      ready.value = true
      return
    }
    loading.value = true
    try {
      await renderer.load()
      if (current !== generation) {
        return
      }
      ready.value = true
    } catch (err) {
      if (current !== generation) {
        return
      }
      error.value = err instanceof Error ? err.message : String(err)
      active.value = mergePreviewRenderers(props.renderers).find((item) => item.id === 'file') ?? renderer
      ready.value = Boolean(file.value)
    } finally {
      if (current === generation) {
        loading.value = false
      }
    }
  },
  { immediate: true },
)

function openDialog() {
  if (!props.compact || !canOpen.value) {
    return
  }
  dialogOpen.value = true
}

function onVisibleChange(visible: boolean) {
  dialogOpen.value = visible
}
</script>

<template>
  <p v-if="value == null || value === ''" class="cici-preview__empty">运行后显示输出</p>
  <template v-else-if="compact">
    <button type="button" class="cici-preview-thumb nodrag nowheel" @click.stop="openDialog">
      <img v-if="thumbnail" class="cici-image-preview" :src="thumbnail" :alt="title" />
      <p v-else-if="loading" class="cici-preview__empty">正在生成预览…</p>
      <div v-else class="cici-file-fallback">
        <div>{{ title }}</div>
        <div v-if="title !== kindLabel" class="cici-file-fallback__meta">{{ kindLabel }}</div>
      </div>
      <span class="cici-preview-thumb__hint">点击查看</span>
    </button>
    <t-dialog
      :visible="dialogOpen"
      :header="title"
      :footer="false"
      width="860px"
      placement="center"
      dialog-class-name="cici-preview-dialog"
      destroy-on-close
      attach="body"
      @update:visible="onVisibleChange"
    >
      <PreviewPane v-if="dialogOpen" :value="value" :renderers="renderers" />
    </t-dialog>
  </template>
  <div v-else class="cici-preview-full">
    <p v-if="loading" class="cici-preview__empty">正在加载预览…</p>
    <component :is="active.component" v-else-if="ready && active" v-bind="componentProps" />
    <p v-else class="cici-preview__empty">{{ error || `暂不支持预览 ${kind}` }}</p>
  </div>
</template>
