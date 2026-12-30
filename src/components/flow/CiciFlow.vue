<!--
  Copyright (c) 2026 ciciflow contributors
  SPDX-License-Identifier: MulanPSL-2.0
-->
<script setup lang="ts">
import { computed, markRaw, nextTick, onMounted, onUnmounted, provide, ref, watch, type Component } from 'vue'
import {
  Background,
  Controls,
  MiniMap,
  Panel,
  VueFlow,
  setupVueFlow,
  type Connection,
  type EdgeChange,
  type EdgeChangeset,
  type IsValidConnection,
  type NodeChange,
  type NodeChangeset,
  type EdgeReconnectEvent,
  type NodeMouseEvent,
} from '@xyflow/vue'
import { copySelection, pasteClipboard, type ClipboardPayload } from '../../core/clipboard'
import {
  classifyPasteText,
  createClipboardToken,
  findPasteTemplate,
  isImageFile,
  isInternalClipboardText,
} from '../../core/pasteContent'
import { expandConnectorDeletion, toDisplayEdges } from '../../core/collapse'
import { fieldColor, mergeFieldTypes } from '../../core/fieldTypes'
import { HistoryStack, type EditorSnapshot } from '../../core/history'
import { createId } from '../../core/ids'
import { buildNode } from '../../core/buildNode'
import { TemplateRegistry } from '../../core/templates'
import { displayNodeTitle, localizeTemplate, type CiciLocale } from '../../core/nodeLocale'
import { validateConnection } from '../../core/validateConnection'
import { validateNode } from '../../core/validateNode'
import {
  buildWorkflow,
  createEmptyWorkflow,
  downloadWorkflow,
  parseWorkflow,
} from '../../core/workflow'
import { ciciContextKey } from '../../composables/context'
import { collectDownstream, invalidateRunState, syncNodePorts } from '../../core/ports'
import { createRuntime, type NodeExecutor } from '../../runtime/createRuntime'
import { pickPreviewValue } from '../../runtime/previewValue'
import { mimeFromName } from '../../preview/fileValue'
import type { FileValue } from '../../types/file'
import { demoExecutors } from '../../runtime/demoExecutors'
import type { FieldTypeMap } from '../../types/field'
import type { CiciEdge, CiciNode, GraphIssue, NodeTemplate } from '../../types/node'
import type { ExposedField, Workflow } from '../../types/workflow'
import type { PreviewRenderer } from '../../types/preview'
import type { FieldValidator, TemplateResolver, TypeCompatibility } from '../../types/extensions'
import CiciNodeView from '../nodes/CiciNode.vue'
import NotesNode from '../nodes/NotesNode.vue'
import PreviewNode from '../nodes/PreviewNode.vue'
import ConnectorNode from '../nodes/ConnectorNode.vue'
import CollapsedEdge from '../edges/CollapsedEdge.vue'
import CiciEdgeView from '../edges/CiciEdge.vue'

const nodeTypes = markRaw({
  cici: markRaw(CiciNodeView),
  notes: markRaw(NotesNode),
  preview: markRaw(PreviewNode),
  connector: markRaw(ConnectorNode),
})
const edgeTypes = markRaw({
  default: markRaw(CiciEdgeView),
  collapsed: markRaw(CollapsedEdge),
})
import { Badge as TBadge, MessagePlugin, RadioButton as TRadioButton, RadioGroup as TRadioGroup } from 'tdesign-vue-next'
import Toolbar from '../editor/Toolbar.vue'
import NodePicker from '../editor/NodePicker.vue'
import ContextMenu from '../editor/ContextMenu.vue'
import IssueList from '../editor/IssueList.vue'
import ExposedForm from '../editor/ExposedForm.vue'
import '../../styles.css'

const props = withDefaults(
  defineProps<{
    templates?: NodeTemplate[]
    fieldTypes?: FieldTypeMap
    fieldWidgets?: Record<string, Component>
    nodeViews?: Record<string, Component>
    resolveTemplate?: TemplateResolver
    typeCompatibility?: TypeCompatibility
    validateField?: FieldValidator
    previewRenderers?: PreviewRenderer[]
    executors?: Record<string, NodeExecutor>
    workflow?: Workflow
    workflowName?: string
    readonly?: boolean
    hideBrand?: boolean
    locale?: CiciLocale
  }>(),
  {
    templates: () => [],
    fieldWidgets: () => ({}),
    nodeViews: () => ({}),
    previewRenderers: () => [],
    workflowName: 'Untitled',
    readonly: false,
    hideBrand: false,
    locale: 'zh',
  },
)

const emit = defineEmits<{
  'update:workflow': [workflow: Workflow]
}>()

const flow = setupVueFlow()
const registry = new TemplateRegistry(props.templates)
const fieldTypes = computed(() => mergeFieldTypes(props.fieldTypes))
const fieldWidgets = computed(() => props.fieldWidgets ?? {})
const nodeViews = computed(() => props.nodeViews ?? {})
const previewRenderers = computed(() => props.previewRenderers ?? [])
const runController = ref<AbortController | null>(null)

const locale = computed(() => props.locale ?? 'zh')

function resolveNodeTemplate(node: CiciNode): NodeTemplate | undefined {
  return registry.resolve(node)
}

function displayTemplate(template: NodeTemplate): NodeTemplate {
  return localizeTemplate(template, locale.value)
}

const pickerTemplates = computed(() => {
  void locale.value
  void props.templates
  return registry.list().map((template) => displayTemplate(template))
})

function titleOf(node: CiciNode): string {
  return displayNodeTitle(node, resolveNodeTemplate(node), locale.value)
}

function syncRegistryExtensions() {
  registry.resolveTemplate = props.resolveTemplate
  registry.typeCompatibility = props.typeCompatibility
}

