<script setup lang="ts">
import { InfoCircleIcon, LogoGithubIcon } from 'tdesign-icons-vue-next'
import { useI18n } from '../i18n'
import { version } from '../../package.json'

const { t } = useI18n()

const REPOS = [
  {
    name: 'ciciflow',
    blurbKey: 'app.aboutRepoCiciflow',
    url: 'https://github.com/xiaohunqupo/ciciflow',
  },
] as const

function openRepo(url: string): void {
  window.open(url, '_blank', 'noopener,noreferrer')
}
</script>

<template>
  <t-popup trigger="click" placement="bottom-right" :overlay-inner-style="{ padding: 0 }">
    <t-tooltip :content="t('app.about')" theme="light" placement="bottom" show-arrow destroy-on-close>
      <t-button class="about-trigger" variant="text" shape="square" size="small" :aria-label="t('app.about')">
        <template #icon><InfoCircleIcon /></template>
      </t-button>
    </t-tooltip>
    <template #content>
      <div class="about-panel" role="menu" :aria-label="t('app.about')">
        <div class="about-header">
          <div class="about-brand">
            <div class="about-mark">cf</div>
            <div class="about-title-block">
              <div class="about-title">{{ t('app.product') }}</div>
              <div class="about-version">v{{ version }}</div>
            </div>
          </div>
          <p class="about-blurb">{{ t('app.aboutBlurb') }}</p>
        </div>
        <div class="about-section">
          <div class="about-label">{{ t('app.aboutRepos') }}</div>
          <ul class="about-repos">
            <li v-for="repo in REPOS" :key="repo.name">
              <button type="button" class="about-repo" role="menuitem" @click="openRepo(repo.url)">
                <LogoGithubIcon class="about-repo-icon" size="16px" />
                <span class="about-repo-text">
                  <span class="about-repo-name">{{ repo.name }}</span>
                  <span class="about-repo-blurb">{{ t(repo.blurbKey) }}</span>
                </span>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </template>
  </t-popup>
</template>

<style scoped>
.about-trigger {
  color: var(--td-text-color-secondary);
}

.about-panel {
  width: 300px;
  padding: 14px;
  background: var(--td-bg-color-container);
}

.about-header {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--td-component-border);
}

.about-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.about-mark {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: var(--td-brand-color);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.about-title-block {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.about-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--td-text-color-primary);
  line-height: 1.3;
}

.about-version {
  font-size: 12px;
  color: var(--td-text-color-placeholder);
  font-variant-numeric: tabular-nums;
}

.about-blurb {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--td-text-color-secondary);
}

.about-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 12px;
}

.about-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--td-text-color-secondary);
  letter-spacing: 0.02em;
}

.about-repos {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.about-repo {
  width: 100%;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 0;
  padding: 8px;
  border: 0;
  border-radius: var(--td-radius-default);
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.about-repo:hover {
  background: var(--td-bg-color-container-hover);
}

.about-repo-icon {
  flex: none;
  margin-top: 1px;
  color: var(--td-text-color-secondary);
}

.about-repo-text {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.about-repo-name {
  font-size: 13px;
  font-weight: 500;
  color: var(--td-text-color-primary);
  line-height: 1.3;
}

.about-repo-blurb {
  font-size: 11px;
  line-height: 1.4;
  color: var(--td-text-color-placeholder);
}
</style>
