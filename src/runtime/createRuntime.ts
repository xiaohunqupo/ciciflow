/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { Workflow } from '../types/workflow'
import { compileWorkflow, type ExecutionGraph } from './compile'
import { isPreviewNode, pickPreviewValue } from './previewValue'

export interface NodeExecutorContext {
  nodeId: string
  type: string
  extra?: Record<string, unknown>
  signal?: AbortSignal
  onProgress?: (progress: number, message?: string) => void
}

export type NodeExecutor = (
  inputs: Record<string, unknown>,
  context: NodeExecutorContext,
) => Record<string, unknown> | Promise<Record<string, unknown>>

export interface RuntimeNodeResult {
  nodeId: string
  type: string
  status: 'success' | 'error'
  outputs?: Record<string, unknown>
  error?: string
}

export interface RuntimeResult {
  ok: boolean
  outputs: Record<string, Record<string, unknown>>
  nodes: RuntimeNodeResult[]
  preview: Record<string, unknown>
}

export interface RuntimeHooks {
  onNodeStart?: (nodeId: string) => void
  onNodeProgress?: (nodeId: string, progress: number, message?: string) => void
  onNodeFinish?: (result: RuntimeNodeResult) => void
}

export interface RuntimeRunOptions extends RuntimeHooks {
  signal?: AbortSignal
}

function incoming(graph: ExecutionGraph, nodeId: string) {
  return graph.edges.filter((edge) => edge.target === nodeId)
}

function resolveInputs(
  graph: ExecutionGraph,
  nodeId: string,
  stored: Record<string, unknown>,
  values: Record<string, Record<string, unknown>>,
): Record<string, unknown> {
  const inputs = { ...stored }
  for (const edge of incoming(graph, nodeId)) {
    const sourceOutputs = values[edge.source]
    if (sourceOutputs && edge.sourceHandle in sourceOutputs) {
      inputs[edge.targetHandle] = sourceOutputs[edge.sourceHandle]
    }
  }
  return inputs
}

function findBody(graph: ExecutionGraph, iterateId: string): { body: Set<string>; collectIds: string[] } {
  const body = new Set<string>()
  const collectIds: string[] = []
  const stack = graph.edges.filter((edge) => edge.source === iterateId).map((edge) => edge.target)
  while (stack.length) {
    const id = stack.pop()!
    const node = graph.nodes.find((item) => item.id === id)
    if (!node || body.has(id)) {
      continue
    }
    if (node.type === 'collect') {
      collectIds.push(id)
      continue
    }
    body.add(id)
    for (const edge of graph.edges.filter((item) => item.source === id)) {
      stack.push(edge.target)
    }
  }
  return { body, collectIds }
}

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new Error('运行已取消')
  }
}

