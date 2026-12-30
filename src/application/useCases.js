import { Expense, parseAmount } from '../domain/Expense'

/** @param {import('../domain/ExpenseRepository').ExpenseRepository} repository */
export function createUseCases(repository, newId) {
  function build(id, input) {
    return new Expense({ ...input, id, cents: parseAmount(input.amount) })
  }

  function commit(rows) {
    repository.save(rows)
    return rows
  }

  function existing(id) {
    const rows = repository.list()
    if (!rows.some(row => row.id === id)) throw new Error('Despesa não encontrada. Atualize a página.')
    return rows
  }

  function previewUpdate(id, input, rows = existing(id)) {
    const next = build(id, input)
    const current = rows.find(row => row.id === id)
    if (next.description === current.description && next.cents === current.cents && next.category === current.category) {
      throw new Error('Nenhuma alteração detectada. Altere a descrição, o valor ou a categoria para salvar.')
    }
    return next
  }

  return {
    listExpenses: () => repository.list(),
    previewUpdate,
    createExpense(input) {
      return commit([build(newId(), input), ...repository.list()])
    },
    updateExpense(id, input) {
      const rows = existing(id)
      const next = previewUpdate(id, input, rows)
      return commit(rows.map(row => row.id === id ? next : row))
    },
    deleteExpense(id) {
      return commit(existing(id).filter(row => row.id !== id))
    }
  }
}
