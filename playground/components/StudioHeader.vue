<script setup lang="ts">
import AboutMenu from './AboutMenu.vue'
import SettingsMenu from './SettingsMenu.vue'
import { useI18n } from '../i18n'

defineProps<{
  fileName?: string
}>()

const { t } = useI18n()
</script>

<template>
  <header class="studio-topbar">
    <div class="studio-brand">
      <span class="studio-mark">cf</span>
      <span class="studio-product">{{ t('app.product') }}</span>
      <span v-if="fileName" class="studio-file">{{ fileName }}</span>
    </div>
    <div class="studio-topbar__center">
      <slot />
    </div>
    <div class="studio-topbar__right">
      <slot name="end" />
      <AboutMenu />
      <SettingsMenu />
    </div>
  </header>
</template>
