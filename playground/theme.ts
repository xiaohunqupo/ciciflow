import { ref } from 'vue'

export type ColorScheme = 'light' | 'dark'

const STORAGE_KEY = 'ciciflow-studio-color-scheme'

function detectBrowserScheme(): ColorScheme {
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark'
  }
  return 'light'
}

function resolveScheme(): ColorScheme {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') {
      return saved
    }
  } catch {
    /* ignore */
  }
  return detectBrowserScheme()
}

function applyScheme(scheme: ColorScheme): void {
  if (typeof document === 'undefined') {
    return
  }
  const root = document.documentElement
  root.setAttribute('theme-mode', scheme)
  root.setAttribute('data-theme', scheme)
  root.style.colorScheme = scheme
  root.classList.toggle('dark', scheme === 'dark')
}

export const colorScheme = ref<ColorScheme>(resolveScheme())

export function setColorScheme(next: ColorScheme): void {
  colorScheme.value = next
  applyScheme(next)
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    /* ignore */
  }
}

export function initTheme(): void {
  applyScheme(colorScheme.value)
}

export function useTheme() {
  return { colorScheme, setColorScheme }
}
