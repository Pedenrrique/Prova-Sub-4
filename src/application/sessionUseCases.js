import { nameError, normalizeName, parseCredentials } from '../domain/Credentials'
import { ValidationError } from '../domain/ValidationError'

/**
 * @typedef {{ email: string, password: string }} Credentials
 * @typedef {object} AccountRepository
 * @property {(values: Credentials) => Promise<string|null>} authenticate
 * @property {(values: Credentials & {name: string}) => Promise<string|null>} create
 * @property {(id: string) => {id: string, name: string}|null} profile
 * @property {(id: string, name: string) => void} setName
 *
 * @typedef {object} SessionGateway
 * @property {() => string|null} read
 * @property {(id: string) => void} start
 * @property {() => void} signOut
 */

/**
 * @param {AccountRepository} accounts
 * @param {SessionGateway} gateway
 */
export function createSessionUseCases(accounts, gateway) {
  function currentAccount() {
    const id = gateway.read()
    return id ? accounts.profile(id) : null
  }

  return {
    currentAccount,
    addName(value) {
      const account = currentAccount()
      if (!account || account.name) throw new Error('A conta mudou. Atualize a página.')
      const name = normalizeName(value)
      if (!name) throw new ValidationError({ name: nameError })
      accounts.setName(account.id, name)
      return { id: account.id, name }
    },
    async login(input) {
      const id = await accounts.authenticate(parseCredentials(input))
      if (!id) throw new Error('E-mail ou senha incorretos.')
      gateway.start(id)
    },
    async register(input) {
      const id = await accounts.create(parseCredentials(input, true))
      if (!id) throw new ValidationError({ email: 'Este e-mail já está cadastrado. Entre com sua senha.' })
      try {
        gateway.start(id)
      } catch {
        throw new Error('Conta criada. Permita o armazenamento nesta aba e tente entrar.')
      }
    },
    logout: () => gateway.signOut()
  }
}
