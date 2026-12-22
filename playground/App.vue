<script setup lang="ts">
import { ref } from 'vue'
import { CiciFlow, demoTemplates, type Workflow } from 'ciciflow'
import 'ciciflow/style.css'

const workflow = ref<Workflow>()
</script>

<template>
  <div class="page">
    <CiciFlow v-model:workflow="workflow" :templates="demoTemplates" workflow-name="Demo" />
  </div>
</template>

<style>
html,
body,
#app,
.page {
  margin: 0;
  height: 100%;
}
</style>
