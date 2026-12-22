/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { CiciEdge, CiciNode } from '../types/node'
import { COLLAPSED_IN, COLLAPSED_OUT } from './ids'

export function toDisplayEdges(nodes: CiciNode[], edges: CiciEdge[]): CiciEdge[] {
  const collapsed = new Set(nodes.filter((node) => node.data.collapsed).map((node) => node.id))
  const grouped = new Map<string, CiciEdge[]>()
  const display: CiciEdge[] = []

  for (const edge of edges) {
    const sourceCollapsed = collapsed.has(edge.source)
    const targetCollapsed = collapsed.has(edge.target)
    if (sourceCollapsed && targetCollapsed) {
      const key = `${edge.source}->${edge.target}`
      const list = grouped.get(key) ?? []
      list.push(edge)
      grouped.set(key, list)
      continue
    }
    display.push({
      ...edge,
      sourceHandle: sourceCollapsed ? COLLAPSED_OUT : edge.sourceHandle,
      targetHandle: targetCollapsed ? COLLAPSED_IN : edge.targetHandle,
    })
  }

  for (const [key, list] of grouped) {
    const [source, target] = key.split('->')
    display.push({
      id: `collapsed:${key}`,
      source,
      target,
      sourceHandle: COLLAPSED_OUT,
      targetHandle: COLLAPSED_IN,
      type: 'collapsed',
      label: list.length > 1 ? String(list.length) : undefined,
      data: {
        count: list.length,
        underlyingIds: list.map((edge) => edge.id),
        color: '#94a3b8',
      },
    })
  }

  return display
}

export function expandConnectorDeletion(nodes: CiciNode[], edges: CiciEdge[], removedIds: Set<string>): CiciEdge[] {
  let next = edges.filter((edge) => !removedIds.has(edge.source) && !removedIds.has(edge.target))
  const connectors = nodes.filter((node) => removedIds.has(node.id) && node.data.kind === 'connector')
  for (const connector of connectors) {
    const incoming = edges.filter((edge) => edge.target === connector.id)
    const outgoing = edges.filter((edge) => edge.source === connector.id)
    for (const inn of incoming) {
      for (const out of outgoing) {
        if (inn.source === out.target) {
          continue
        }
        next.push({
          id: `${inn.id}__${out.id}`,
          source: inn.source,
          target: out.target,
          sourceHandle: inn.sourceHandle,
          targetHandle: out.targetHandle,
          type: 'default',
          data: inn.data,
        })
      }
    }
  }
  return next
}
