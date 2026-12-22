import { describe, expect, it } from 'vitest'
import { buildNode } from '../src/core/buildNode'
import { TemplateRegistry } from '../src/core/templates'
import { buildWorkflow } from '../src/core/workflow'
import { createRuntime } from '../src/runtime/createRuntime'
import { demoExecutors } from '../src/runtime/demoExecutors'
import { demoTemplates } from '../src/templates/builtins'

const registry = new TemplateRegistry(demoTemplates)
const runtime = createRuntime({ executors: demoExecutors })

describe('runtime', () => {
  it('runs concat and add graphs', async () => {
    const left = buildNode(registry.get('string_input')!, { x: 0, y: 0 }, 's1')
    left.data.inputs.value.value = 'Hello'
    const right = buildNode(registry.get('string_input')!, { x: 0, y: 0 }, 's2')
    right.data.inputs.value.value = 'ciciflow'
    const concat = buildNode(registry.get('concat')!, { x: 0, y: 0 }, 'c1')
    concat.data.inputs.separator.value = ', '
    const preview = buildNode(registry.get('preview')!, { x: 0, y: 0 }, 'p1')
    const workflow = buildWorkflow({
      name: 'concat',
      nodes: [left, right, concat, preview],
      edges: [
        { id: 'e1', source: 's1', target: 'c1', sourceHandle: 'value', targetHandle: 'a' },
        { id: 'e2', source: 's2', target: 'c1', sourceHandle: 'value', targetHandle: 'b' },
        { id: 'e3', source: 'c1', target: 'p1', sourceHandle: 'value', targetHandle: 'value' },
      ],
    })
    const result = await runtime.run(workflow)
    expect(result.ok).toBe(true)
    expect(result.outputs.c1.value).toBe('Hello, ciciflow')
    expect(result.preview.p1).toBe('Hello, ciciflow')
  })

  it('iterates a collection and collects results', async () => {
    const list = buildNode(registry.get('number_list')!, { x: 0, y: 0 }, 'list')
    list.data.inputs.values.value = '[1,2,3]'
    const iterate = buildNode(registry.get('iterate')!, { x: 0, y: 0 }, 'it')
    const add = buildNode(registry.get('add')!, { x: 0, y: 0 }, 'add')
    add.data.inputs.b.value = 10
    const collect = buildNode(registry.get('collect')!, { x: 0, y: 0 }, 'col')
    const preview = buildNode(registry.get('preview')!, { x: 0, y: 0 }, 'prev')
    const workflow = buildWorkflow({
      name: 'iterate',
      nodes: [list, iterate, add, collect, preview],
      edges: [
        { id: 'e1', source: 'list', target: 'it', sourceHandle: 'collection', targetHandle: 'collection' },
        { id: 'e2', source: 'it', target: 'add', sourceHandle: 'item', targetHandle: 'a' },
        { id: 'e3', source: 'add', target: 'col', sourceHandle: 'value', targetHandle: 'item' },
        { id: 'e4', source: 'col', target: 'prev', sourceHandle: 'collection', targetHandle: 'value' },
      ],
    })
    const result = await runtime.run(workflow)
    expect(result.ok).toBe(true)
    expect(result.outputs.col.collection).toEqual([11, 12, 13])
    expect(result.preview.prev).toEqual([11, 12, 13])
  })
})
