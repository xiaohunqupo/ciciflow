<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { loadExcelJs } from '../../preview/loaders'
import { readFileBuffer } from '../../preview/fileValue'

const props = defineProps<{ url: string }>()
const rows = ref<string[][]>([])
const error = ref('')

onMounted(async () => {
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
      if (rowNumber > 50) {
        return
      }
      const values = Array.isArray(row.values) ? row.values.slice(1) : []
      next.push(values.map((cell) => (cell == null ? '' : String(cell))))
    })
    rows.value = next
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
