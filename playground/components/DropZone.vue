<script setup lang="ts">
import { computed, ref } from 'vue'
import { FileAddIcon, UploadIcon } from 'tdesign-icons-vue-next'
import type { UploadFile } from 'tdesign-vue-next'
import { useI18n } from '../i18n'

const props = withDefaults(
  defineProps<{
    compact?: boolean
  }>(),
  { compact: false },
)

const emit = defineEmits<{
  files: [File[]]
}>()

const { t } = useI18n()
const uploadFiles = ref<UploadFile[]>([])
const uploadRef = ref<{ triggerUpload?: () => void } | null>(null)

const title = computed(() => (props.compact ? t('browse.dropCompact') : t('browse.openTitle')))

function onSelectChange(files: File[]): void {
  if (!files.length) {
    return
  }
  emit('files', files)
  uploadFiles.value = []
}
</script>

<template>
  <t-upload
    ref="uploadRef"
    v-model="uploadFiles"
    class="dropzone-upload"
    :class="{ compact }"
    theme="custom"
    :draggable="true"
    :auto-upload="false"
    :multiple="true"
    accept=".json,application/json"
    :show-upload-progress="false"
    @select-change="onSelectChange"
  >
    <template #dragContent>
      <div class="drag-content" :class="{ compact }">
        <template v-if="!compact">
          <UploadIcon class="drag-icon" size="40px" />
          <div class="text">
            <div class="title">{{ title }}</div>
            <div class="hint">{{ t('browse.dropHint') }}</div>
          </div>
          <div class="actions" @click.stop>
            <t-button theme="primary" @click="uploadRef?.triggerUpload?.()">
              {{ t('browse.chooseFiles') }}
            </t-button>
          </div>
        </template>
        <template v-else>
          <div class="compact-head">
            <FileAddIcon class="drag-icon" size="20px" />
            <div class="title">{{ title }}</div>
          </div>
          <div class="compact-actions" @click.stop>
            <t-button size="small" theme="primary" variant="text" @click="uploadRef?.triggerUpload?.()">
              {{ t('browse.chooseFiles') }}
            </t-button>
          </div>
        </template>
      </div>
    </template>
  </t-upload>
</template>

<style scoped>
.dropzone-upload {
  width: min(520px, 92%);
}

.dropzone-upload.compact {
  width: 100%;
}

.dropzone-upload :deep(.t-upload__dragger) {
  width: 100%;
  height: auto;
  min-height: 220px;
  padding: 28px 20px;
  overflow: visible;
}

.dropzone-upload.compact :deep(.t-upload__dragger) {
  min-height: 64px;
  padding: 8px 10px;
}

.drag-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  width: 100%;
  text-align: center;
}

.drag-content.compact {
  gap: 8px;
}

.drag-icon {
  color: var(--td-brand-color);
}

.title {
  font-size: 15px;
  font-weight: 600;
}

.hint {
  margin-top: 4px;
  color: var(--td-text-color-secondary);
  font-size: 12px;
}

.actions,
.compact-head,
.compact-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.compact-head .title {
  font-size: 12px;
  font-weight: 500;
}
</style>
