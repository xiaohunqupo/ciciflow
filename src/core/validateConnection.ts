/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { FieldType } from '../types/field'
import type { CiciEdge, CiciNode, NodeTemplate } from '../types/node'
import type { TypeCompatibility } from '../types/extensions'
import { wouldCreateCycle } from './graph'
import type { TemplateRegistry } from './templates'

export interface ConnectionLike {
  source?: string | null
  target?: string | null
  sourceHandle?: string | null
  targetHandle?: string | null
}

export interface ConnectionOptions {
  typeCompatibility?: TypeCompatibility
  allowUnresolvedHandles?: boolean
}

export function defaultTypeCompatible(source: FieldType, target: FieldType): boolean {
  if (source.name === 'Any' || target.name === 'Any' || source.name === target.name) {
    return true
  }
  if (source.name === 'Integer' && target.name === 'Float') {
    return true
  }
  return (
    (source.name === 'File' && target.name === 'Image') ||
    (source.name === 'Image' && target.name === 'File')
  )
}

function namesCompatible(source: FieldType, target: FieldType, extra?: TypeCompatibility): boolean {
  if (defaultTypeCompatible(source, target)) {
    return true
  }
  return extra ? extra(source, target) : false
}

function cardinalityCompatible(source: FieldType, target: FieldType, targetNodeType: string): boolean {
  if (source.cardinality === 'SINGLE_OR_COLLECTION' || target.cardinality === 'SINGLE_OR_COLLECTION') {
    return true
  }
  if (source.cardinality === target.cardinality) {
    return true
  }
  if (source.cardinality === 'SINGLE' && target.cardinality === 'COLLECTION') {
    return true
  }
  if (source.cardinality === 'COLLECTION' && target.cardinality === 'SINGLE') {
    return targetNodeType === 'iterate'
  }
  return false
}

function resolveOutput(template: NodeTemplate, handle?: string | null) {
  if (!handle) {
    return undefined
  }
  return template.outputs[handle]
}

function resolveInput(template: NodeTemplate, handle?: string | null) {
  if (!handle) {
    return undefined
  }
  return template.inputs[handle]
}

function instanceHandle(
  node: CiciNode,
  handle: string | null | undefined,
  side: 'inputs' | 'outputs',
): boolean {
  return Boolean(handle && node.data[side][handle])
}

interface ResolvedPort {
  type: FieldType
  nodeType: string
}

function isPassthroughNode(node: CiciNode | undefined): boolean {
  return Boolean(
    node &&
      (node.data.kind === 'connector' ||
        node.type === 'connector' ||
        node.data.type === 'any_relay'),
  )
}

function edgesWithConnection(edges: CiciEdge[], connection: ConnectionLike, ignoreEdgeId?: string): CiciEdge[] {
  const base = ignoreEdgeId ? edges.filter((edge) => edge.id !== ignoreEdgeId) : edges
  if (!connection.source || !connection.target) {
    return base
  }
  const exists = base.some(
    (edge) =>
      edge.source === connection.source &&
      edge.target === connection.target &&
      edge.sourceHandle === connection.sourceHandle &&
      edge.targetHandle === connection.targetHandle,
  )
  if (exists) {
    return base
  }
  return [
    ...base,
    {
      id: '__candidate__',
      source: connection.source,
      target: connection.target,
      sourceHandle: connection.sourceHandle,
      targetHandle: connection.targetHandle,
    },
  ]
}

function resolveUpstreamPorts(
  nodeId: string,
  handle: string | null | undefined,
  nodes: CiciNode[],
  edges: CiciEdge[],
  registry: TemplateRegistry,
  seen: Set<string>,
): ResolvedPort[] {
  const node = nodes.find((item) => item.id === nodeId)
  if (!node) {
    return []
  }
  if (!isPassthroughNode(node)) {
    const output = handle ? registry.resolve(node)?.outputs[handle] : undefined
    return output ? [{ type: output.type, nodeType: node.data.type }] : []
  }
  if (seen.has(nodeId)) {
    return []
  }
  seen.add(nodeId)
  const ports: ResolvedPort[] = []
  for (const edge of edges) {
    if (edge.target !== nodeId || (handle && edge.targetHandle !== handle)) {
      continue
    }
    ports.push(...resolveUpstreamPorts(edge.source, edge.sourceHandle, nodes, edges, registry, seen))
  }
  return ports
}

