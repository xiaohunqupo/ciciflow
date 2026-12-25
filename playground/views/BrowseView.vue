<script setup lang="ts">
import { computed, ref } from 'vue'
import { AddIcon, FolderOpenIcon } from 'tdesign-icons-vue-next'
import { MessagePlugin } from 'tdesign-vue-next'
import { CiciFlow, demoTemplates } from 'ciciflow'
import DropZone from '../components/DropZone.vue'
import StudioHeader from '../components/StudioHeader.vue'
import WorkflowList from '../components/WorkflowList.vue'
import { useI18n } from '../i18n'
import { useLibrary } from '../store'
import { useRouter } from 'vue-router'

const { t, locale } = useI18n()
const router = useRouter()
const store = useLibrary()
const { files, activeId, activeFile, isEmpty } = store
const dragOver = ref(false)

const previewKey = computed(() => activeFile.value?.id ?? 'empty')

async function onFiles(list: File[]): Promise<void> {
  const jsonFiles = list.filter((file) => file.name.toLowerCase().endsWith('.json'))
  if (!jsonFiles.length) {
    MessagePlugin.warning(t('browse.noJson'))
    return
  }
  try {
    const added = await store.importFiles(jsonFiles)
    MessagePlugin.success(t('browse.filesAdded', { n: added }))
  } catch (error) {
    MessagePlugin.error(error instanceof Error ? error.message : String(error))
  }
}

function createFile(): void {
  const file = store.createEmpty()
  MessagePlugin.success(t('browse.fileCreated', { name: file.name }))
  void router.push({ name: 'edit', params: { id: file.id } })
}

function loadSamples(): void {
  const added = store.loadSamples()
  MessagePlugin.success(t('browse.samplesLoaded', { n: added }))
}

function onDrop(event: DragEvent): void {
  dragOver.value = false
  const files = [...(event.dataTransfer?.files ?? [])]
  if (files.length) {
    void onFiles(files)
  }
}

function openEdit(): void {
  if (!activeFile.value) {
    return
  }
  void router.push({ name: 'edit', params: { id: activeFile.value.id } })
}
</script>

<template>
  <div class="studio-page">
    <StudioHeader />
    <div
      class="browse-workspace"
      :class="{ 'is-empty': isEmpty, 'drag-over': dragOver }"
      @dragenter.prevent="dragOver = true"
      @dragover.prevent="dragOver = true"
      @dragleave.prevent="dragOver = false"
      @drop.prevent="onDrop"
    >
      <WorkflowList
        v-if="!isEmpty"
        :files="files"
        :active-id="activeId"
        @select="store.select"
        @files="onFiles"
        @create="createFile"
        @samples="loadSamples"
        @remove="store.remove"
        @clear="store.clearAll"
      />
      <main class="browse-viewport">
        <div v-if="dragOver" class="drop-mask">{{ t('browse.dropToAdd') }}</div>
        <div v-if="isEmpty" class="empty-stage">
          <DropZone @files="onFiles" />
          <div class="empty-extra">
            <t-button theme="primary" variant="outline" @click="createFile">
              <template #icon><AddIcon /></template>
              {{ t('browse.create') }}
            </t-button>
            <t-button theme="primary" variant="text" @click="loadSamples">
              <template #icon><FolderOpenIcon /></template>
              {{ t('browse.fetchSamples') }}
            </t-button>
          </div>
        </div>
        <div v-else-if="!activeFile" class="viewport-empty">
          <t-empty :title="t('browse.selectToPreview')" />
        </div>
        <template v-else>
          <CiciFlow
            :key="previewKey"
            readonly
            hide-brand
            :workflow="activeFile.workflow"
            :templates="demoTemplates"
            :workflow-name="activeFile.name"
            :locale="locale"
          />
          <t-button class="preview-edit" theme="primary" @click="openEdit">
            {{ t('browse.edit') }}
          </t-button>
        </template>
      </main>
    </div>
  </div>
</template>