function syncAllNodePorts() {
  nodes.value = nodes.value.map((node) => {
    const template = resolveNodeTemplate(node)
    return template
      ? syncNodePorts(node, template, edges.value, { preserveUnknown: !props.resolveTemplate })
      : node
  })
}

syncRegistryExtensions()
const nodes = ref<CiciNode[]>([])
const edges = ref<CiciEdge[]>([])
const exposedFields = ref<ExposedField[]>([])
const warnings = ref<string[]>([])
const sideTab = ref<'form' | 'issues'>('form')
const pickerOpen = ref(false)
const pickerFilter = ref<((template: NodeTemplate) => boolean) | undefined>()
const pendingConnect = ref<Connection | null>(null)
const pendingPoint = ref<{ x: number; y: number } | null>(null)
const menu = ref({ open: false, x: 0, y: 0, nodeId: undefined as string | undefined })
const clipboard = ref<ClipboardPayload | null>(null)
const clipboardToken = ref<string | null>(null)
const pasteKeepsExternal = ref(false)
const history = new HistoryStack()
const fileInput = ref<HTMLInputElement | null>(null)
const root = ref<HTMLElement | null>(null)
const canvas = ref<HTMLElement | null>(null)
const workflowName = ref(props.workflow?.name ?? props.workflowName)
const viewport = ref(props.workflow?.viewport ?? { x: 0, y: 0, zoom: 1 })
const edgeEpoch = ref(0)
const pointer = ref<{ x: number; y: number } | null>(null)
const nodeDragging = ref(false)
const readonly = computed(() => props.readonly)

function refreshNodeInternals(ids?: string[]) {
  const target = ids ?? nodes.value.map((node) => node.id)
  window.setTimeout(() => {
    if (target.length) {
      flow.updateNodeInternals(target)
    }
    edgeEpoch.value += 1
  }, 32)
}

const collapsedKey = computed(() =>
  nodes.value
    .filter((node) => node.data.collapsed)
    .map((node) => node.id)
    .join('\n'),
)
const selectedKey = computed(() =>
  nodes.value
    .filter((node) => node.selected)
    .map((node) => node.id)
    .join('\n'),
)
const displayEdges = ref<CiciEdge[]>([])

function rebuildDisplayEdges() {
  const selected = new Set(selectedKey.value ? selectedKey.value.split('\n') : [])
  displayEdges.value = toDisplayEdges(nodes.value, edges.value).map((edge) => {
    const related = selected.size === 0 || selected.has(edge.source) || selected.has(edge.target)
    const color = edge.data?.color ?? '#94a3b8'
    return {
      ...edge,
      class: related ? '' : 'is-dimmed',
      style: { stroke: color },
      reconnectable: edge.type !== 'collapsed',
      data: { ...edge.data, epoch: edgeEpoch.value },
    }
  })
}

watch([collapsedKey, selectedKey, edges, edgeEpoch], rebuildDisplayEdges, { immediate: true })

const issues = ref<GraphIssue[]>([])

function recomputeIssues() {
  const list: GraphIssue[] = []
  for (const node of nodes.value) {
    const template = resolveNodeTemplate(node)
    const shown = template ? displayTemplate(template) : undefined
    const issuesForNode = validateNode(
      { ...node, data: { ...node.data, title: titleOf(node) } },
      shown,
      edges.value,
      props.validateField,
    )
    list.push(...issuesForNode)
  }
  for (const edge of edges.value) {
    const error = validateConnection(
      edge,
      nodes.value,
      edges.value.filter((item) => item.id !== edge.id),
      registry,
      edge.id,
      { typeCompatibility: props.typeCompatibility, allowUnresolvedHandles: true },
    )
    if (error && !error.includes('展开')) {
      list.push({
        id: `edge:${edge.id}`,
        nodeId: edge.target,
        message: `连线 ${edge.id}: ${error}`,
      })
    }
  }
  issues.value = list
}

function onlyNodePositionsChanged(previous: CiciNode[] | undefined, next: CiciNode[]) {
  if (!previous || previous.length !== next.length) {
    return false
  }
  for (let index = 0; index < next.length; index += 1) {
    const before = previous[index]
    const after = next[index]
    if (before === after) {
      continue
    }
    if (
      before.id !== after.id ||
      before.type !== after.type ||
      before.data !== after.data ||
      before.selected !== after.selected
    ) {
      return false
    }
  }
  return true
}

const issueCount = computed(() => {
  const messages = new Set(issues.value.map((issue) => issue.message))
  return issues.value.length + warnings.value.filter((warning) => !messages.has(warning)).length
})

function snapshot(): EditorSnapshot {
  return { nodes: nodes.value, edges: edges.value, exposedFields: exposedFields.value }
}

function commitHistory() {
  if (readonly.value) {
    return
  }
  history.push(snapshot())
}

function applySnapshot(next: EditorSnapshot) {
  nodes.value = next.nodes
  edges.value = next.edges
  exposedFields.value = next.exposedFields
  recomputeIssues()
}

function emitWorkflow() {
  emit(
    'update:workflow',
    buildWorkflow({
      name: workflowName.value,
      nodes: nodes.value,
      edges: edges.value,
      viewport: viewport.value,
      exposedFields: exposedFields.value,
    }),
  )
}

watch(locale, () => {
  recomputeIssues()
})

watch([nodes, edges, exposedFields], () => {
  if (nodeDragging.value) {
    return
  }
  emitWorkflow()
  recomputeIssues()
})

watch(nodes, (next, previous) => {
  if (nodeDragging.value || onlyNodePositionsChanged(previous, next)) {
    return
  }
  refreshNodeInternals()
})

watch(edges, () => {
  refreshNodeInternals()
})

