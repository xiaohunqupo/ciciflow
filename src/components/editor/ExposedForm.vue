<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed } from 'vue'
import {
  Empty as TEmpty,
  List as TList,
  ListItem as TListItem,
  ListItemMeta as TListItemMeta,
} from 'tdesign-vue-next'
import { useCiciContext } from '../../composables/context'
import FieldInput from '../fields/FieldInput.vue'

const ctx = useCiciContext()

const emit = defineEmits<{
  focus: [nodeId: string]
}>()

const rows = computed(() =>
  ctx.exposedFields.value
    .map((item) => {
      const node = ctx.nodes.value.find((entry) => entry.id === item.nodeId)
      const template = node ? ctx.resolveNodeTemplate(node)?.inputs[item.fieldName] : undefined
      return node && template
        ? {
            node,
            template,
            value: node.data.inputs[item.fieldName]?.value,
          }
        : null
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item)),
)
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
        <t-list-item-meta :title="`${row.node.data.title} / ${row.template.title}`">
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
