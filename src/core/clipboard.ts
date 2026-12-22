/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { CiciEdge, CiciNode } from '../types/node'
import { cloneData } from './clone'
import { createId } from './ids'

export interface ClipboardPayload {
  nodes: CiciNode[]
  edges: CiciEdge[]
}

export function copySelection(nodes: CiciNode[], edges: CiciEdge[]): ClipboardPayload {
  const selected = nodes.filter((node) => node.selected)
  const ids = new Set(selected.map((node) => node.id))
  return {
    nodes: cloneData(selected),
    edges: cloneData(edges.filter((edge) => ids.has(edge.source) && ids.has(edge.target))),
  }
}

export function pasteClipboard(
  payload: ClipboardPayload,
  offset: { x: number; y: number },
  keepExternal: boolean,
  existingEdges: CiciEdge[],
): ClipboardPayload {
  const idMap = new Map<string, string>()
  const nodes = payload.nodes.map((node) => {
    const id = createId(node.data.type)
    idMap.set(node.id, id)
    return {
      ...cloneData(node),
      id,
      selected: true,
      position: { x: node.position.x + offset.x, y: node.position.y + offset.y },
    }
  })
  const edges = payload.edges.map((edge) => ({
    ...cloneData(edge),
    id: createId('edge'),
    source: idMap.get(edge.source) ?? edge.source,
    target: idMap.get(edge.target) ?? edge.target,
    selected: false,
  }))

  if (keepExternal) {
    for (const edge of existingEdges) {
      const sourceCopied = idMap.has(edge.source)
      const targetCopied = idMap.has(edge.target)
      if (sourceCopied === targetCopied) {
        continue
      }
      edges.push({
        ...cloneData(edge),
        id: createId('edge'),
        source: idMap.get(edge.source) ?? edge.source,
        target: idMap.get(edge.target) ?? edge.target,
        selected: false,
      })
    }
  }

  return { nodes, edges }
}
