/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { CiciEdge, CiciNode } from '../types/node'
import type { TemplateResolver, TypeCompatibility } from '../types/extensions'
import type { ExposedField, Workflow, WorkflowLoadResult, WorkflowViewport } from '../types/workflow'
import { WORKFLOW_SCHEMA_VERSION } from '../types/workflow'
import { cloneData } from './clone'
import { DRAG_HANDLE_CLASS } from './ids'
import { syncNodePorts } from './ports'
import { workflowSchema } from './schema'
import type { TemplateRegistry } from './templates'
import { validateConnection } from './validateConnection'

export interface ParseWorkflowOptions {
  resolveTemplate?: TemplateResolver
  typeCompatibility?: TypeCompatibility
}

export function createEmptyWorkflow(name = 'Untitled'): Workflow {
  return {
    schemaVersion: WORKFLOW_SCHEMA_VERSION,
    name,
    description: '',
    nodes: [],
    edges: [],
    viewport: { x: 0, y: 0, zoom: 1 },
    exposedFields: [],
  }
}

function sanitizeNode(node: CiciNode): CiciNode {
  return {
    id: node.id,
    type: node.type,
    position: { x: node.position.x, y: node.position.y },
    dragHandle: node.dragHandle ?? `.${DRAG_HANDLE_CLASS}`,
    data: {
      type: node.data.type,
      title: node.data.title,
      version: node.data.version,
      kind: node.data.kind,
      inputs: cloneData(node.data.inputs),
      outputs: cloneData(node.data.outputs),
      collapsed: Boolean(node.data.collapsed),
      notes: node.data.notes,
      extra: node.data.extra ? cloneData(node.data.extra) : undefined,
      preview: node.data.preview,
    },
  }
}

function sanitizeEdge(edge: CiciEdge): CiciEdge {
  return {
    id: edge.id,
    source: edge.source,
    target: edge.target,
    sourceHandle: edge.sourceHandle,
    targetHandle: edge.targetHandle,
    type: 'default',
    data: edge.data?.color ? { color: edge.data.color } : undefined,
  }
}

export function buildWorkflow(args: {
  name: string
  description?: string
  nodes: CiciNode[]
  edges: CiciEdge[]
  viewport?: WorkflowViewport
  exposedFields?: ExposedField[]
}): Workflow {
  return {
    schemaVersion: WORKFLOW_SCHEMA_VERSION,
    name: args.name,
    description: args.description ?? '',
    nodes: args.nodes.map(sanitizeNode),
    edges: args.edges
      .filter((edge) => edge.type !== 'collapsed')
      .map(sanitizeEdge),
    viewport: args.viewport ?? { x: 0, y: 0, zoom: 1 },
    exposedFields: args.exposedFields ?? [],
  }
}

export function serializeWorkflow(workflow: Workflow): string {
  return JSON.stringify(workflow, null, 2)
}

export function parseWorkflow(
  raw: unknown,
  registry: TemplateRegistry,
  options?: ParseWorkflowOptions,
): WorkflowLoadResult {
  const parsed = workflowSchema.parse(typeof raw === 'string' ? JSON.parse(raw) : raw)
  const warnings: string[] = []
  const previousResolver = registry.resolveTemplate
  const previousCompatibility = registry.typeCompatibility
  if (options?.resolveTemplate) {
    registry.resolveTemplate = options.resolveTemplate
  }
  if (options?.typeCompatibility) {
    registry.typeCompatibility = options.typeCompatibility
  }
  try {
    return parseWorkflowBody(parsed, registry, options, warnings)
  } finally {
    registry.resolveTemplate = previousResolver
    registry.typeCompatibility = previousCompatibility
  }
}

function parseWorkflowBody(
  parsed: ReturnType<typeof workflowSchema.parse>,
  registry: TemplateRegistry,
  options: ParseWorkflowOptions | undefined,
  warnings: string[],
): WorkflowLoadResult {
  let nodes: CiciNode[] = parsed.nodes.map((node) => ({
    ...node,
    dragHandle: node.dragHandle ?? `.${DRAG_HANDLE_CLASS}`,
    data: {
      ...node.data,
      collapsed: node.data.collapsed ?? false,
      runStatus: 'idle' as const,
      runMessage: undefined,
      runProgress: undefined,
      previewValue: undefined,
    },
  }))
  nodes = nodes.map((node) => {
    const template = registry.resolve(node)
    return template
      ? syncNodePorts(node, template, parsed.edges, { preserveUnknown: !registry.resolveTemplate })
      : node
  })

  const kept: CiciEdge[] = []
  for (const edge of parsed.edges) {
    const source = nodes.find((node) => node.id === edge.source)
    const target = nodes.find((node) => node.id === edge.target)
    if (!source || !target) {
      warnings.push(`已丢弃无效连线 ${edge.id}：节点不存在`)
      continue
    }
    const sourceTemplate = registry.resolve(source)
    const targetTemplate = registry.resolve(target)
    if (!sourceTemplate || !targetTemplate) {
      warnings.push(`已丢弃无效连线 ${edge.id}：节点模板不存在`)
      continue
    }
    const sourceHandleOk =
      !edge.sourceHandle ||
      edge.sourceHandle in sourceTemplate.outputs ||
      edge.sourceHandle in source.data.outputs ||
      edge.sourceHandle === '__collapsed_out'
    const targetHandleOk =
      !edge.targetHandle ||
      edge.targetHandle in targetTemplate.inputs ||
      edge.targetHandle in target.data.inputs ||
      edge.targetHandle === '__collapsed_in'
    if (!sourceHandleOk) {
      warnings.push(`已丢弃无效连线 ${edge.id}：输出端口不存在`)
      continue
    }
    if (!targetHandleOk) {
      warnings.push(`已丢弃无效连线 ${edge.id}：输入端口不存在`)
      continue
    }
    const error = validateConnection(edge, nodes, kept, registry, undefined, {
      typeCompatibility: options?.typeCompatibility ?? registry.typeCompatibility,
      allowUnresolvedHandles: true,
    })
    if (error && sourceTemplate && targetTemplate) {
      // Keep structurally valid edges even if currently collapsed; type errors still drop.
      if (error.includes('展开')) {
        kept.push(edge)
        continue
      }
      const unresolved =
        (edge.sourceHandle && !(edge.sourceHandle in sourceTemplate.outputs) && edge.sourceHandle in source.data.outputs) ||
        (edge.targetHandle && !(edge.targetHandle in targetTemplate.inputs) && edge.targetHandle in target.data.inputs)
      if (unresolved) {
        kept.push(edge)
        continue
      }
      warnings.push(`已丢弃无效连线 ${edge.id}：${error}`)
      continue
    }
    kept.push(edge)
  }

  const nodeIds = new Set(nodes.map((node) => node.id))
  const exposedFields = parsed.exposedFields.filter((field) => {
    if (!nodeIds.has(field.nodeId)) {
      warnings.push(`已移除失效的暴露字段 ${field.nodeId}.${field.fieldName}`)
      return false
    }
    return true
  })

  for (const node of nodes) {
    if (!registry.get(node.data.type)) {
      warnings.push(`节点 ${node.data.title} 使用了未知类型 ${node.data.type}`)
    }
  }

  return {
    workflow: {
      schemaVersion: parsed.schemaVersion,
      name: parsed.name,
      description: parsed.description,
      nodes,
      edges: kept,
      viewport: parsed.viewport,
      exposedFields,
    },
    warnings,
  }
}

export function downloadWorkflow(workflow: Workflow, filename = `${workflow.name || 'workflow'}.json`): void {
  const blob = new Blob([serializeWorkflow(workflow)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}
