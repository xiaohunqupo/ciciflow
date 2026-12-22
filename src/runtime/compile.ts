/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import { expandConnectorDeletion } from '../core/collapse'
import type { CiciEdge, CiciNode } from '../types/node'
import type { Workflow } from '../types/workflow'

export interface ExecutionNode {
  id: string
  type: string
  kind?: string
  preview?: boolean
  extra?: Record<string, unknown>
  inputs: Record<string, unknown>
}

export interface ExecutionEdge {
  source: string
  sourceHandle: string
  target: string
  targetHandle: string
}

export interface ExecutionGraph {
  nodes: ExecutionNode[]
  edges: ExecutionEdge[]
}

export function compileWorkflow(workflow: Pick<Workflow, 'nodes' | 'edges'>): ExecutionGraph {
  const connectors = workflow.nodes.filter((node) => node.data.kind === 'connector')
  const removed = new Set(connectors.map((node) => node.id))
  const edges = expandConnectorDeletion(workflow.nodes, workflow.edges, removed).filter(
    (edge) => !removed.has(edge.source) && !removed.has(edge.target),
  )
  const nodes = workflow.nodes
    .filter((node) => node.data.kind !== 'connector' && node.data.kind !== 'notes')
    .map((node) => ({
      id: node.id,
      type: node.data.type,
      kind: node.data.kind,
      preview: Boolean(node.data.preview || node.data.kind === 'preview'),
      extra: node.data.extra,
      inputs: Object.fromEntries(
        Object.entries(node.data.inputs).map(([name, field]) => [name, field.value]),
      ),
    }))

  return {
    nodes,
    edges: edges
      .filter((edge) => edge.sourceHandle && edge.targetHandle)
      .map((edge) => ({
        source: edge.source,
        sourceHandle: edge.sourceHandle as string,
        target: edge.target,
        targetHandle: edge.targetHandle as string,
      })),
  }
}

export function cloneGraph(nodes: CiciNode[], edges: CiciEdge[]): { nodes: CiciNode[]; edges: CiciEdge[] } {
  return {
    nodes: JSON.parse(JSON.stringify(nodes)),
    edges: JSON.parse(JSON.stringify(edges)),
  }
}