function isConnected(nodeId: string, fieldName: string) {
  return edges.value.some((edge) => edge.target === nodeId && edge.targetHandle === fieldName)
}

function fieldError(nodeId: string, fieldName: string) {
  return issues.value.find((issue) => issue.nodeId === nodeId && issue.fieldName === fieldName)?.message
}

function invalidateFrom(nodeIds: string[]) {
  const affected = new Set<string>()
  for (const nodeId of nodeIds) {
    for (const id of collectDownstream(nodeId, edges.value)) {
      affected.add(id)
    }
  }
  nodes.value = invalidateRunState(nodes.value, affected)
}

function updateField(nodeId: string, fieldName: string, value: unknown) {
  if (readonly.value) {
    return
  }
  commitHistory()
  nodes.value = nodes.value.map((node) => {
    if (node.id !== nodeId) {
      return node
    }
    return {
      ...node,
      data: {
        ...node.data,
        inputs: {
          ...node.data.inputs,
          [fieldName]: { name: fieldName, value },
        },
      },
    }
  })
  syncAllNodePorts()
  invalidateFrom([nodeId])
}

function resetField(nodeId: string, fieldName: string) {
  if (readonly.value) {
    return
  }
  const node = nodes.value.find((item) => item.id === nodeId)
  const template = node ? resolveNodeTemplate(node)?.inputs[fieldName] : undefined
  updateField(nodeId, fieldName, template?.default)
}

function toggleCollapsed(nodeId: string) {
  if (readonly.value) {
    return
  }
  commitHistory()
  nodes.value = nodes.value.map((node) =>
    node.id === nodeId ? { ...node, data: { ...node.data, collapsed: !node.data.collapsed } } : node,
  )
  refreshNodeInternals([nodeId])
}

function toggleExposed(nodeId: string, fieldName: string) {
  if (readonly.value) {
    return
  }
  commitHistory()
  const exists = exposedFields.value.some((item) => item.nodeId === nodeId && item.fieldName === fieldName)
  exposedFields.value = exists
    ? exposedFields.value.filter((item) => !(item.nodeId === nodeId && item.fieldName === fieldName))
    : [...exposedFields.value, { nodeId, fieldName }]
}

function renameNode(nodeId: string, title: string) {
  if (readonly.value) {
    return
  }
  commitHistory()
  nodes.value = nodes.value.map((node) =>
    node.id === nodeId ? { ...node, data: { ...node.data, title } } : node,
  )
}

provide(ciciContextKey, {
  registry,
  fieldTypes,
  fieldWidgets,
  nodeViews,
  previewRenderers,
  nodes,
  edges,
  issues,
  exposedFields,
  readonly,
  locale,
  resolveNodeTemplate,
  displayTemplate,
  displayNodeTitle: titleOf,
  updateField,
  resetField,
  toggleCollapsed,
  toggleExposed,
  renameNode,
  isConnected,
  fieldError,
})

function addNode(template: NodeTemplate, position?: { x: number; y: number }) {
  if (readonly.value) {
    return buildNode(template, position ?? { x: 0, y: 0 })
  }
  commitHistory()
  const rect = canvas.value?.getBoundingClientRect()
  const center = flow.screenToFlowPosition({
    x: (rect?.left ?? 0) + (rect?.width ?? 800) / 2,
    y: (rect?.top ?? 0) + (rect?.height ?? 600) / 2,
  })
  const node = buildNode(
    template,
    position ?? {
      x: center.x - 160,
      y: center.y - 80,
    },
  )
  const templateResolved = resolveNodeTemplate(node)
  const next = templateResolved
    ? syncNodePorts(node, templateResolved, edges.value, { preserveUnknown: !props.resolveTemplate })
    : node
  nodes.value = [...nodes.value.map((item) => ({ ...item, selected: false })), { ...next, selected: true }]
  refreshNodeInternals([next.id])
  return next
}

function colorFor(connection: Connection): string {
  const source = nodes.value.find((node) => node.id === connection.source)
  const template = source ? resolveNodeTemplate(source) : undefined
  const output = connection.sourceHandle ? template?.outputs[connection.sourceHandle] : undefined
  return fieldColor(output?.type.name ?? 'Any', fieldTypes.value)
}

function showConnectionError(error: string) {
  MessagePlugin.closeAll()
  void MessagePlugin.warning({
    content: error,
    duration: 3000,
  })
}

function onConnect(connection: Connection) {
  if (readonly.value) {
    return
  }
  const error = validateConnection(connection, nodes.value, edges.value, registry, undefined, {
    typeCompatibility: props.typeCompatibility,
  })
  if (error) {
    showConnectionError(error)
    return
  }
  commitHistory()
  edges.value = [
    ...edges.value,
    {
      id: createId('edge'),
      source: connection.source,
      target: connection.target,
      sourceHandle: connection.sourceHandle,
      targetHandle: connection.targetHandle,
      type: 'default',
      data: { color: colorFor(connection) },
    },
  ]
  if (connection.target) {
    invalidateFrom([connection.target])
  }
}

const reconnectingEdgeId = ref<string | null>(null)

const isValid: IsValidConnection = (connection) => {
  const edgeId = ('id' in connection ? connection.id : undefined) ?? reconnectingEdgeId.value ?? undefined
  return validateConnection(connection, nodes.value, edges.value, registry, edgeId, {
    typeCompatibility: props.typeCompatibility,
  }) === null
}

function onReconnectStart(payload: { edge: { id: string } }) {
  reconnectingEdgeId.value = payload.edge.id
}

function sameConnection(
  edge: { source: string; target: string; sourceHandle?: string | null; targetHandle?: string | null },
  connection: Connection,
) {
  return (
    edge.source === connection.source &&
    edge.target === connection.target &&
    (edge.sourceHandle ?? null) === (connection.sourceHandle ?? null) &&
    (edge.targetHandle ?? null) === (connection.targetHandle ?? null)
  )
}

