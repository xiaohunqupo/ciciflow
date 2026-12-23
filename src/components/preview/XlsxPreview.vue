<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { ref, watch } from 'vue'
import { loadExcelJs } from '../../preview/loaders'
import { readFileBuffer } from '../../preview/fileValue'

const props = defineProps<{ url: string; expanded?: boolean }>()
const rows = ref<string[][]>([])
const error = ref('')

function cellText(cell: unknown): string {
  if (cell == null) {
    return ''
  }
  if (typeof cell === 'object') {
    if ('text' in cell && (cell as { text?: unknown }).text != null) {
      return String((cell as { text: unknown }).text)
    }
    if ('result' in cell && (cell as { result?: unknown }).result != null) {
      return String((cell as { result: unknown }).result)
    }
    if ('richText' in cell && Array.isArray((cell as { richText?: unknown }).richText)) {
      return (cell as { richText: Array<{ text?: string }> }).richText.map((part) => part.text ?? '').join('')
    }
  }
  return String(cell)
}

watch(
  () => [props.url, props.expanded] as const,
  async () => {
    rows.value = []
    error.value = ''
    if (!props.url) {
      return
    }
    try {
      const ExcelJS = await loadExcelJs()
      const workbook = new ExcelJS.Workbook()
      await workbook.xlsx.load(await readFileBuffer(props.url))
      const sheet = workbook.worksheets[0]
      if (!sheet) {
        return
      }
      const next: string[][] = []
      sheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
        if (rowNumber > (props.expanded ? 500 : 50)) {
          return
        }
        const values = Array.isArray(row.values) ? row.values.slice(1) : []
        next.push(values.map((cell) => cellText(cell)))
      })
      rows.value = next
    } catch (err) {
      error.value = err instanceof Error ? err.message : String(err)
    }
  },
  { immediate: true },
)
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
