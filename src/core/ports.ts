/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { FieldInstance } from '../types/field'
import type { CiciEdge, CiciNode, NodeTemplate } from '../types/node'

function ensureInstances(
  fields: NodeTemplate['inputs'],
  current: Record<string, FieldInstance>,
): Record<string, FieldInstance> {
  const next = { ...current }
  for (const field of Object.values(fields)) {
    if (!next[field.name]) {
      next[field.name] = {
        name: field.name,
        value: field.stateful ? field.default : undefined,
      }
    }
  }
  return next
}

export function syncNodePorts(
  node: CiciNode,
  template: NodeTemplate,
  edges: CiciEdge[],
  options?: { preserveUnknown?: boolean },
): CiciNode {
  const inputs = ensureInstances(template.inputs, node.data.inputs)
  const outputs = ensureInstances(template.outputs, node.data.outputs)
  const connectedInputs = new Set(
    edges.filter((edge) => edge.target === node.id && edge.targetHandle).map((edge) => edge.targetHandle as string),
  )
  const connectedOutputs = new Set(
    edges.filter((edge) => edge.source === node.id && edge.sourceHandle).map((edge) => edge.sourceHandle as string),
  )
  const preserveUnknown = Boolean(options?.preserveUnknown)

  for (const name of Object.keys(inputs)) {
    if (!(name in template.inputs) && !connectedInputs.has(name) && !preserveUnknown) {
      delete inputs[name]
    }
  }
  for (const name of Object.keys(outputs)) {
    if (!(name in template.outputs) && !connectedOutputs.has(name) && !preserveUnknown) {
      delete outputs[name]
    }
  }

  return {
    ...node,
    data: {
      ...node.data,
      inputs,
      outputs,
      preview: template.preview ?? node.data.preview,
    },
  }
}

export function collectDownstream(nodeId: string, edges: CiciEdge[]): Set<string> {
  const found = new Set<string>([nodeId])
  const stack = [nodeId]
  while (stack.length) {
    const current = stack.pop()!
    for (const edge of edges) {
      if (edge.source === current && !found.has(edge.target)) {
        found.add(edge.target)
        stack.push(edge.target)
      }
    }
  }
  return found
}

export function invalidateRunState(nodes: CiciNode[], ids: Set<string>): CiciNode[] {
  return nodes.map((node) =>
    ids.has(node.id)
      ? {
          ...node,
          data: {
            ...node.data,
            runStatus: 'idle',
            runMessage: undefined,
            runProgress: undefined,
            previewValue: undefined,
          },
        }
      : node,
  )
}