export function createRuntime(options: { executors: Record<string, NodeExecutor> }) {
  async function runNode(
    graph: ExecutionGraph,
    nodeId: string,
    values: Record<string, Record<string, unknown>>,
    results: RuntimeNodeResult[],
    preview: Record<string, unknown>,
    hooks?: RuntimeRunOptions,
  ): Promise<void> {
    const node = graph.nodes.find((item) => item.id === nodeId)
    if (!node) {
      return
    }
    throwIfAborted(hooks?.signal)
    hooks?.onNodeStart?.(nodeId)
    const executor = options.executors[node.type]
    const inputs = resolveInputs(graph, nodeId, node.inputs, values)
    try {
      if (!executor && !isPreviewNode(node)) {
        throw new Error(`未注册执行器：${node.type}`)
      }
      const outputs = executor
        ? await executor(inputs, {
            nodeId,
            type: node.type,
            extra: node.extra,
            signal: hooks?.signal,
            onProgress: (progress, message) => hooks?.onNodeProgress?.(nodeId, progress, message),
          })
        : Object.keys(inputs).length
          ? { ...inputs }
          : {}
      throwIfAborted(hooks?.signal)
      values[nodeId] = outputs
      if (isPreviewNode(node)) {
        preview[nodeId] = pickPreviewValue(outputs, inputs)
      }
      const result: RuntimeNodeResult = { nodeId, type: node.type, status: 'success', outputs }
      results.push(result)
      hooks?.onNodeFinish?.(result)
    } catch (error) {
      const result: RuntimeNodeResult = {
        nodeId,
        type: node.type,
        status: 'error',
        error: error instanceof Error ? error.message : String(error),
      }
      results.push(result)
      hooks?.onNodeFinish?.(result)
      throw error
    }
  }

  async function run(workflow: Workflow, hooks?: RuntimeRunOptions): Promise<RuntimeResult> {
    const graph = compileWorkflow(workflow)
    const values: Record<string, Record<string, unknown>> = {}
    const results: RuntimeNodeResult[] = []
    const preview: Record<string, unknown> = {}
    const done = new Set<string>()
    const iterateBodies = new Map<string, { body: Set<string>; collectIds: string[] }>()

    for (const node of graph.nodes) {
      if (node.type === 'iterate') {
        iterateBodies.set(node.id, findBody(graph, node.id))
      }
    }
    const deferred = new Set<string>()
    for (const info of iterateBodies.values()) {
      for (const id of info.body) {
        deferred.add(id)
      }
      for (const id of info.collectIds) {
        deferred.add(id)
      }
    }

    const pending = new Set(graph.nodes.map((node) => node.id))
    try {
      while (pending.size) {
        throwIfAborted(hooks?.signal)
        const ready = [...pending].filter((id) => {
          if (deferred.has(id)) {
            return false
          }
          return incoming(graph, id).every((edge) => done.has(edge.source))
        })
        if (!ready.length) {
          const leftoverIterate = [...pending].find((id) => iterateBodies.has(id))
          if (!leftoverIterate) {
            throw new Error('图中存在无法执行的节点，可能缺少输入或存在环')
          }
          ready.push(leftoverIterate)
        }

        for (const id of ready) {
          const node = graph.nodes.find((item) => item.id === id)!
          if (node.type === 'iterate') {
            await runNode(graph, id, values, results, preview, hooks)
            const collection = values[id]?.collection
            if (!Array.isArray(collection)) {
              throw new Error('Iterate 需要集合输入')
            }
            const info = iterateBodies.get(id)!
            const buckets = new Map<string, unknown[]>()
            for (const collectId of info.collectIds) {
              buckets.set(collectId, [])
            }
            for (let index = 0; index < collection.length; index += 1) {
              throwIfAborted(hooks?.signal)
              values[id] = {
                item: collection[index],
                index,
                total: collection.length,
                collection,
              }
              for (const bodyId of info.body) {
                values[bodyId] = {}
              }
              const bodyPending = new Set(info.body)
              while (bodyPending.size) {
                const bodyReady = [...bodyPending].filter((bodyId) =>
                  incoming(graph, bodyId).every(
                    (edge) =>
                      edge.source === id ||
                      done.has(edge.source) ||
                      !info.body.has(edge.source) ||
                      !bodyPending.has(edge.source),
                  ),
                )
                if (!bodyReady.length) {
                  throw new Error('迭代子图无法排序')
                }
                for (const bodyId of bodyReady) {
                  await runNode(graph, bodyId, values, results, preview, hooks)
                  bodyPending.delete(bodyId)
                }
              }
              for (const collectId of info.collectIds) {
                const collectInputs = resolveInputs(
                  graph,
                  collectId,
                  graph.nodes.find((item) => item.id === collectId)!.inputs,
                  values,
                )
                buckets.get(collectId)!.push(collectInputs.item)
              }
            }
            for (const collectId of info.collectIds) {
              hooks?.onNodeStart?.(collectId)
              values[collectId] = { collection: buckets.get(collectId) ?? [] }
              const result: RuntimeNodeResult = {
                nodeId: collectId,
                type: 'collect',
                status: 'success',
                outputs: values[collectId],
              }
              results.push(result)
              hooks?.onNodeFinish?.(result)
              done.add(collectId)
              pending.delete(collectId)
              deferred.delete(collectId)
            }
            for (const bodyId of info.body) {
              done.add(bodyId)
              pending.delete(bodyId)
              deferred.delete(bodyId)
            }
          } else {
            await runNode(graph, id, values, results, preview, hooks)
          }
          done.add(id)
          pending.delete(id)
        }
      }
      return { ok: true, outputs: values, nodes: results, preview }
    } catch {
      return { ok: false, outputs: values, nodes: results, preview }
    }
  }

  return { run, compile: compileWorkflow }
}
