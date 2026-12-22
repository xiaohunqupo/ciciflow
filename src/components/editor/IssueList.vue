<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { Alert as TAlert, Card as TCard, List as TList, ListItem as TListItem } from 'tdesign-vue-next'
import type { GraphIssue } from '../../types/node'

defineProps<{
  issues: GraphIssue[]
  warnings: string[]
}>()

const emit = defineEmits<{
  focus: [issue: GraphIssue]
}>()
</script>

<template>
  <t-card class="cici-issues" title="问题" size="small" :bordered="true">
    <t-alert v-if="!issues.length && !warnings.length" theme="success" message="当前没有问题" />
    <t-list v-else split>
      <t-list-item v-for="issue in issues" :key="issue.id" class="cici-issues__item" @click="emit('focus', issue)">
        {{ issue.message }}
      </t-list-item>
    </t-list>
    <t-alert
      v-for="warning in warnings"
      :key="warning"
      class="cici-issues__warning"
      theme="warning"
      :message="warning"
    />
  </t-card>
</template>
