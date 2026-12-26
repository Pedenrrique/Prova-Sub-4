import { localStorageRepository } from '../infrastructure/localStorageRepository'
import { createUseCases } from '../application/useCases'

export function expensesFor(accountId) {
  const repository = localStorageRepository(() => window.localStorage, accountId)
  return createUseCases(repository, () => crypto.randomUUID())
}
