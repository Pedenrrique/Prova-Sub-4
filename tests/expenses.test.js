import { it, expect, vi } from 'vitest'
import { createUseCases } from '../src/application/useCases'
import { localStorageRepository } from '../src/infrastructure/localStorageRepository'
import { ValidationError } from '../src/domain/ValidationError'

const input = { description:'  Café   da manhã ', category:'Alimentação', amount:'12,05' }

function setup() {
  let rows = []
  const repository = { list: () => rows, save: next => { rows = next } }
  return createUseCases(repository, () => 'abc')
}

it('cria, lista, edita mantendo o id e exclui', () => {
  const app = setup()
  app.createExpense(input)
  expect(app.listExpenses()).toEqual([{ id:'abc', description:'Café da manhã', cents:1205, category:'Alimentação' }])
  app.updateExpense('abc', {...input, amount:'0.1'})
  expect(app.listExpenses()[0]).toMatchObject({ id:'abc', cents:10 })
  app.deleteExpense('abc')
  expect(app.listExpenses()).toEqual([])
  expect(() => app.updateExpense('abc', input)).toThrow(/não encontrada/)
})

it.each([{amount:'0'}, {amount:'-1'}, {amount:'1.234'}, {amount:'1e2'}, {category:'x'}, {description:' '}, {description:'<script>'}])('recusa %o', invalid => {
  const app = setup()
  expect(() => app.createExpense({...input, ...invalid})).toThrow(ValidationError)
  expect(app.listExpenses()).toEqual([])
})

it('recarrega apenas os campos previstos', () => {
  const storage = new Map()
  const repo = () => localStorageRepository(() => ({
    getItem: key => storage.get(key), setItem: (key,value) => storage.set(key,value)
  }), '1')
  createUseCases(repo(), () => 'abc').createExpense({...input, extra:'x'})
  expect(repo().list()[0].cents).toBe(1205)
  expect([...storage.values()][0]).not.toContain('extra')
})

it.each(['{','[{}]','null'])('preserva dados inválidos %s', raw => {
  const setItem = vi.fn()
  const repo = localStorageRepository(() => ({getItem: () => raw, setItem}), '1')
  expect(() => createUseCases(repo, () => 'abc').createExpense(input)).toThrow(/ler/)
  expect(setItem).not.toHaveBeenCalled()
})
it('bloqueia edições equivalentes antes de confirmar ou gravar', () => {
  const save = vi.fn()
  const current = { id:'abc', description:'Café da manhã', cents:1205, category:input.category }
  const app = createUseCases({ list: () => [current], save })
  expect(() => app.previewUpdate('abc', input)).toThrow(/Nenhuma alteração/)
  expect(() => app.updateExpense('abc', { ...input, description:'Café da manhã', amount:'12.05' })).toThrow(/Nenhuma alteração/)
  expect(save).not.toHaveBeenCalled()
})