function onConnectStart(payload: { nodeId?: string | null; handleId?: string | null; handleType?: string | null }) {
  if (readonly.value) {
    return
  }
  pendingConnect.value = {
    source: payload.handleType === 'source' ? payload.nodeId ?? '' : '',
    target: payload.handleType === 'target' ? payload.nodeId ?? '' : '',
    sourceHandle: payload.handleType === 'source' ? payload.handleId ?? null : null,
    targetHandle: payload.handleType === 'target' ? payload.handleId ?? null : null,
  }
}

function candidateNode(template: NodeTemplate): CiciNode {
  return {
    id: '__candidate__',
    type: template.kind ?? 'cici',
    position: { x: 0, y: 0 },
    data: {
      type: template.type,
      title: template.title,
      version: template.version,
      kind: template.kind ?? 'cici',
      inputs: {},
      outputs: {},
      collapsed: false,
    },
  }
}

function connectToNode(nodeId: string) {
  const pending = pendingConnect.value
  const node = nodes.value.find((item) => item.id === nodeId)
  const template = node ? resolveNodeTemplate(node) : undefined
  if (!pending || !node || !template) {
    return
  }
  if (pending.source && pending.sourceHandle) {
    const input = Object.values(template.inputs).find(
      (field) =>
        validateConnection(
          { source: pending.source, sourceHandle: pending.sourceHandle, target: node.id, targetHandle: field.name },
          nodes.value,
          edges.value,
          registry,
          undefined,
          { typeCompatibility: props.typeCompatibility },
        ) === null,
    )
    if (input) {
      onConnect({
        source: pending.source,
        target: node.id,
        sourceHandle: pending.sourceHandle,
        targetHandle: input.name,
      })
    }
    return
  }
  if (pending.target && pending.targetHandle) {
    const output = Object.values(template.outputs).find(
      (field) =>
        validateConnection(
          { source: node.id, sourceHandle: field.name, target: pending.target, targetHandle: pending.targetHandle },
          nodes.value,
          edges.value,
          registry,
          undefined,
          { typeCompatibility: props.typeCompatibility },
        ) === null,
    )
    if (output) {
      onConnect({
        source: node.id,
        target: pending.target,
        sourceHandle: output.name,
        targetHandle: pending.targetHandle,
      })
    }
  }
}

function connectionFromHandles(
  pending: { source: string; target: string; sourceHandle: string | null; targetHandle: string | null },
  handle: { nodeId?: string | null; id?: string | null },
): Connection | null {
  if (!handle.nodeId) {
    return null
  }
  if (pending.source && pending.sourceHandle) {
    return {
      source: pending.source,
      sourceHandle: pending.sourceHandle,
      target: handle.nodeId,
      targetHandle: handle.id ?? null,
    }
  }
  if (pending.target && pending.targetHandle) {
    return {
      source: handle.nodeId,
      sourceHandle: handle.id ?? null,
      target: pending.target,
      targetHandle: pending.targetHandle,
    }
  }
  return null
}

function onConnectEnd(payload: {
  event: MouseEvent | TouchEvent
  connectionState: {
    toNode?: { id: string } | null
    toHandle?: { nodeId?: string | null; id?: string | null } | null
    isValid?: boolean | null
  }
}) {
  const state = payload.connectionState
  if (readonly.value || !pendingConnect.value) {
    return
  }
  if (state.toHandle) {
    if (state.isValid === false) {
      const connection = connectionFromHandles(pendingConnect.value, state.toHandle)
      const error = connection
        ? validateConnection(connection, nodes.value, edges.value, registry, undefined, {
            typeCompatibility: props.typeCompatibility,
          })
        : null
      if (error) {
        showConnectionError(error)
      }
    }
    pendingConnect.value = null
    return
  }
  if (state.toNode?.id) {
    connectToNode(state.toNode.id)
    pendingConnect.value = null
    return
  }
  const event = payload.event as MouseEvent
  pendingPoint.value = flow.screenToFlowPosition({ x: event.clientX, y: event.clientY })
  const from = pendingConnect.value
  pickerFilter.value = (template) => {
    const candidate = candidateNode(template)
    const nextRegistry = new TemplateRegistry([...registry.list(), template])
    nextRegistry.resolveTemplate = registry.resolveTemplate
    nextRegistry.typeCompatibility = registry.typeCompatibility
    if (from.source && from.sourceHandle) {
      return Object.values(template.inputs).some(
        (input) =>
          validateConnection(
            {
              source: from.source,
              sourceHandle: from.sourceHandle,
              target: '__candidate__',
              targetHandle: input.name,
            },
            [...nodes.value, candidate],
            edges.value,
            nextRegistry,
            undefined,
            { typeCompatibility: props.typeCompatibility },
          ) === null,
      )
    }
    if (from.target && from.targetHandle) {
      return Object.values(template.outputs).some(
        (output) =>
          validateConnection(
            {
              source: '__candidate__',
              sourceHandle: output.name,
              target: from.target,
              targetHandle: from.targetHandle,
            },
            [...nodes.value, candidate],
            edges.value,
            nextRegistry,
            undefined,
            { typeCompatibility: props.typeCompatibility },
          ) === null,
      )
    }
    return true
  }
  pickerOpen.value = true
}

