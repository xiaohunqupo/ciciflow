<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { parseCsv } from '../../preview/csv'
import { readFileText } from '../../preview/fileValue'

const props = defineProps<{ url: string; expanded?: boolean }>()
const rows = ref<string[][]>([])
const error = ref('')

onMounted(async () => {
  try {
    rows.value = parseCsv(await readFileText(props.url), props.expanded ? 500 : 50)
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err)
  }
})
</script>

<template>
  <p v-if="error" class="cici-preview__empty">{{ error }}</p>
  <div v-else class="cici-table-preview nodrag nowheel">
    <table>
      <tr v-for="(row, rowIndex) in rows" :key="rowIndex">
        <td v-for="(cell, cellIndex) in row" :key="cellIndex">{{ cell }}</td>
      </tr>
    </table>
  </div>
</template>
