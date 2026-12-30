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

  return {
    listExpenses: () => repository.list(),
    previewUpdate: (id, input) => build(id, input),
    createExpense(input) {
      return commit([build(newId(), input), ...repository.list()])
    },
    updateExpense(id, input) {
      return commit(existing(id).map(row => row.id === id ? build(id, input) : row))
    },
    deleteExpense(id) {
      return commit(existing(id).filter(row => row.id !== id))
    }
  }
}