function onReconnect(payload: EdgeReconnectEvent) {
  if (readonly.value) {
    return
  }
  const edgeId = payload.edge.id
  const current = edges.value.find((edge) => edge.id === edgeId)
  if (!current) {
    return
  }
  const connection = payload.connection
  if (sameConnection(current, connection)) {
    return
  }
  const error = validateConnection(connection, nodes.value, edges.value, registry, edgeId, {
    typeCompatibility: props.typeCompatibility,
  })
  if (error) {
    showConnectionError(error)
    return
  }
  commitHistory()
  edges.value = edges.value.map((edge) =>
    edge.id === edgeId
      ? {
          ...edge,
          source: connection.source,
          target: connection.target,
          sourceHandle: connection.sourceHandle,
          targetHandle: connection.targetHandle,
          data: { ...edge.data, color: colorFor(connection) },
        }
      : edge,
  )
  invalidateFrom([current.target, connection.target].filter((id): id is string => Boolean(id)))
}

function onReconnectEnd(payload: {
  edge: { id: string; source: string; target: string; sourceHandle?: string | null; targetHandle?: string | null }
  connectionState: {
    toHandle?: { nodeId?: string | null; id?: string | null; type?: string | null } | null
    toNode?: unknown
    isValid?: boolean | null
  }
}) {
  reconnectingEdgeId.value = null
  if (readonly.value) {
    return
  }
  if (payload.connectionState.toHandle || payload.connectionState.toNode) {
    if (payload.connectionState.isValid === false && payload.connectionState.toHandle?.nodeId) {
      const handle = payload.connectionState.toHandle
      const current = payload.edge
      const connection =
        handle.type === 'source'
          ? {
              source: handle.nodeId!,
              sourceHandle: handle.id ?? null,
              target: current.target,
              targetHandle: current.targetHandle ?? null,
            }
          : {
              source: current.source,
              sourceHandle: current.sourceHandle ?? null,
              target: handle.nodeId!,
              targetHandle: handle.id ?? null,
            }
      const error = validateConnection(connection, nodes.value, edges.value, registry, current.id, {
        typeCompatibility: props.typeCompatibility,
      })
      if (error) {
        showConnectionError(error)
      }
    }
    return
  }
  const edgeId = payload.edge.id
  const current = edges.value.find((edge) => edge.id === edgeId)
  if (!current) {
    return
  }
  commitHistory()
  edges.value = edges.value.filter((edge) => edge.id !== edgeId)
  invalidateFrom([current.target])
}

function pickTemplate(template: NodeTemplate) {
  const node = addNode(template, pendingPoint.value ?? undefined)
  const pending = pendingConnect.value
  if (pending?.source && pending.sourceHandle) {
    const input = Object.values(template.inputs).find(
      (field) =>
        validateConnection(
          { source: pending.source, sourceHandle: pending.sourceHandle, target: node.id, targetHandle: field.name },
          nodes.value,
          edges.value,
          registry,
          undefined,
          { typeCompatibility: props.typeCompatibility },
        ) === null,
    )
    if (input) {
      onConnect({
        source: pending.source,
        target: node.id,
        sourceHandle: pending.sourceHandle,
        targetHandle: input.name,
      })
    }
  }
  if (pending?.target && pending.targetHandle) {
    const output = Object.values(template.outputs).find(
      (field) =>
        validateConnection(
          { source: node.id, sourceHandle: field.name, target: pending.target, targetHandle: pending.targetHandle },
          nodes.value,
          edges.value,
          registry,
          undefined,
          { typeCompatibility: props.typeCompatibility },
        ) === null,
    )
    if (output) {
      onConnect({
        source: node.id,
        target: pending.target,
        sourceHandle: output.name,
        targetHandle: pending.targetHandle,
      })
    }
  }
  pickerOpen.value = false
  pickerFilter.value = undefined
  pendingConnect.value = null
  pendingPoint.value = null
  restoreEditorFocus()
}

function toChangeList<T>(changes: T[] | NodeChangeset | EdgeChangeset): T[] {
  if (Array.isArray(changes)) {
    return changes
  }
  return changes.toArray() as T[]
}

function onNodeDragStop() {
  nodeDragging.value = false
  void nextTick(() => {
    emitWorkflow()
  })
}

function onNodesChange(changeset: NodeChange[] | NodeChangeset) {
  const changes = toChangeList<NodeChange>(changeset)
  const removed = readonly.value
    ? new Set<string>()
    : new Set(changes.filter((change) => change.type === 'remove').map((change) => change.id))
  const before = nodes.value
  nodes.value = nodes.value
    .map((node) => {
      const change = changes.find((item) => 'id' in item && item.id === node.id)
      if (!change) {
        return node
      }
      if (!readonly.value && change.type === 'position' && change.position) {
        return { ...node, position: change.position }
      }
      if (change.type === 'select') {
        return { ...node, selected: change.selected }
      }
      return node
    })
    .filter((node) => !removed.has(node.id))
  if (removed.size) {
    const remainingTargets = edges.value.filter((edge) => removed.has(edge.source) && !removed.has(edge.target)).map((edge) => edge.target)
    edges.value = expandConnectorDeletion(before, edges.value, removed)
    invalidateFrom(remainingTargets)
  }
}

function onEdgesChange(changeset: EdgeChange[] | EdgeChangeset) {
  const changes = toChangeList<EdgeChange>(changeset)
  for (const change of changes) {
    if (change.type === 'remove') {
      if (readonly.value) {
        continue
      }
      const display = displayEdges.value.find((edge) => edge.id === change.id)
      const ids = display?.data?.underlyingIds ?? [change.id]
      const targetId = display?.target
      edges.value = edges.value.filter((edge) => !ids.includes(edge.id))
      if (targetId) {
        invalidateFrom([targetId])
      }
    }
    if (change.type === 'select') {
      edges.value = edges.value.map((edge) => (edge.id === change.id ? { ...edge, selected: change.selected } : edge))
    }
  }
}

