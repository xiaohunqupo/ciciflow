<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { ChevronDownIcon, ChevronRightIcon, SearchIcon } from 'tdesign-icons-vue-next'
import { Empty as TEmpty, Input as TInput } from 'tdesign-vue-next'
import type { NodeTemplate } from '../../types/node'

const props = defineProps<{
  open: boolean
  templates: NodeTemplate[]
  queryFilter?: (template: NodeTemplate) => boolean
  hint?: string
}>()

const emit = defineEmits<{
  pick: [template: NodeTemplate]
  close: []
}>()

const query = ref('')
const panel = ref<HTMLElement | null>(null)
const collapsed = ref<Record<string, boolean>>({})
const active = ref(0)

const words = computed(() => query.value.trim().toLowerCase().split(/\s+/).filter(Boolean))

function haystack(template: NodeTemplate): string {
  return [template.title, template.type, template.category, template.description, ...template.tags].join(' ').toLowerCase()
}

function rank(template: NodeTemplate): number {
  const title = template.title.toLowerCase()
  const first = words.value[0] ?? ''
  if (first && title === first) {
    return 0
  }
  if (first && title.startsWith(first)) {
    return 1
  }
  return 2
}

const filtered = computed(() =>
  props.templates.filter((template) => {
    if (props.queryFilter && !props.queryFilter(template)) {
      return false
    }
    const text = haystack(template)
    return words.value.every((word) => text.includes(word))
  }),
)

const grouped = computed(() => {
  const groups = new Map<string, NodeTemplate[]>()
  for (const template of filtered.value) {
    const list = groups.get(template.category) ?? []
    list.push(template)
    groups.set(template.category, list)
  }
  return [...groups.entries()].map(([category, items]) => [
    category,
    items.slice().sort((left, right) => rank(left) - rank(right) || left.title.localeCompare(right.title)),
  ]) as Array<[string, NodeTemplate[]]>
})

const searching = computed(() => words.value.length > 0)

const visible = computed(() =>
  grouped.value.flatMap(([category, items]) => (searching.value || !collapsed.value[category] ? items : [])),
)

watch(
  () => props.open,
  async (open) => {
    if (!open) {
      return
    }
    query.value = ''
    collapsed.value = {}
    active.value = 0
    await nextTick()
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
    panel.value?.querySelector('input')?.focus({ preventScroll: true })
  },
)

watch(visible, (items) => {
  if (active.value >= items.length) {
    active.value = Math.max(0, items.length - 1)
  }
})

function isExpanded(category: string): boolean {
  return searching.value || !collapsed.value[category]
}

function toggleCategory(category: string) {
  if (searching.value) {
    return
  }
  collapsed.value = { ...collapsed.value, [category]: !collapsed.value[category] }
}

function pick(template: NodeTemplate) {
  emit('pick', template)
}

function move(step: number) {
  if (!visible.value.length) {
    return
  }
  active.value = (active.value + step + visible.value.length) % visible.value.length
}

function onFocusOut(event: FocusEvent) {
  const next = event.relatedTarget
  if (next instanceof Node && panel.value?.contains(next)) {
    return
  }
  requestAnimationFrame(() => {
    if (!props.open || panel.value?.contains(document.activeElement)) {
      return
    }
    emit('close')
  })
}

function onKey(event: KeyboardEvent) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    move(1)
    return
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    move(-1)
    return
  }
  if (event.key === 'Enter') {
    event.preventDefault()
    const template = visible.value[active.value]
    if (template) {
      pick(template)
    }
    return
  }
  if (event.key === 'Escape') {
    event.preventDefault()
    emit('close')
  }
}
</script>

<template>
  <div v-if="open" class="cici-picker" @mousedown.self="emit('close')">
    <div
      ref="panel"
      class="cici-picker__panel"
      role="dialog"
      aria-label="添加节点"
      @keydown="onKey"
      @focusout="onFocusOut"
    >
      <t-input
        v-model="query"
        placeholder="搜索节点"
        clearable
      >
        <template #prefix-icon><search-icon /></template>
      </t-input>
      <p v-if="hint" class="cici-picker__hint">{{ hint }}</p>
      <div class="cici-picker__body">
        <section v-for="[category, items] in grouped" :key="category" class="cici-picker__group">
          <button type="button" class="cici-picker__category" @click="toggleCategory(category)">
            <chevron-down-icon v-if="isExpanded(category)" />
            <chevron-right-icon v-else />
            <span>{{ category }}</span>
            <em>{{ items.length }}</em>
          </button>
          <button
            v-for="item in isExpanded(category) ? items : []"
            :key="item.type"
            type="button"
            class="cici-picker__item"
            :class="{ 'is-active': visible[active]?.type === item.type }"
            @mouseenter="active = visible.findIndex((entry) => entry.type === item.type)"
            @click="pick(item)"
          >
            <strong>{{ item.title }}</strong>
            <p>{{ item.description }}</p>
          </button>
        </section>
        <t-empty v-if="!filtered.length" description="没有匹配的节点" />
      </div>
    </div>
  </div>
</template>
