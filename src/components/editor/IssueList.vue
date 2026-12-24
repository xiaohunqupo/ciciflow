<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed } from 'vue'
import { Alert as TAlert, List as TList, ListItem as TListItem } from 'tdesign-vue-next'
import { useCiciContext } from '../../composables/context'
import type { GraphIssue } from '../../types/node'

defineProps<{
  issues: GraphIssue[]
  warnings: string[]
}>()

const emit = defineEmits<{
  focus: [issue: GraphIssue]
}>()

const ctx = useCiciContext()

const selectedIds = computed(() => new Set(ctx.nodes.value.filter((node) => node.selected).map((node) => node.id)))
</script>

<template>
  <div class="cici-issues">
    <t-alert v-if="!issues.length && !warnings.length" theme="success" message="当前没有问题" />
    <t-list v-else size="small">
      <t-list-item
        v-for="issue in issues"
        :key="issue.id"
        :class="{ 'is-active': Boolean(issue.nodeId && selectedIds.has(issue.nodeId)) }"
        @click="emit('focus', issue)"
      >
        {{ issue.message }}
      </t-list-item>
      <t-list-item
        v-for="warning in warnings"
        :key="`warning:${warning}`"
        class="cici-issues__warning"
      >
        {{ warning }}
      </t-list-item>
    </t-list>
  </div>
</template>
