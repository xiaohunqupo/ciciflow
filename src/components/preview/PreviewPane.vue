<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { asFileValue, detectPreviewKind } from '../../preview/fileValue'
import { matchPreviewRenderer, mergePreviewRenderers } from '../../preview/renderers'
import type { PreviewRenderer } from '../../types/preview'

const props = defineProps<{
  value: unknown
  renderers?: PreviewRenderer[]
}>()

const loading = ref(false)
const error = ref('')
const ready = ref(false)
const active = ref<PreviewRenderer | null>(null)

const file = computed(() => asFileValue(props.value))
const kind = computed(() => detectPreviewKind(props.value))

const componentProps = computed(() => {
  if (active.value?.id === 'text' || active.value?.id === 'json') {
    return { value: props.value }
  }
  if (active.value?.id === 'file') {
    return { file: file.value, reason: error.value || undefined }
  }
  if (file.value) {
    return { url: file.value.url, name: file.value.name }
  }
  return { value: props.value }
})

watch(
  () => [props.value, props.renderers] as const,
  async () => {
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
      ready.value = true
    } catch (err) {
      error.value = err instanceof Error ? err.message : String(err)
      active.value = mergePreviewRenderers(props.renderers).find((item) => item.id === 'file') ?? renderer
      ready.value = Boolean(file.value)
    } finally {
      loading.value = false
    }
  },
  { immediate: true },
)
</script>

<template>
  <p v-if="value == null || value === ''" class="cici-preview__empty">运行后显示输出</p>
  <p v-else-if="loading" class="cici-preview__empty">正在加载预览…</p>
  <component :is="active.component" v-else-if="ready && active" v-bind="componentProps" />
  <p v-else class="cici-preview__empty">{{ error || `暂不支持预览 ${kind}` }}</p>
</template>
