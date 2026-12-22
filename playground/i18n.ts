import { computed, ref } from 'vue'

export type Locale = 'zh' | 'en'

const STORAGE_KEY = 'ciciflow-studio-locale'

type MessageTree = { [key: string]: string | MessageTree }

const messages: Record<Locale, MessageTree> = {
  zh: {
    app: {
      product: 'ciciflow Studio',
      about: '关于',
      aboutBlurb: '浏览与编辑工作流。画布基于 ciciflow，界面使用 TDesign。',
      aboutRepos: '关联仓库',
      aboutRepoCiciflow: '工作流组件库与演示应用',
      settings: '设置',
      language: '语言',
      langZh: '中文',
      langEn: 'English',
      colorScheme: '配色',
      themeLight: '浅色',
      themeDark: '深色',
      back: '返回',
      cancel: '取消',
    },
    browse: {
      files: '文件',
      create: '创建',
      createTooltip: '新建空工作流',
      fileCreated: '已创建 {name}',
      import: '导入',
      fetchSamples: '获取示例',
      samplesLoaded: '已载入 {n} 个示例',
      clear: '清空',
      clearTooltip: '清空本地列表',
      clearHeader: '清空列表',
      clearBody: '将从本地移除全部 {n} 个工作流，此操作不可恢复。',
      clearConfirm: '清空',
      cleared: '已清空列表',
      remove: '移除',
      removeHeader: '移除工作流',
      removeBody: '从本地列表中移除「{name}」？',
      removeConfirm: '移除',
      removed: '已移除',
      edit: '编辑',
      dblClickToEdit: '双击进入编辑页',
      openTitle: '打开工作流文件',
      dropCompact: '拖拽 JSON 到此处',
      dropHint: '支持 .json 工作流文件，可同时选择多个文件',
      chooseFiles: '选择文件',
      dropToAdd: '松开以添加文件',
      selectToPreview: '选择左侧文件以预览',
      filesAdded: '已添加 {n} 个文件',
      importFailed: '无法读取「{name}」',
      noJson: '未识别到 .json 文件',
    },
    edit: {
      missing: '找不到该工作流',
      backBrowse: '返回浏览',
    },
  },
  en: {
    app: {
      product: 'ciciflow Studio',
      about: 'About',
      aboutBlurb: 'Browse and edit workflows. The canvas is ciciflow; the UI uses TDesign.',
      aboutRepos: 'Repositories',
      aboutRepoCiciflow: 'Workflow component library and demo app',
      settings: 'Settings',
      language: 'Language',
      langZh: '中文',
      langEn: 'English',
      colorScheme: 'Color scheme',
      themeLight: 'Light',
      themeDark: 'Dark',
      back: 'Back',
      cancel: 'Cancel',
    },
    browse: {
      files: 'Files',
      create: 'Create',
      createTooltip: 'Create an empty workflow',
      fileCreated: 'Created {name}',
      import: 'Import',
      fetchSamples: 'Load samples',
      samplesLoaded: 'Loaded {n} samples',
      clear: 'Clear',
      clearTooltip: 'Clear the local list',
      clearHeader: 'Clear list',
      clearBody: 'Remove all {n} workflows from local storage. This cannot be undone.',
      clearConfirm: 'Clear',
      cleared: 'List cleared',
      remove: 'Remove',
      removeHeader: 'Remove workflow',
      removeBody: 'Remove “{name}” from the local list?',
      removeConfirm: 'Remove',
      removed: 'Removed',
      edit: 'Edit',
      dblClickToEdit: 'Double-click to open the editor',
      openTitle: 'Open workflow files',
      dropCompact: 'Drop JSON files here',
      dropHint: 'Accepts .json workflow files. Multiple files are supported.',
      chooseFiles: 'Choose files',
      dropToAdd: 'Drop to add files',
      selectToPreview: 'Select a file on the left to preview',
      filesAdded: 'Added {n} files',
      importFailed: 'Could not read “{name}”',
      noJson: 'No .json files found',
    },
    edit: {
      missing: 'Workflow not found',
      backBrowse: 'Back to browse',
    },
  },
}

function isZhTag(tag: string): boolean {
  return /^zh\b/i.test(tag.trim())
}

function detectBrowserLocale(): Locale {
  if (typeof navigator === 'undefined') {
    return 'en'
  }
  const tags = [...(navigator.languages ?? []), navigator.language].filter(Boolean)
  for (const tag of tags) {
    if (isZhTag(tag)) {
      return 'zh'
    }
  }
  return 'en'
}

function resolveLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'zh' || saved === 'en') {
      return saved
    }
  } catch {
    /* ignore */
  }
  return detectBrowserLocale()
}

export const locale = ref<Locale>(resolveLocale())

export function setLocale(next: Locale): void {
  locale.value = next
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    /* ignore */
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en'
  }
}

function lookup(tree: MessageTree, path: string): string | undefined {
  let current: string | MessageTree | undefined = tree
  for (const part of path.split('.')) {
    if (!current || typeof current === 'string') {
      return undefined
    }
    current = current[part]
  }
  return typeof current === 'string' ? current : undefined
}

export function t(path: string, vars?: Record<string, string | number>): string {
  const text = lookup(messages[locale.value], path) ?? lookup(messages.zh, path) ?? path
  if (!vars) {
    return text
  }
  return text.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? `{${key}}`))
}

export function useI18n() {
  return {
    locale,
    setLocale,
    t,
    isZh: computed(() => locale.value === 'zh'),
  }
}