function deleteSelection() {
  if (readonly.value) {
    return
  }
  commitHistory()
  const removed = new Set(nodes.value.filter((node) => node.selected).map((node) => node.id))
  const selectedEdges = new Set(edges.value.filter((edge) => edge.selected).map((edge) => edge.id))
  if (removed.size) {
    const before = nodes.value
    const remainingTargets = edges.value.filter((edge) => removed.has(edge.source) && !removed.has(edge.target)).map((edge) => edge.target)
    nodes.value = nodes.value.filter((node) => !removed.has(node.id))
    edges.value = expandConnectorDeletion(before, edges.value, removed)
    invalidateFrom(remainingTargets)
  }
  if (selectedEdges.size) {
    const targets = edges.value.filter((edge) => selectedEdges.has(edge.id)).map((edge) => edge.target)
    edges.value = edges.value.filter((edge) => !selectedEdges.has(edge.id))
    invalidateFrom(targets)
  }
}

function loadWorkflow(raw: Workflow | unknown) {
  syncRegistryExtensions()
  const result = parseWorkflow(raw, registry, {
    resolveTemplate: props.resolveTemplate,
    typeCompatibility: props.typeCompatibility,
  })
  workflowName.value = result.workflow.name
  nodes.value = result.workflow.nodes
  edges.value = result.workflow.edges
  exposedFields.value = result.workflow.exposedFields
  viewport.value = result.workflow.viewport
  warnings.value = result.warnings
  syncAllNodePorts()
  recomputeIssues()
  nextTick(() => flow.fitView())
}

function currentWorkflow() {
  return buildWorkflow({
    name: workflowName.value,
    nodes: nodes.value,
    edges: edges.value,
    viewport: flow.getViewport(),
    exposedFields: exposedFields.value,
  })
}

async function runWorkflow() {
  recomputeIssues()
  const typeIssues = issues.value.filter(
    (issue) => issue.message.includes('类型不兼容') || issue.message.includes('基数不兼容'),
  )
  if (typeIssues.length) {
    sideTab.value = 'issues'
    return
  }
  runController.value?.abort()
  const controller = new AbortController()
  runController.value = controller
  const runtime = createRuntime({ executors: { ...demoExecutors, ...props.executors } })
  nodes.value = nodes.value.map((node) => ({
    ...node,
    data: { ...node.data, runStatus: 'idle', runMessage: undefined, runProgress: undefined, previewValue: undefined },
  }))
  const result = await runtime.run(currentWorkflow(), {
    signal: controller.signal,
    onNodeStart(nodeId) {
      if (runController.value !== controller) {
        return
      }
      nodes.value = nodes.value.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, runStatus: 'running', runProgress: undefined } } : node,
      )
    },
    onNodeProgress(nodeId, progress, message) {
      if (runController.value !== controller) {
        return
      }
      nodes.value = nodes.value.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, runProgress: progress, runMessage: message ?? node.data.runMessage } }
          : node,
      )
    },
    onNodeFinish(item) {
      if (runController.value !== controller) {
        return
      }
      nodes.value = nodes.value.map((node) =>
        node.id === item.nodeId
          ? {
              ...node,
              data: {
                ...node.data,
                runStatus: item.status,
                runMessage: item.error,
                runProgress: undefined,
                previewValue: pickPreviewValue(item.outputs),
              },
            }
          : node,
      )
    },
  })
  if (runController.value === controller) {
    runController.value = null
  }
  if (!result.ok) {
    sideTab.value = 'issues'
  }
}

function onCanvasPointer(event: PointerEvent) {
  pointer.value = flow.screenToFlowPosition({ x: event.clientX, y: event.clientY })
}

function openPicker(point?: { x: number; y: number } | null) {
  if (readonly.value) {
    return
  }
  pickerFilter.value = undefined
  pendingConnect.value = null
  pendingPoint.value = point && typeof point.x === 'number' && typeof point.y === 'number' ? point : null
  pickerOpen.value = true
}

function restoreEditorFocus() {
  void nextTick(() => {
    const active = document.activeElement
    if (active && active !== document.body && active !== document.documentElement) {
      return
    }
    root.value?.focus({ preventScroll: true })
  })
}

function closePicker() {
  pickerOpen.value = false
  pickerFilter.value = undefined
  pendingConnect.value = null
  pendingPoint.value = null
  restoreEditorFocus()
}

const pickerHint = computed(() => (pickerFilter.value ? '只显示可连接的节点' : ''))

function isEditableTarget(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest('input, textarea, select, [contenteditable="true"]'))
}

function keyboardBelongsToEditor(event: KeyboardEvent): boolean {
  const rootEl = root.value
  if (!rootEl) {
    return false
  }
  const target = event.target
  if (target instanceof Node && rootEl.contains(target)) {
    return true
  }
  const active = document.activeElement
  if (active && rootEl.contains(active)) {
    return true
  }
  return !active || active === document.body || active === document.documentElement
}

function onPaneClick() {
  menu.value.open = false
  restoreEditorFocus()
}

function onKey(event: KeyboardEvent) {
  if (!keyboardBelongsToEditor(event) || isEditableTarget(event.target)) {
    return
  }
  if (readonly.value) {
    return
  }
  if (event.key === ' ' || (event.shiftKey && event.key.toLowerCase() === 'a')) {
    event.preventDefault()
    event.stopPropagation()
    if (!event.repeat && !pickerOpen.value) {
      openPicker(pointer.value)
    }
  }
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    event.preventDefault()
    void runWorkflow()
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'c') {
    copyNodes()
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'v') {
    pasteKeepsExternal.value = event.shiftKey
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'd') {
    event.preventDefault()
    copyNodes()
    paste(false)
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a') {
    event.preventDefault()
    nodes.value = nodes.value.map((node) => ({ ...node, selected: true }))
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
    event.preventDefault()
    const previous = history.undo(snapshot())
    if (previous) applySnapshot(previous)
  }
  if ((event.ctrlKey || event.metaKey) && (event.key.toLowerCase() === 'y' || (event.shiftKey && event.key.toLowerCase() === 'z'))) {
    event.preventDefault()
    const next = history.redo(snapshot())
    if (next) applySnapshot(next)
  }
  if (event.key === 'Delete' || event.key === 'Backspace') {
    deleteSelection()
  }
}

