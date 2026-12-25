<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { shallowRef, watchEffect } from 'vue'
import {
  Empty as TEmpty,
  List as TList,
  ListItem as TListItem,
  ListItemMeta as TListItemMeta,
} from 'tdesign-vue-next'
import { useCiciContext } from '../../composables/context'
import type { FieldTemplate } from '../../types/field'
import type { CiciNode } from '../../types/node'
import FieldInput from '../fields/FieldInput.vue'

const ctx = useCiciContext()

const emit = defineEmits<{
  focus: [nodeId: string]
}>()

type FormRow = {
  node: CiciNode
  template: FieldTemplate
  value: unknown
}

const rows = shallowRef<FormRow[]>([])

function buildRows(): FormRow[] {
  return ctx.exposedFields.value
    .map((item) => {
      const node = ctx.nodes.value.find((entry) => entry.id === item.nodeId)
      const resolved = node ? ctx.resolveNodeTemplate(node) : undefined
      const template = resolved ? ctx.displayTemplate(resolved).inputs[item.fieldName] : undefined
      return node && template
        ? {
            node,
            template,
            value: node.data.inputs[item.fieldName]?.value,
          }
        : null
    })
    .filter((item): item is FormRow => Boolean(item))
}

function sameRows(previous: FormRow[], next: FormRow[]) {
  return (
    previous.length === next.length &&
    previous.every((row, index) => {
      const candidate = next[index]
      return (
        row.node.id === candidate.node.id &&
        row.node.selected === candidate.node.selected &&
        row.node.data === candidate.node.data &&
        row.template === candidate.template &&
        row.value === candidate.value
      )
    })
  )
}

watchEffect(() => {
  const next = buildRows()
  if (!sameRows(rows.value, next)) {
    rows.value = next
  }
})
</script>

<template>
  <div class="cici-form">
    <t-empty v-if="!rows.length" description="还没有加入表单的字段" />
    <t-list v-else size="small">
      <t-list-item
        v-for="row in rows"
        :key="`${row.node.id}-${row.template.name}`"
        :class="{ 'is-active': row.node.selected }"
        @click="emit('focus', row.node.id)"
      >
        <t-list-item-meta :title="`${ctx.displayNodeTitle(row.node)} / ${row.template.title}`">
          <template #description>
            <FieldInput
              :template="row.template"
              :value="row.value"
              :disabled="ctx.readonly.value || ctx.isConnected(row.node.id, row.template.name)"
              :invalid="Boolean(ctx.fieldError(row.node.id, row.template.name))"
              @change="ctx.updateField(row.node.id, row.template.name, $event)"
            />
          </template>
        </t-list-item-meta>
      </t-list-item>
    </t-list>
  </div>
</template>
