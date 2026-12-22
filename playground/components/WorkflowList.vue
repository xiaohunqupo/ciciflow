<script setup lang="ts">
import { AddIcon, ClearIcon, DeleteIcon, Edit1Icon, FileIcon, FolderOpenIcon } from 'tdesign-icons-vue-next'
import { DialogPlugin, MessagePlugin } from 'tdesign-vue-next'
import { useRouter } from 'vue-router'
import DropZone from './DropZone.vue'
import { useI18n } from '../i18n'
import type { StudioFile } from '../store'

const props = defineProps<{
  files: StudioFile[]
  activeId: string | null
}>()

const emit = defineEmits<{
  select: [id: string]
  files: [File[]]
  create: []
  samples: []
  remove: [id: string]
  clear: []
}>()

const { t, locale } = useI18n()
const router = useRouter()

function formatTime(ts: number): string {
  return new Date(ts).toLocaleString(locale.value === 'zh' ? 'zh-CN' : 'en-US')
}

function openEdit(id: string): void {
  void router.push({ name: 'edit', params: { id } })
}

function onRemove(file: StudioFile): void {
  const dialog = DialogPlugin.confirm({
    header: t('browse.removeHeader'),
    body: t('browse.removeBody', { name: file.name }),
    confirmBtn: t('browse.removeConfirm'),
    cancelBtn: t('app.cancel'),
    theme: 'danger',
    onConfirm: () => {
      emit('remove', file.id)
      MessagePlugin.success(t('browse.removed'))
      dialog.destroy()
    },
  })
}

function onClear(): void {
  if (!props.files.length) {
    return
  }
  const dialog = DialogPlugin.confirm({
    header: t('browse.clearHeader'),
    body: t('browse.clearBody', { n: props.files.length }),
    confirmBtn: t('browse.clearConfirm'),
    cancelBtn: t('app.cancel'),
    theme: 'danger',
    onConfirm: () => {
      emit('clear')
      MessagePlugin.success(t('browse.cleared'))
      dialog.destroy()
    },
  })
}
</script>

<template>
  <aside class="workflow-list">
    <div class="panel-head">
      <span class="panel-title">
        {{ t('browse.files') }}
        <t-tag size="small" variant="light">{{ files.length }}</t-tag>
      </span>
      <div class="panel-head-actions">
        <t-tooltip :content="t('browse.createTooltip')">
          <t-button size="small" variant="text" theme="primary" @click="emit('create')">
            <template #icon><AddIcon /></template>
            {{ t('browse.create') }}
          </t-button>
        </t-tooltip>
        <t-tooltip :content="t('browse.clearTooltip')">
          <t-button size="small" variant="text" theme="danger" :disabled="!files.length" @click="onClear">
            <template #icon><ClearIcon /></template>
            {{ t('browse.clear') }}
          </t-button>
        </t-tooltip>
      </div>
    </div>

    <div class="add-row">
      <DropZone compact @files="emit('files', $event)" />
      <t-button size="small" theme="primary" variant="text" @click="emit('samples')">
        <template #icon><FolderOpenIcon /></template>
        {{ t('browse.fetchSamples') }}
      </t-button>
    </div>

    <div class="list-scroll">
      <button
        v-for="file in files"
        :key="file.id"
        type="button"
        class="file-row"
        :class="{ 'is-active': file.id === activeId }"
        :title="t('browse.dblClickToEdit')"
        @click="emit('select', file.id)"
        @dblclick="openEdit(file.id)"
      >
        <FileIcon class="file-icon" />
        <span class="file-body">
          <span class="file-name">{{ file.name }}</span>
          <span class="file-time">{{ formatTime(file.updatedAt) }}</span>
        </span>
        <span class="file-actions" @click.stop @dblclick.stop>
          <t-tooltip :content="t('browse.edit')">
            <t-button shape="square" variant="text" size="small" @click="openEdit(file.id)">
              <template #icon><Edit1Icon /></template>
            </t-button>
          </t-tooltip>
          <t-tooltip :content="t('browse.remove')">
            <t-button shape="square" variant="text" size="small" theme="danger" @click="onRemove(file)">
              <template #icon><DeleteIcon /></template>
            </t-button>
          </t-tooltip>
        </span>
      </button>
    </div>
  </aside>
</template>

<style scoped>
.workflow-list {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: var(--td-bg-color-container);
  border-right: 1px solid var(--td-component-border);
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 12px 6px;
}

.panel-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
}

.panel-head-actions {
  display: flex;
  align-items: center;
}

.add-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 0 12px 8px;
}

.list-scroll {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 4px 8px 12px;
}

.file-row {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  margin: 0 0 4px;
  padding: 8px;
  border: 0;
  border-radius: var(--td-radius-default);
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.file-row:hover,
.file-row.is-active {
  background: var(--td-bg-color-container-hover);
}

.file-row.is-active {
  outline: 1px solid var(--td-brand-color-light);
}

.file-icon {
  flex: none;
  color: var(--td-text-color-secondary);
}

.file-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.file-name {
  overflow: hidden;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-time {
  color: var(--td-text-color-placeholder);
  font-size: 11px;
}

.file-actions {
  display: none;
  flex: none;
}

.file-row:hover .file-actions,
.file-row.is-active .file-actions {
  display: inline-flex;
}
</style>