function canHandleClipboard(event: Event): boolean {
  if (readonly.value || isEditableTarget(event.target) || isEditableTarget(document.activeElement)) {
    return false
  }
  const rootEl = root.value
  if (!rootEl) {
    return false
  }
  const target = event.target
  if (target instanceof Node && rootEl.contains(target)) {
    return true
  }
  const active = document.activeElement
  return Boolean(active && rootEl.contains(active)) || !active || active === document.body || active === document.documentElement
}

function copyNodes() {
  const payload = copySelection(nodes.value, edges.value)
  clipboard.value = payload
  if (!payload.nodes.length) {
    clipboardToken.value = null
    return
  }
  clipboardToken.value = createClipboardToken(createId('clip'))
  void navigator.clipboard?.writeText(clipboardToken.value).catch(() => undefined)
}

function onCopy(event: ClipboardEvent) {
  if (!canHandleClipboard(event)) {
    return
  }
  if (!clipboard.value?.nodes.length || !clipboardToken.value) {
    copyNodes()
  }
  if (!clipboardToken.value) {
    return
  }
  event.clipboardData?.setData('text/plain', clipboardToken.value)
  event.preventDefault()
}

function readClipboardFile(file: File): Promise<FileValue> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      resolve({
        url: String(reader.result ?? ''),
        name: file.name,
        mime: file.type || mimeFromName(file.name),
        size: file.size,
      })
    }
    reader.onerror = () => reject(reader.error ?? new Error('无法读取文件'))
    reader.readAsDataURL(file)
  })
}

function pasteOrigin(): { x: number; y: number } {
  if (pointer.value) {
    return pointer.value
  }
  const rect = canvas.value?.getBoundingClientRect()
  return flow.screenToFlowPosition({
    x: (rect?.left ?? 0) + (rect?.width ?? 800) / 2,
    y: (rect?.top ?? 0) + (rect?.height ?? 600) / 2,
  })
}

function createValueNode(kind: 'image' | 'file' | 'integer' | 'float' | 'string', value: unknown, index: number) {
  const match = findPasteTemplate(registry.list(), kind)
  if (!match) {
    return null
  }
  const origin = pasteOrigin()
  const node = buildNode(match.template, {
    x: origin.x - 160 + index * 36,
    y: origin.y - 40 + index * 36,
  })
  node.data.inputs[match.fieldName] = { name: match.fieldName, value }
  return node
}

async function pasteExternal(data: DataTransfer) {
  const files = [...data.files]
  const created: CiciNode[] = []
  if (files.length) {
    for (const [index, file] of files.entries()) {
      const value = await readClipboardFile(file)
      const node = createValueNode(isImageFile(file) ? 'image' : 'file', value, index)
      if (node) {
        created.push(node)
      }
    }
  } else {
    const classified = classifyPasteText(data.getData('text/plain'))
    if (classified) {
      const node = createValueNode(classified.kind, classified.value, 0)
      if (node) {
        created.push(node)
      }
    }
  }
  if (!created.length) {
    return
  }
  commitHistory()
  const synced = created.map((node) => {
    const template = resolveNodeTemplate(node)
    return template ? syncNodePorts(node, template, edges.value, { preserveUnknown: !props.resolveTemplate }) : node
  })
  nodes.value = [...nodes.value.map((node) => ({ ...node, selected: false })), ...synced.map((node) => ({ ...node, selected: true }))]
}

function onPaste(event: ClipboardEvent) {
  if (!canHandleClipboard(event) || !event.clipboardData) {
    return
  }
  const text = event.clipboardData.getData('text/plain')
  event.preventDefault()
  if (isInternalClipboardText(text, clipboardToken.value) && clipboard.value?.nodes.length) {
    paste(pasteKeepsExternal.value)
    pasteKeepsExternal.value = false
    return
  }
  pasteKeepsExternal.value = false
  void pasteExternal(event.clipboardData)
}

function paste(keepExternal: boolean) {
  if (readonly.value || !clipboard.value) {
    return
  }
  commitHistory()
  const origin = clipboard.value.nodes[0]?.position
  const offset =
    pointer.value && origin
      ? { x: pointer.value.x - origin.x, y: pointer.value.y - origin.y }
      : { x: 40, y: 40 }
  const pasted = pasteClipboard(clipboard.value, offset, keepExternal, edges.value)
  const pastedNodes = invalidateRunState(
    pasted.nodes,
    new Set(pasted.nodes.map((node) => node.id)),
  )
  nodes.value = [...nodes.value.map((node) => ({ ...node, selected: false })), ...pastedNodes]
  edges.value = [...edges.value, ...pasted.edges]
  syncAllNodePorts()
}

function onNodeContext(event: NodeMouseEvent) {
  event.event.preventDefault()
  if (readonly.value) {
    return
  }
  const mouse = event.event as MouseEvent
  menu.value = { open: true, x: mouse.clientX, y: mouse.clientY, nodeId: event.node.id }
}

function onPaneContext(event: MouseEvent) {
  event.preventDefault()
  if (readonly.value) {
    return
  }
  menu.value = { open: true, x: event.clientX, y: event.clientY, nodeId: undefined }
}

