import { createSessionUseCases } from '../application/sessionUseCases'
import { browserSession } from '../infrastructure/browserSession'
import { localAccounts } from '../infrastructure/localAccounts'

export { testAccounts } from '../infrastructure/localAccounts'
export const session = createSessionUseCases(
  localAccounts(() => window.localStorage),
  browserSession(() => window.sessionStorage)
)
