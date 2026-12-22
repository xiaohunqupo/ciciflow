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

宿主通过 `templates` 注册节点，通过 `fieldTypes` / `fieldWidgets` 扩展字段类型和控件，通过 `nodeViews` 扩展节点正文，通过 `resolveTemplate` 提供实例级端口，通过 `typeCompatibility` 和 `validateField` 扩展校验，通过 `previewRenderers` 扩展预览，通过 `createRuntime({ executors })` 注册节点执行函数。执行器上下文包含 `signal`、`onProgress` 和节点 `extra`。`demoTemplates` 提供原语、运算、文本、逻辑、集合、图片、文件和效用节点，宿主可以只注册自己的节点。

预览节点和图片、文件输入在画布上只显示缩略预览，点击后弹窗查看完整内容。PDF、Word（docx）、Excel（xlsx）在弹窗打开时才加载 `pdfjs-dist`、`mammoth`、`exceljs`。这三项是可选依赖。

## 开发

```bash
npm install
npm run dev
npm test
npm run build
```

`npm run dev` 打开演示应用：浏览页管理本地工作流，编辑页打开画布。右上角提供关于和设置（语言、配色）。

## 许可证

本项目使用 [木兰宽松许可证，第2版](LICENSE)（SPDX: `MulanPSL-2.0`）。
