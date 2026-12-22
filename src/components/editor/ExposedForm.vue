<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed } from 'vue'
import { Card as TCard, Empty as TEmpty, Form as TForm, FormItem as TFormItem } from 'tdesign-vue-next'
import { useCiciContext } from '../../composables/context'
import FieldInput from '../fields/FieldInput.vue'

const ctx = useCiciContext()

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
  <t-card class="cici-form" title="暴露字段" size="small" :bordered="true">
    <t-empty v-if="!rows.length" description="还没有加入表单的字段" />
    <t-form v-else label-align="top">
      <t-form-item v-for="row in rows" :key="`${row.node.id}-${row.template.name}`" :label="`${row.node.data.title} / ${row.template.title}`">
        <FieldInput
          :template="row.template"
          :value="row.value"
          :disabled="ctx.readonly.value || ctx.isConnected(row.node.id, row.template.name)"
          :invalid="Boolean(ctx.fieldError(row.node.id, row.template.name))"
          @change="ctx.updateField(row.node.id, row.template.name, $event)"
        />
      </t-form-item>
    </t-form>
  </t-card>
</template>