function resolveDownstreamPorts(
  nodeId: string,
  handle: string | null | undefined,
  nodes: CiciNode[],
  edges: CiciEdge[],
  registry: TemplateRegistry,
  seen: Set<string>,
): ResolvedPort[] {
  const node = nodes.find((item) => item.id === nodeId)
  if (!node) {
    return []
  }
  if (!isPassthroughNode(node)) {
    const input = handle ? registry.resolve(node)?.inputs[handle] : undefined
    return input ? [{ type: input.type, nodeType: node.data.type }] : []
  }
  if (seen.has(nodeId)) {
    return []
  }
  seen.add(nodeId)
  const ports: ResolvedPort[] = []
  for (const edge of edges) {
    if (edge.source !== nodeId || (handle && edge.sourceHandle !== handle)) {
      continue
    }
    ports.push(...resolveDownstreamPorts(edge.target, edge.targetHandle, nodes, edges, registry, seen))
  }
  return ports
}

function connectorPathError(
  connection: ConnectionLike,
  nodes: CiciNode[],
  edges: CiciEdge[],
  registry: TemplateRegistry,
  ignoreEdgeId: string | undefined,
  extra?: TypeCompatibility,
): string | null {
  const sourceNode = nodes.find((node) => node.id === connection.source)
  const targetNode = nodes.find((node) => node.id === connection.target)
  if (!isPassthroughNode(sourceNode) && !isPassthroughNode(targetNode)) {
    return null
  }
  const pathEdges = edgesWithConnection(edges, connection, ignoreEdgeId)
  const sources = resolveUpstreamPorts(connection.source!, connection.sourceHandle, nodes, pathEdges, registry, new Set())
  const targets = resolveDownstreamPorts(connection.target!, connection.targetHandle, nodes, pathEdges, registry, new Set())
  for (const source of sources) {
    for (const target of targets) {
      if (!namesCompatible(source.type, target.type, extra)) {
        return `类型不兼容：${source.type.name} 不能连接到 ${target.type.name}`
      }
      if (!cardinalityCompatible(source.type, target.type, target.nodeType)) {
        return `基数不兼容：${source.type.cardinality} 不能连接到 ${target.type.cardinality}`
      }
    }
  }
  return null
}

export function validateConnection(
  connection: ConnectionLike,
  nodes: CiciNode[],
  edges: CiciEdge[],
  registry: TemplateRegistry,
  ignoreEdgeId?: string,
  options?: ConnectionOptions,
): string | null {
  const { source, target, sourceHandle, targetHandle } = connection
  if (!source || !target) {
    return '连接缺少起点或终点'
  }
  if (source === target) {
    return '节点不能连接到自身'
  }

  const sourceNode = nodes.find((node) => node.id === source)
  const targetNode = nodes.find((node) => node.id === target)
  if (!sourceNode || !targetNode) {
    return '连接的节点不存在'
  }
  if (sourceNode.data.collapsed || targetNode.data.collapsed) {
    return '请先展开节点再创建连接'
  }

  const sourceTemplate = registry.resolve(sourceNode)
  const targetTemplate = registry.resolve(targetNode)
  if (!sourceTemplate || !targetTemplate) {
    return '节点模板不存在'
  }

  const output = resolveOutput(sourceTemplate, sourceHandle)
  const input = resolveInput(targetTemplate, targetHandle)
  const unresolved =
    options?.allowUnresolvedHandles &&
    ((!output && instanceHandle(sourceNode, sourceHandle, 'outputs')) ||
      (!input && instanceHandle(targetNode, targetHandle, 'inputs')))

  if (!output && !unresolved) {
    return '起点必须是输出端口'
  }
  if (!input && !unresolved) {
    return '终点必须是输入端口'
  }

  if (output && input) {
    const extra = options?.typeCompatibility ?? registry.typeCompatibility
    if (!namesCompatible(output.type, input.type, extra)) {
      return `类型不兼容：${output.type.name} 不能连接到 ${input.type.name}`
    }
    if (!cardinalityCompatible(output.type, input.type, targetNode.data.type)) {
      return `基数不兼容：${output.type.cardinality} 不能连接到 ${input.type.cardinality}`
    }
    const pathError = connectorPathError(connection, nodes, edges, registry, ignoreEdgeId, extra)
    if (pathError) {
      return pathError
    }
  }

  const allowsFanIn = targetNode.data.type === 'collect' && targetHandle === 'item'
  const occupied = edges.some(
    (edge) =>
      edge.id !== ignoreEdgeId &&
      edge.target === target &&
      edge.targetHandle === targetHandle,
  )
  if (occupied && !allowsFanIn) {
    return '该输入端口已有连接'
  }

  if (wouldCreateCycle(edges, source, target, ignoreEdgeId)) {
    return '连接会形成环'
  }

  return null
}

export function isValidConnection(
  connection: ConnectionLike,
  nodes: CiciNode[],
  edges: CiciEdge[],
  registry: TemplateRegistry,
  ignoreEdgeId?: string,
  options?: ConnectionOptions,
): boolean {
  return validateConnection(connection, nodes, edges, registry, ignoreEdgeId, options) === null
}
