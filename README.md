# ciciflow

通用 Vue 工作流组件库。画布交互由 `@xyflow/vue` 负责，节点标题、字段、端口颜色、预览和校验由 ciciflow 负责，界面使用 TDesign Vue Next。

## 安装

```bash
npm install ciciflow vue @xyflow/vue tdesign-vue-next tdesign-icons-vue-next
```

## 使用

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { CiciFlow, demoTemplates, type Workflow } from 'ciciflow'
import 'ciciflow/style.css'

const workflow = ref<Workflow>()
</script>

<template>
  <CiciFlow v-model:workflow="workflow" :templates="demoTemplates" />
</template>
```

宿主通过 `templates` 注册节点，通过 `fieldTypes` 扩展字段类型，通过 `createRuntime({ executors })` 注册节点执行函数。

## 开发

```bash
npm install
npm run dev
npm test
npm run build
```

## 许可证

本项目使用 [木兰宽松许可证，第2版](LICENSE)（SPDX: `MulanPSL-2.0`）。
