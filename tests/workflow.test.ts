import { describe, expect, it } from 'vitest'
import { buildNode } from '../src/core/buildNode'
import { toDisplayEdges } from '../src/core/collapse'
import { TemplateRegistry } from '../src/core/templates'
import { buildWorkflow, parseWorkflow, serializeWorkflow } from '../src/core/workflow'
import { demoTemplates } from '../src/templates/builtins'

const registry = new TemplateRegistry(demoTemplates)

describe('workflow serde', () => {
  it('roundtrips nodes, edges and field values', () => {
    const source = buildNode(registry.get('string_input')!, { x: 10, y: 20 }, 'n1')
    source.data.inputs.value.value = 'hello'
    const target = buildNode(registry.get('concat')!, { x: 200, y: 20 }, 'n2')
    const workflow = buildWorkflow({
      name: 'demo',
      nodes: [source, target],
      edges: [
        {
          id: 'e1',
          source: 'n1',
          target: 'n2',
          sourceHandle: 'value',
          targetHandle: 'a',
        },
      ],
    })
    const loaded = parseWorkflow(serializeWorkflow(workflow), registry)
    expect(loaded.warnings).toEqual([])
    expect(loaded.workflow.nodes).toHaveLength(2)
    expect(loaded.workflow.edges).toHaveLength(1)
    expect(loaded.workflow.nodes[0]?.data.inputs.value.value).toBe('hello')
  })

  it('drops edges whose handles do not exist', () => {
    const source = buildNode(registry.get('string_input')!, { x: 0, y: 0 }, 'n1')
    const target = buildNode(registry.get('concat')!, { x: 0, y: 0 }, 'n2')
    const loaded = parseWorkflow(
      {
        schemaVersion: 1,
        name: 'bad',
        description: '',
        nodes: [source, target],
        edges: [{ id: 'e1', source: 'n1', target: 'n2', sourceHandle: 'missing', targetHandle: 'a' }],
        viewport: { x: 0, y: 0, zoom: 1 },
        exposedFields: [],
      },
      registry,
    )
    expect(loaded.workflow.edges).toHaveLength(0)
    expect(loaded.warnings.length).toBeGreaterThan(0)
  })

  it('remaps edges onto collapsed aggregate handles', () => {
    const source = buildNode(registry.get('string_input')!, { x: 0, y: 0 }, 'n1')
    const target = buildNode(registry.get('concat')!, { x: 0, y: 0 }, 'n2')
    target.data.collapsed = true
    const display = toDisplayEdges(
      [source, target],
      [{ id: 'e1', source: 'n1', target: 'n2', sourceHandle: 'value', targetHandle: 'a' }],
    )
    expect(display[0]?.targetHandle).toBe('__collapsed_in')
  })

  it('registers the generic primitive, math, text and collection nodes', () => {
    const types = demoTemplates.map((template) => template.type)
    expect(types).toEqual(
      expect.arrayContaining([
        'integer_input',
        'boolean_input',
        'color_input',
        'integer_math',
        'float_math',
        'string_split',
        'compare',
        'if_value',
        'integer_range',
        'random_range',
        'image_size',
        'file_input',
      ]),
    )
    expect(new Set(demoTemplates.map((template) => template.category))).toEqual(
      new Set(['Primitives', 'Math', 'Text', 'Logic', 'Collection', 'Image', 'Utility']),
    )
  })
})
