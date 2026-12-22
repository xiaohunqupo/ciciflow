import { computed, ref } from 'vue'
import {
  createEmptyWorkflow,
  parseWorkflow,
  TemplateRegistry,
  demoTemplates,
  type Workflow,
} from 'ciciflow'
import { sampleWorkflows } from './samples'

export interface StudioFile {
  id: string
  name: string
  updatedAt: number
  workflow: Workflow
}

interface LibraryState {
  files: StudioFile[]
  activeId: string | null
}

const STORAGE_KEY = 'ciciflow.studio.library'
const registry = new TemplateRegistry(demoTemplates)

const files = ref<StudioFile[]>([])
const activeId = ref<string | null>(null)
const ready = ref(false)

function persist(): void {
  const payload: LibraryState = { files: files.value, activeId: activeId.value }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
}

function createId(): string {
  return `wf_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`
}

function uniqueName(base: string, ignoreId?: string): string {
  const stem = base.trim() || 'Untitled'
  const used = new Set(
    files.value.filter((file) => file.id !== ignoreId).map((file) => file.name.toLowerCase()),
  )
  if (!used.has(stem.toLowerCase())) {
    return stem
  }
  let index = 2
  while (used.has(`${stem} ${index}`.toLowerCase())) {
    index += 1
  }
  return `${stem} ${index}`
}

function readStored(): LibraryState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return { files: [], activeId: null }
    }
    const parsed = JSON.parse(raw) as LibraryState
    const nextFiles = Array.isArray(parsed.files) ? parsed.files : []
    return {
      files: nextFiles.filter((file) => file?.id && file.workflow),
      activeId: parsed.activeId ?? null,
    }
  } catch {
    return { files: [], activeId: null }
  }
}

export function hydrateLibrary(): void {
  const stored = readStored()
  files.value = stored.files
  activeId.value = stored.files.some((file) => file.id === stored.activeId)
    ? stored.activeId
    : (stored.files[0]?.id ?? null)
  ready.value = true
}

export function useLibrary() {
  const activeFile = computed(() => files.value.find((file) => file.id === activeId.value) ?? null)
  const isEmpty = computed(() => files.value.length === 0)

  function select(id: string): void {
    if (!files.value.some((file) => file.id === id)) {
      return
    }
    activeId.value = id
    persist()
  }

  function upsert(file: StudioFile, selectFile = true): StudioFile {
    const index = files.value.findIndex((item) => item.id === file.id)
    files.value =
      index >= 0
        ? files.value.map((item) => (item.id === file.id ? file : item))
        : [file, ...files.value]
    if (selectFile) {
      activeId.value = file.id
    }
    persist()
    return file
  }

  function createEmpty(): StudioFile {
    const name = uniqueName('Untitled')
    const workflow = createEmptyWorkflow(name)
    return upsert({
      id: createId(),
      name,
      updatedAt: Date.now(),
      workflow,
    })
  }

  function saveWorkflow(id: string, workflow: Workflow): void {
    const current = files.value.find((file) => file.id === id)
    if (!current) {
      return
    }
    const name = uniqueName(workflow.name || current.name, id)
    upsert(
      {
        ...current,
        name,
        updatedAt: Date.now(),
        workflow: { ...workflow, name },
      },
      false,
    )
  }

  function remove(id: string): void {
    files.value = files.value.filter((file) => file.id !== id)
    if (activeId.value === id) {
      activeId.value = files.value[0]?.id ?? null
    }
    persist()
  }

  function clearAll(): void {
    files.value = []
    activeId.value = null
    persist()
  }

  function importWorkflow(raw: unknown, fallbackName: string): StudioFile {
    const result = parseWorkflow(raw, registry)
    const name = uniqueName(result.workflow.name || fallbackName)
    return upsert({
      id: createId(),
      name,
      updatedAt: Date.now(),
      workflow: { ...result.workflow, name },
    })
  }

  async function importFiles(list: File[]): Promise<number> {
    const jsonFiles = list.filter((file) => file.name.toLowerCase().endsWith('.json'))
    let added = 0
    for (const file of jsonFiles) {
      const text = await file.text()
      importWorkflow(JSON.parse(text), file.name.replace(/\.json$/i, ''))
      added += 1
    }
    return added
  }

  function loadSamples(): number {
    let added = 0
    for (const workflow of sampleWorkflows()) {
      const existing = files.value.find((file) => file.name === workflow.name)
      if (existing) {
        continue
      }
      importWorkflow(workflow, workflow.name)
      added += 1
    }
    if (!added && files.value[0]) {
      select(files.value[0].id)
    }
    return added || sampleWorkflows().length
  }

  function getFile(id: string): StudioFile | undefined {
    return files.value.find((file) => file.id === id)
  }

  return {
    files,
    activeId,
    activeFile,
    isEmpty,
    ready,
    select,
    createEmpty,
    saveWorkflow,
    remove,
    clearAll,
    importFiles,
    loadSamples,
    getFile,
  }
}
