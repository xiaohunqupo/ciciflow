import { describe, expect, it } from 'vitest'
import { buildNode } from '../src/core/buildNode'
import { TemplateRegistry } from '../src/core/templates'
import { validateConnection } from '../src/core/validateConnection'
import { demoTemplates } from '../src/templates/builtins'

const registry = new TemplateRegistry(demoTemplates)

function node(type: string, id: string) {
  return buildNode(registry.get(type)!, { x: 0, y: 0 }, id)
}

describe('validateConnection', () => {
  it('allows matching types and rejects mismatches', () => {
    const nodes = [node('string_input', 'a'), node('concat', 'b'), node('add', 'c')]
    expect(
      validateConnection(
        { source: 'a', sourceHandle: 'value', target: 'b', targetHandle: 'a' },
        nodes,
        [],
        registry,
      ),
    ).toBeNull()
    expect(
      validateConnection(
        { source: 'a', sourceHandle: 'value', target: 'c', targetHandle: 'a' },
        nodes,
        [],
        registry,
      ),
    ).toMatch(/类型不兼容/)
  })

  it('allows revalidating an existing edge', () => {
    const nodes = [node('string_input', 'a'), node('concat', 'b')]
    const edges = [
      {
        id: 'e1',
        source: 'a',
        target: 'b',
        sourceHandle: 'value',
        targetHandle: 'a',
      },
    ]
    expect(validateConnection(edges[0]!, nodes, edges, registry, 'e1')).toBeNull()
  })

  it('rejects a second edge into the same input', () => {
    const nodes = [node('string_input', 'a'), node('string_input', 'b'), node('concat', 'c')]
    const edges = [
      {
        id: 'e1',
        source: 'a',
        target: 'c',
        sourceHandle: 'value',
        targetHandle: 'a',
      },
    ]
    expect(
      validateConnection(
        { source: 'b', sourceHandle: 'value', target: 'c', targetHandle: 'a' },
        nodes,
        edges,
        registry,
      ),
    ).toMatch(/已有连接/)
  })

  it('allows an integer output to feed a float input', () => {
    const nodes = [node('integer_input', 'a'), node('add', 'b')]
    expect(
      validateConnection(
        { source: 'a', sourceHandle: 'value', target: 'b', targetHandle: 'a' },
        nodes,
        [],
        registry,
      ),
    ).toBeNull()
  })

  it('allows Any to connect with other types', () => {
    const nodes = [node('number_input', 'a'), node('any_relay', 'b')]
    expect(
      validateConnection(
        { source: 'a', sourceHandle: 'value', target: 'b', targetHandle: 'value' },
        nodes,
        [],
        registry,
      ),
    ).toBeNull()
  })

  it('rejects cycles and self connections', () => {
    const nodes = [node('any_relay', 'a'), node('any_relay', 'b')]
    expect(
      validateConnection(
        { source: 'a', sourceHandle: 'value', target: 'a', targetHandle: 'value' },
        nodes,
        [],
        registry,
      ),
    ).toMatch(/自身/)
    const edges = [
      { id: 'e1', source: 'a', target: 'b', sourceHandle: 'value', targetHandle: 'value' },
    ]
    expect(
      validateConnection(
        { source: 'b', sourceHandle: 'value', target: 'a', targetHandle: 'value' },
        nodes,
        edges,
        registry,
      ),
    ).toMatch(/环/)
  })
})
