import { localStorageRepository } from '../infrastructure/localStorageRepository'
import { createUseCases } from '../application/useCases'

export const expenses = createUseCases(localStorageRepository(() => window.localStorage), () => crypto.randomUUID())
