<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { SearchIcon } from 'tdesign-icons-vue-next'
import { Dialog as TDialog, Empty as TEmpty, Input as TInput, List as TList, ListItem as TListItem } from 'tdesign-vue-next'
import type { NodeTemplate } from '../../types/node'

const props = defineProps<{
  open: boolean
  templates: NodeTemplate[]
  queryFilter?: (template: NodeTemplate) => boolean
}>()

const emit = defineEmits<{
  pick: [template: NodeTemplate]
  close: []
}>()

const query = ref('')
const input = ref<{ focus: () => void } | null>(null)

const filtered = computed(() => {
  const words = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return props.templates.filter((template) => {
    if (props.queryFilter && !props.queryFilter(template)) {
      return false
    }
    const haystack = [template.title, template.type, template.category, template.description, ...template.tags]
      .join(' ')
      .toLowerCase()
    return words.every((word) => haystack.includes(word))
  })
})

const grouped = computed(() => {
  const groups = new Map<string, NodeTemplate[]>()
  for (const template of filtered.value) {
    const list = groups.get(template.category) ?? []
    list.push(template)
    groups.set(template.category, list)
  }
  return [...groups.entries()]
})

watch(
  () => props.open,
  async (open) => {
    if (open) {
      query.value = ''
      await nextTick()
      input.value?.focus()
    }
  },
)

function onVisibleChange(visible: boolean) {
  if (!visible) {
    emit('close')
  }
}

function onOpened() {
  input.value?.focus()
}
</script>

<template>
  <t-dialog
    :visible="open"
    header="添加节点"
    :footer="false"
    width="520px"
    placement="center"
    dialog-class-name="cici-picker-dialog"
    destroy-on-close
    @opened="onOpened"
    @update:visible="onVisibleChange"
  >
    <t-input
      ref="input"
      v-model="query"
      autofocus
      placeholder="搜索节点"
      clearable
      @enter="filtered[0] && emit('pick', filtered[0])"
      @keydown.esc.stop="emit('close')"
    >
      <template #prefix-icon><search-icon /></template>
    </t-input>
    <div class="cici-picker__body">
      <div v-for="[category, items] in grouped" :key="category" class="cici-picker__group">
        <div class="cici-picker__category">{{ category }}</div>
        <t-list split>
          <t-list-item v-for="item in items" :key="item.type" class="cici-picker__item" @click="emit('pick', item)">
            <div>
              <strong>{{ item.title }}</strong>
              <p>{{ item.description }}</p>
            </div>
          </t-list-item>
        </t-list>
      </div>
      <t-empty v-if="!filtered.length" description="没有匹配的节点" />
    </div>
  </t-dialog>
</template>
