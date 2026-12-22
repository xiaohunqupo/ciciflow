import { describe, expect, it } from 'vitest'
import { buildNode } from '../src/core/buildNode'
import { mergeFieldTypes } from '../src/core/fieldTypes'
import { resolveFieldWidget } from '../src/core/fieldWidgets'
import { collectDownstream, invalidateRunState } from '../src/core/ports'
import { defineNodeTemplate, TemplateRegistry } from '../src/core/templates'
import { validateConnection } from '../src/core/validateConnection'
import { validateFieldValue, validateNode } from '../src/core/validateNode'
import { buildWorkflow, parseWorkflow, serializeWorkflow } from '../src/core/workflow'
import { createRuntime } from '../src/runtime/createRuntime'
import { demoTemplates } from '../src/templates/builtins'

const registry = new TemplateRegistry(demoTemplates)

describe('extensions', () => {
  it('prefers host field widgets over type widgets', () => {
    const hostWidget = { name: 'HostFormRef' }
    const typeWidget = { name: 'TypeFormRef' }
    const fieldTypes = mergeFieldTypes({
      FormRef: { name: 'FormRef', color: '#0ea5e9', stateful: true, widget: typeWidget as never },
    })
    expect(resolveFieldWidget('FormRef', { FormRef: hostWidget as never }, fieldTypes)).toBe(hostWidget)
    expect(resolveFieldWidget('FormRef', {}, fieldTypes)).toBe(typeWidget)
  })

  it('roundtrips node extra data', () => {
    const node = buildNode(registry.get('string_input')!, { x: 0, y: 0 }, 'n1')
    node.data.extra = { formId: 'orders', columns: ['id'] }
    const workflow = buildWorkflow({ name: 'extra', nodes: [node], edges: [] })
    const loaded = parseWorkflow(serializeWorkflow(workflow), registry)
    expect(loaded.workflow.nodes[0]?.data.extra).toEqual({ formId: 'orders', columns: ['id'] })
  })

  it('keeps instance ports resolved from node data', () => {
    const source = buildNode(
      defineNodeTemplate({
        type: 'table_source',
        title: 'Table',
        outputs: { amount: { title: 'Amount', type: 'Float' } },
      }),
      { x: 0, y: 0 },
      'src',
    )
    const target = buildNode(registry.get('preview')!, { x: 0, y: 0 }, 'prev')
    const loaded = parseWorkflow(
      {
        schemaVersion: 1,
        name: 'dynamic',
        description: '',
        nodes: [source, target],
        edges: [{ id: 'e1', source: 'src', target: 'prev', sourceHandle: 'amount', targetHandle: 'value' }],
        viewport: { x: 0, y: 0, zoom: 1 },
        exposedFields: [],
      },
      new TemplateRegistry([
        defineNodeTemplate({ type: 'table_source', title: 'Table', outputs: {} }),
        registry.get('preview')!,
      ]),
    )
    expect(loaded.workflow.edges).toHaveLength(1)
  })

  it('resolves dynamic ports and custom type compatibility', () => {
    const sourceTemplate = defineNodeTemplate({
      type: 'table_source',
      title: 'Table',
      outputs: { table: { title: 'Table', type: 'Table', cardinality: 'COLLECTION' } },
    })
    const filterTemplate = defineNodeTemplate({
      type: 'table_filter',
      title: 'Filter',
      inputs: { table: { title: 'Table', type: 'Dataset', cardinality: 'COLLECTION' } },
      outputs: { table: { title: 'Table', type: 'Dataset', cardinality: 'COLLECTION' } },
    })
    const local = new TemplateRegistry([sourceTemplate, filterTemplate])
    local.resolveTemplate = (node, base) => {
      if (node.data.type !== 'table_source') {
        return base
      }
      return defineNodeTemplate({
        type: 'table_source',
        title: 'Table',
        outputs: {
          table: { title: 'Table', type: 'Table', cardinality: 'COLLECTION' },
          amount: { title: 'Amount', type: 'Float' },
        },
      })
    }
    const source = buildNode(sourceTemplate, { x: 0, y: 0 }, 'src')
    const filter = buildNode(filterTemplate, { x: 0, y: 0 }, 'flt')
    expect(local.resolve(source)?.outputs.amount?.type.name).toBe('Float')
    expect(
      validateConnection(
        { source: 'src', sourceHandle: 'table', target: 'flt', targetHandle: 'table' },
        [source, filter],
        [],
        local,
      ),
    ).toMatch(/类型不兼容/)
    expect(
      validateConnection(
        { source: 'src', sourceHandle: 'table', target: 'flt', targetHandle: 'table' },
        [source, filter],
        [],
        local,
        undefined,
        { typeCompatibility: (from, to) => from.name === 'Table' && to.name === 'Dataset' },
      ),
    ).toBeNull()
  })

  it('uses a custom field validator', () => {
    const node = buildNode(registry.get('string_input')!, { x: 0, y: 0 }, 'n1')
    node.data.inputs.value.value = 'x'
    const issues = validateNode(node, registry.get('string_input'), [], (template, value) =>
      template.name === 'value' && value === 'x' ? '自定义校验失败' : validateFieldValue(template, value),
    )
    expect(issues[0]?.message).toMatch(/自定义校验失败/)
  })

  it('reports executor progress and honors abort', async () => {
    const node = buildNode(registry.get('string_input')!, { x: 0, y: 0 }, 'n1')
    node.data.inputs.value.value = 'hi'
    const workflow = buildWorkflow({ name: 'progress', nodes: [node], edges: [] })
    const progress: number[] = []
    const runtime = createRuntime({
      executors: {
        string_input: async ({ value }, context) => {
          context.onProgress?.(0.5, 'half')
          return { value }
        },
      },
    })
    const result = await runtime.run(workflow, {
      onNodeProgress(_id, value) {
        progress.push(value)
      },
    })
    expect(result.ok).toBe(true)
    expect(progress).toEqual([0.5])

    const controller = new AbortController()
    controller.abort()
    const aborted = await runtime.run(workflow, { signal: controller.signal })
    expect(aborted.ok).toBe(false)
  })

  it('clears stale run state on the node and its descendants', () => {
    const source = buildNode(registry.get('number_input')!, { x: 0, y: 0 }, 'a')
    const add = buildNode(registry.get('add')!, { x: 0, y: 0 }, 'b')
    source.data.runStatus = 'success'
    add.data.runStatus = 'success'
    add.data.previewValue = 5
    const edges = [{ id: 'e1', source: 'a', target: 'b', sourceHandle: 'value', targetHandle: 'a' }]
    const next = invalidateRunState([source, add], collectDownstream('a', edges))
    expect(next.every((node) => node.data.runStatus === 'idle')).toBe(true)
    expect(next[1]?.data.previewValue).toBeUndefined()
  })
})
