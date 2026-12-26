# ciciflow

通用 Vue 工作流组件库。画布交互由 `@xyflow/vue` 负责，节点标题、字段、端口颜色、预览和校验由 ciciflow 负责，界面使用 TDesign Vue Next。

## 安装

```bash
npm install ciciflow vue @xyflow/vue tdesign-vue-next tdesign-icons-vue-next
```

PDF、Word、Excel 预览是可选能力，需要时再安装：

```bash
npm install pdfjs-dist mammoth exceljs
```

宿主页面需要给 `CiciFlow` 一个有高度的容器。

## 使用

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { CiciFlow, demoTemplates, type Workflow } from 'ciciflow'
import 'ciciflow/style.css'

const workflow = ref<Workflow>()
</script>

<template>
  <div style="height: 100vh">
    <CiciFlow v-model:workflow="workflow" :templates="demoTemplates" />
  </div>
</template>
```

宿主通过 `templates` 注册节点，通过 `fieldTypes` / `fieldWidgets` 扩展字段类型和控件，通过 `nodeViews` 扩展节点正文，通过 `resolveTemplate` 提供实例级端口，通过 `typeCompatibility` 和 `validateField` 扩展校验，通过 `previewRenderers` 扩展预览，通过 `executors` 或 `createRuntime({ executors })` 注册节点执行函数。执行器上下文包含 `signal`、`onProgress` 和节点 `extra`。`demoTemplates` 提供原语、运算、文本、逻辑、集合、图片、文件和效用节点，宿主可以只注册自己的节点。

`CiciFlow` 通过 `v-model:workflow` 同步工作流 JSON。也可以用组件 ref 调用 `loadWorkflow`、`currentWorkflow`、`runWorkflow`。

画布上凡是需要展示内容的节点都只显示生成后缓存的缩略图，点击后弹窗查看完整内容。图片输入、文件输入、Image Preview、Preview 以及其他带预览的节点共用同一套缓存。PDF、Word（docx）、Excel（xlsx）在需要生成缩略图时才加载 `pdfjs-dist`、`mammoth`、`exceljs`。

添加节点可点工具栏、画布左上角 `+`，或按空格 / `Shift+A`。面板支持搜索，并按分类列出节点。从端口拖到空白处时，面板只显示能接上的节点，选中后会自动连线。

## 自定义节点

节点外观由模板声明，运行逻辑由同名执行器提供。

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  CiciFlow,
  defineNodeTemplate,
  utilityTemplates,
  type NodeExecutor,
  type Workflow,
} from 'ciciflow'
import 'ciciflow/style.css'

const templates = [
  ...utilityTemplates,
  defineNodeTemplate({
    type: 'http_get',
    title: 'HTTP GET',
    description: '请求一个 URL 并返回文本',
    category: 'Network',
    inputs: {
      url: { title: 'URL', type: 'String', default: '' },
    },
    outputs: {
      text: { title: 'Text', type: 'String' },
    },
  }),
]

const executors: Record<string, NodeExecutor> = {
  http_get: async ({ url }) => {
    const response = await fetch(String(url ?? ''))
    return { text: await response.text() }
  },
}

const workflow = ref<Workflow>()
</script>

<template>
  <div style="height: 100vh">
    <CiciFlow
      v-model:workflow="workflow"
      :templates="templates"
      :executors="executors"
    />
  </div>
</template>
```

节点上的业务配置可以放进 `node.data.extra`，执行器通过 `context.extra` 读取。工作流 JSON 会保留这份数据。

## 保存与后端执行

`workflow` 是可序列化 JSON。服务端可用 `parseWorkflow` 校验，用 `compileWorkflow` 得到执行图，再用 `createRuntime` 按节点 `type` 调用执行器。

```ts
import {
  compileWorkflow,
  createRuntime,
  parseWorkflow,
  serializeWorkflow,
  TemplateRegistry,
  type NodeExecutor,
} from 'ciciflow'

const registry = new TemplateRegistry(templates)
const loaded = parseWorkflow(json, registry)
const graph = compileWorkflow(loaded.workflow)
const runtime = createRuntime({ executors })
const result = await runtime.run(loaded.workflow)

const saved = serializeWorkflow(loaded.workflow)
```

执行图包含节点 `id`、`type`、输入值和 `extra`，以及带端口名的边。便签和 connector 会在编译时去掉。浏览器里的「运行」使用同一套运行时；把 JSON 交给自己的服务执行时，服务端需要注册同一批 `templates` 和 `executors`。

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
