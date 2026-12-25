<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { RollbackIcon } from 'tdesign-icons-vue-next'
import { CiciFlow, demoTemplates, type Workflow } from 'ciciflow'
import StudioHeader from '../components/StudioHeader.vue'
import { useI18n } from '../i18n'
import { useLibrary } from '../store'

const props = defineProps<{
  id: string
}>()

const { t, locale } = useI18n()
const router = useRouter()
const store = useLibrary()
const file = computed(() => store.getFile(props.id))
const workflow = ref<Workflow | undefined>(file.value?.workflow)

watch(
  () => props.id,
  (id) => {
    const next = store.getFile(id)
    workflow.value = next?.workflow
    if (next) {
      store.select(id)
    }
  },
  { immediate: true },
)

watch(workflow, (next) => {
  if (next && file.value) {
    store.saveWorkflow(file.value.id, next)
  }
})

function goBrowse(): void {
  void router.push({ name: 'browse' })
}
</script>

<template>
  <div class="studio-page">
    <StudioHeader :file-name="file?.name">
      <t-button size="small" variant="text" @click="goBrowse">
        <template #icon><RollbackIcon /></template>
        {{ t('app.back') }}
      </t-button>
    </StudioHeader>
    <div v-if="file && workflow" class="edit-body">
      <CiciFlow
        :key="file.id"
        hide-brand
        v-model:workflow="workflow"
        :templates="demoTemplates"
        :workflow-name="file.name"
        :locale="locale"
      />
    </div>
    <div v-else class="edit-missing">
      <t-empty :title="t('edit.missing')" />
      <t-button theme="primary" @click="goBrowse">{{ t('edit.backBrowse') }}</t-button>
    </div>
  </div>
</template>
