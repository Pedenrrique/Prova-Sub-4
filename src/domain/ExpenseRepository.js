/** Contrato síncrono para persistência local.
 * @typedef {import('./Expense').Expense} Expense
 * @typedef {object} ExpenseRepository
 * @property {() => Expense[]} list
 * @property {(expenses: Expense[]) => void} save
 */
export {}