function undo() {
  const previous = history.undo(snapshot())
  if (previous) {
    applySnapshot(previous)
  }
}

function redo() {
  const next = history.redo(snapshot())
  if (next) {
    applySnapshot(next)
  }
}

function focusNode(nodeId: string) {
  nodes.value = nodes.value.map((node) => ({ ...node, selected: node.id === nodeId }))
  flow.fitView({ nodes: [{ id: nodeId }], padding: 0.2, maxZoom: flow.getViewport().zoom })
}

function focusIssue(issue: GraphIssue) {
  if (!issue.nodeId) {
    return
  }
  focusNode(issue.nodeId)
}

async function onImportFile(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) {
    return
  }
  loadWorkflow(JSON.parse(await file.text()))
}

onMounted(() => {
  if (props.workflow) {
    loadWorkflow(props.workflow)
  } else {
    const empty = createEmptyWorkflow(workflowName.value)
    workflowName.value = empty.name
  }
  root.value?.focus()
  window.addEventListener('keydown', onKey)
  window.addEventListener('copy', onCopy)
  window.addEventListener('paste', onPaste)
})

watch(
  () => props.templates,
  (templates) => {
    for (const template of templates) {
      registry.register(template)
    }
    syncAllNodePorts()
  },
)

watch(
  () => [props.resolveTemplate, props.typeCompatibility] as const,
  () => {
    syncRegistryExtensions()
    syncAllNodePorts()
    refreshNodeInternals()
  },
)

onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('copy', onCopy)
  window.removeEventListener('paste', onPaste)
  menu.value.open = false
  runController.value?.abort()
})

defineExpose({ loadWorkflow, currentWorkflow, runWorkflow })
</script>

<template>
  <div ref="root" class="cici-flow" :class="{ 'is-readonly': readonly }" tabindex="0">
    <Toolbar
      :workflow-name="workflowName"
      :hide-brand="hideBrand"
      :readonly="readonly"
      @add="openPicker()"
      @fit="flow.fitView()"
      @undo="undo"
      @redo="redo"
      @import="fileInput?.click()"
      @export="downloadWorkflow(currentWorkflow())"
      @run="runWorkflow"
    />
    <div class="cici-flow__body">
      <div ref="canvas" class="cici-flow__canvas" @pointermove="onCanvasPointer">
        <VueFlow
          :class="{ 'is-connecting': Boolean(pendingConnect) }"
          :nodes="(nodes as any)"
          :edges="(displayEdges as any)"
          :node-types="(nodeTypes as any)"
          :edge-types="(edgeTypes as any)"
          :is-valid-connection="isValid"
          :delete-key-code="null"
          :connection-radius="30"
          :nodes-draggable="!readonly"
          :nodes-connectable="!readonly"
          :edges-reconnectable="!readonly"
          :min-zoom="0.1"
          :default-viewport="viewport"
          fit-view-on-init
          elevate-edges-on-select
          :pro-options="{ hideAttribution: true }"
          @nodes-change="onNodesChange"
          @edges-change="onEdgesChange"
          @node-drag-start="nodeDragging = true"
          @node-drag-stop="onNodeDragStop"
          @connect="onConnect"
          @connect-start="onConnectStart"
          @connect-end="onConnectEnd"
          @reconnect-start="onReconnectStart"
          @reconnect="onReconnect"
          @reconnect-end="onReconnectEnd"
          @node-context-menu="onNodeContext"
          @pane-context-menu="onPaneContext"
          @pane-click="onPaneClick"
        >
          <Background />
          <MiniMap />
          <Controls />
          <Panel v-if="!readonly" position="top-left">
            <button type="button" class="cici-add-node" aria-label="添加节点" @click="openPicker()">+</button>
          </Panel>
          <Panel position="bottom-right" class="cici-attribution">ciciflow</Panel>
        </VueFlow>
        <NodePicker
          :open="pickerOpen"
          :templates="pickerTemplates"
          :query-filter="pickerFilter"
          :hint="pickerHint"
          @pick="(template) => pickTemplate(registry.get(template.type) ?? template)"
          @close="closePicker"
        />
        <ContextMenu
          :open="menu.open"
          :x="menu.x"
          :y="menu.y"
          :node-id="menu.nodeId"
          @copy="copyNodes(); menu.open = false"
          @paste="paste(false); menu.open = false"
          @duplicate="copyNodes(); paste(false); menu.open = false"
          @remove="deleteSelection(); menu.open = false"
          @collapse="menu.nodeId && toggleCollapsed(menu.nodeId); menu.open = false"
          @fit="menu.nodeId && flow.fitView({ nodes: [{ id: menu.nodeId }] }); menu.open = false"
          @add="openPicker(flow.screenToFlowPosition({ x: menu.x, y: menu.y })); menu.open = false"
          @connector="registry.get('connector') && addNode(registry.get('connector')!, flow.screenToFlowPosition({ x: menu.x, y: menu.y })); menu.open = false"
          @close="menu.open = false"
        />
      </div>
      <div class="cici-flow__side">
        <t-radio-group v-model="sideTab" class="cici-side-tabs" theme="button" variant="default-filled" size="small">
          <t-radio-button value="form">表单</t-radio-button>
          <t-radio-button value="issues">
            <t-badge
              :count="sideTab === 'issues' ? 0 : issueCount"
              shape="circle"
              size="small"
              :offset="[8, -2]"
            >
              问题
            </t-badge>
          </t-radio-button>
        </t-radio-group>
        <ExposedForm v-if="sideTab === 'form'" @focus="focusNode" />
        <IssueList v-else :issues="issues" :warnings="warnings" @focus="focusIssue" />
      </div>
    </div>
    <input ref="fileInput" type="file" accept="application/json" hidden @change="onImportFile" />
  </div>
</template>
