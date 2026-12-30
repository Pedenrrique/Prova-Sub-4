import { useEffect, useMemo, useState } from 'react'
import { expensesFor } from '../composition/expenseDependencies'

export function useExpenses(accountId) {
  const expenses = useMemo(() => expensesFor(accountId), [accountId])
  const [rows, setRows] = useState([])
  const [notice, setNotice] = useState({})
  const [errors, setErrors] = useState({})

  function run(action, message, accept = setRows) {
    setErrors({})
    try {
      accept(action())
      setNotice({message})
      return true
    } catch (error) {
      setErrors(error.fields || {})
      setNotice({message: error.message, error: true})
      return false
    }
  }

  useEffect(() => {
    function refresh() { run(expenses.listExpenses) }
    refresh()
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [expenses])

  return {
    rows, errors, notice,
    previewUpdate(id, values, accept) {
      return run(() => expenses.previewUpdate(id, values), undefined, accept)
    },
    reset() { setErrors({}); setNotice({}) },
    save(id, values) {
      return id
        ? run(() => expenses.updateExpense(id, values), 'Despesa atualizada.')
        : run(() => expenses.createExpense(values), 'Despesa cadastrada.')
    },
    remove(id) { return run(() => expenses.deleteExpense(id), 'Despesa excluída.') }
  }
}
