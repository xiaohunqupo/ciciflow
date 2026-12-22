<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { asFileValue, readFileText } from '../../preview/fileValue'

const props = defineProps<{ value?: unknown; url?: string }>()
const loaded = ref('')
const error = ref('')

const sourceUrl = computed(() => props.url || asFileValue(props.value)?.url || '')

watch(
  sourceUrl,
  async (url) => {
    loaded.value = ''
    error.value = ''
    if (!url) {
      return
    }
    try {
      loaded.value = await readFileText(url)
    } catch (err) {
      error.value = err instanceof Error ? err.message : String(err)
    }
  },
  { immediate: true },
)

const text = computed(() => {
  if (error.value) {
    return error.value
  }
  if (sourceUrl.value) {
    return loaded.value
  }
  if (props.value == null) {
    return ''
  }
  return typeof props.value === 'string' ? props.value : JSON.stringify(props.value, null, 2)
})
</script>

<template>
  <pre class="cici-preview__text">{{ text }}</pre>
</template>
