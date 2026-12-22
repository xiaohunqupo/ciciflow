<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ value: unknown }>()
const text = computed(() => {
  if (props.value == null) {
    return ''
  }
  return typeof props.value === 'string' ? props.value : JSON.stringify(props.value, null, 2)
})
</script>

<template>
  <pre class="cici-preview__text">{{ text }}</pre>
</template>
