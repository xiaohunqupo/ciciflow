/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import * as z from 'zod'
import { CARDINALITIES } from '../types/field'
import { WORKFLOW_SCHEMA_VERSION } from '../types/workflow'

export const fieldTypeSchema = z.object({
  name: z.string().min(1),
  cardinality: z.enum(CARDINALITIES),
})

export const fieldInstanceSchema = z.object({
  name: z.string().min(1),
  value: z.unknown().optional(),
})

export const nodeDataSchema = z.object({
  type: z.string().min(1),
  title: z.string(),
  version: z.string(),
  kind: z.enum(['cici', 'notes', 'preview', 'connector']),
  inputs: z.record(z.string(), fieldInstanceSchema),
  outputs: z.record(z.string(), fieldInstanceSchema),
  collapsed: z.boolean().default(false),
  notes: z.string().optional(),
  extra: z.record(z.string(), z.unknown()).optional(),
  preview: z.boolean().optional(),
  runStatus: z.enum(['idle', 'running', 'success', 'error']).optional(),
  runMessage: z.string().optional(),
  runProgress: z.number().optional(),
  previewValue: z.unknown().optional(),
})

export const nodeSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['cici', 'notes', 'preview', 'connector']),
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
  data: nodeDataSchema,
  selected: z.boolean().optional(),
  dragHandle: z.string().optional(),
})

export const edgeSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  target: z.string().min(1),
  sourceHandle: z.string().nullable().optional(),
  targetHandle: z.string().nullable().optional(),
  type: z.string().optional(),
  label: z.string().optional(),
  data: z.record(z.string(), z.unknown()).optional(),
})

export const workflowSchema = z.object({
  schemaVersion: z.number().int().default(WORKFLOW_SCHEMA_VERSION),
  name: z.string().default('Untitled'),
  description: z.string().default(''),
  nodes: z.array(nodeSchema),
  edges: z.array(edgeSchema),
  viewport: z
    .object({
      x: z.number(),
      y: z.number(),
      zoom: z.number(),
    })
    .default({ x: 0, y: 0, zoom: 1 }),
  exposedFields: z
    .array(
      z.object({
        nodeId: z.string(),
        fieldName: z.string(),
      }),
    )
    .default([]),
})
