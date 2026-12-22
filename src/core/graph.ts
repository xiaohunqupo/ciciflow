/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { CiciEdge, CiciNode } from '../types/node'

export function wouldCreateCycle(
  edges: CiciEdge[],
  source: string,
  target: string,
  ignoreEdgeId?: string,
): boolean {
  if (source === target) {
    return true
  }
  const outgoing = new Map<string, string[]>()
  for (const edge of edges) {
    if (ignoreEdgeId && edge.id === ignoreEdgeId) {
      continue
    }
    const list = outgoing.get(edge.source) ?? []
    list.push(edge.target)
    outgoing.set(edge.source, list)
  }
  const stack = [target]
  const seen = new Set<string>()
  while (stack.length) {
    const current = stack.pop()!
    if (current === source) {
      return true
    }
    if (seen.has(current)) {
      continue
    }
    seen.add(current)
    for (const next of outgoing.get(current) ?? []) {
      stack.push(next)
    }
  }
  return false
}

export function incomingEdges(edges: CiciEdge[], nodeId: string, handle?: string | null): CiciEdge[] {
  return edges.filter(
    (edge) => edge.target === nodeId && (handle == null || edge.targetHandle === handle),
  )
}

export function outgoingEdges(edges: CiciEdge[], nodeId: string, handle?: string | null): CiciEdge[] {
  return edges.filter(
    (edge) => edge.source === nodeId && (handle == null || edge.sourceHandle === handle),
  )
}

export function findNode(nodes: CiciNode[], id: string): CiciNode | undefined {
  return nodes.find((node) => node.id === id)
}
