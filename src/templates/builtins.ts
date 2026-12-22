/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import { defineNodeTemplate } from '../core/templates'
import type { NodeTemplate } from '../types/node'

export const utilityTemplates: NodeTemplate[] = [
  defineNodeTemplate({
    type: 'notes',
    title: 'Notes',
    description: '便签，用于说明工作流',
    category: 'Utility',
    kind: 'notes',
    tags: ['notes', 'comment'],
  }),
  defineNodeTemplate({
    type: 'preview',
    title: 'Preview',
    description: '预览最近一次输出',
    category: 'Utility',
    kind: 'preview',
    tags: ['preview'],
    inputs: {
      value: { title: 'Value', type: 'Any', required: false, cardinality: 'SINGLE_OR_COLLECTION' },
    },
  }),
  defineNodeTemplate({
    type: 'connector',
    title: 'Connector',
    description: '中转连接，编译时展开为直接边',
    category: 'Utility',
    kind: 'connector',
    tags: ['connector'],
    inputs: {
      value: { title: 'In', type: 'Any', required: false, cardinality: 'SINGLE_OR_COLLECTION' },
    },
    outputs: {
      value: { title: 'Out', type: 'Any', cardinality: 'SINGLE_OR_COLLECTION' },
    },
  }),
  defineNodeTemplate({
    type: 'iterate',
    title: 'Iterate',
    description: '按集合逐项输出',
    category: 'Collection',
    tags: ['iterate', 'collection'],
    inputs: {
      collection: { title: 'Collection', type: 'Any', cardinality: 'COLLECTION', required: true },
    },
    outputs: {
      item: { title: 'Item', type: 'Any', cardinality: 'SINGLE' },
      index: { title: 'Index', type: 'Integer' },
      total: { title: 'Total', type: 'Integer' },
    },
  }),
  defineNodeTemplate({
    type: 'collect',
    title: 'Collect',
    description: '把多次迭代结果汇总为集合',
    category: 'Collection',
    tags: ['collect', 'collection'],
    inputs: {
      item: { title: 'Item', type: 'Any', required: false },
    },
    outputs: {
      collection: { title: 'Collection', type: 'Any', cardinality: 'COLLECTION' },
    },
  }),
]

export const demoTemplates: NodeTemplate[] = [
  defineNodeTemplate({
    type: 'string_input',
    title: 'String Input',
    description: '输出字符串',
    category: 'Input',
    tags: ['string', 'input'],
    inputs: {
      value: { title: 'Value', type: 'String', default: '', ui: 'textarea' },
    },
    outputs: {
      value: { title: 'Value', type: 'String' },
    },
  }),
  defineNodeTemplate({
    type: 'number_input',
    title: 'Number Input',
    description: '输出数字',
    category: 'Input',
    tags: ['number', 'input'],
    inputs: {
      value: { title: 'Value', type: 'Float', default: 0, ui: 'input' },
    },
    outputs: {
      value: { title: 'Value', type: 'Float' },
    },
  }),
  defineNodeTemplate({
    type: 'image_input',
    title: 'Image Input',
    description: '输入图片 URL 或本地文件',
    category: 'Input',
    tags: ['image', 'input'],
    inputs: {
      image: { title: 'Image', type: 'Image', required: false },
    },
    outputs: {
      image: { title: 'Image', type: 'Image' },
    },
  }),
  defineNodeTemplate({
    type: 'concat',
    title: 'Concat',
    description: '拼接两个字符串',
    category: 'Text',
    tags: ['string', 'concat'],
    inputs: {
      a: { title: 'A', type: 'String', default: '' },
      b: { title: 'B', type: 'String', default: '' },
      separator: { title: 'Separator', type: 'String', default: '', required: false },
    },
    outputs: {
      value: { title: 'Value', type: 'String' },
    },
  }),
  defineNodeTemplate({
    type: 'add',
    title: 'Add',
    description: '两数相加',
    category: 'Math',
    tags: ['number', 'add'],
    inputs: {
      a: { title: 'A', type: 'Float', default: 0 },
      b: { title: 'B', type: 'Float', default: 0 },
    },
    outputs: {
      value: { title: 'Value', type: 'Float' },
    },
  }),
  defineNodeTemplate({
    type: 'image_preview',
    title: 'Image Preview',
    description: '预览图片',
    category: 'Image',
    tags: ['image', 'preview'],
    inputs: {
      image: { title: 'Image', type: 'Image', required: true },
    },
    outputs: {
      image: { title: 'Image', type: 'Image' },
    },
  }),
  defineNodeTemplate({
    type: 'any_relay',
    title: 'Any Relay',
    description: '任意类型中转',
    category: 'Utility',
    tags: ['any'],
    inputs: {
      value: { title: 'Value', type: 'Any', required: false, cardinality: 'SINGLE_OR_COLLECTION' },
    },
    outputs: {
      value: { title: 'Value', type: 'Any', cardinality: 'SINGLE_OR_COLLECTION' },
    },
  }),
  defineNodeTemplate({
    type: 'number_list',
    title: 'Number List',
    description: '输出数字集合',
    category: 'Input',
    tags: ['collection'],
    inputs: {
      values: {
        title: 'Values',
        type: 'Json',
        default: '[1, 2, 3]',
        ui: 'textarea',
      },
    },
    outputs: {
      collection: { title: 'Collection', type: 'Float', cardinality: 'COLLECTION' },
    },
  }),
  ...utilityTemplates,
]
