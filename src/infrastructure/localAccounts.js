import { normalizeName } from '../domain/Credentials'

// Perfis públicos fictícios. Nenhum dado é enviado ao Google.
export const testAccounts = [
  { id: '1', name: 'Ana', email: 'ana.safeexpenses@gmail.com', password: 'teste1234' },
  { id: '2', name: 'Léo', email: 'leo.safeexpenses@gmail.com', password: 'teste5678' }
]

const encoder = new TextEncoder()
const accountKey = id => 'safeexpenses.account.v1.' + id
const hex = bytes => Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('')

async function accountId(email) {
  if (!globalThis.crypto?.subtle) throw new Error('Acesse por localhost ou HTTPS para usar contas locais.')
  return hex(await crypto.subtle.digest('SHA-256', encoder.encode(email)))
}

async function passwordVerifier(password, salt) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  const params = { name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt: encoder.encode(salt) }
  return hex(await crypto.subtle.deriveBits(params, key, 256))
}

export function localAccounts(getStorage) {
  function find(id) {
    try {
      const value = getStorage().getItem(accountKey(id))
      if (value == null) return null
      const data = JSON.parse(value)
      if (typeof data.salt !== 'string' || !/^[a-f0-9]{32}$/.test(data.salt) ||
          typeof data.verifier !== 'string' || !/^[a-f0-9]{64}$/.test(data.verifier)) throw new Error()
      return data
    } catch {
      throw new Error('Não foi possível ler a conta neste navegador.')
    }
  }

  function save(id, { name, salt, verifier }) {
    try {
      getStorage().setItem(accountKey(id), JSON.stringify({ name, salt, verifier }))
    } catch {
      throw new Error('Não foi possível salvar a conta. Verifique o armazenamento do navegador.')
    }
  }

  return {
    profile(id) {
      const test = testAccounts.find(account => account.id === id)
      if (test) return { id, name: test.name }
      if (!/^[a-f0-9]{64}$/.test(id)) return null
      try {
        const account = find(id)
        return account ? { id, name: normalizeName(account.name) } : null
      } catch {
        return null
      }
    },
    setName(id, name) {
      const account = find(id)
      if (!account) throw new Error('Conta não encontrada.')
      save(id, { ...account, name })
    },
    async create({ name, email, password }) {
      if (testAccounts.some(account => account.email === email)) return null
      const id = await accountId(email)
      if (find(id)) return null
      const salt = hex(crypto.getRandomValues(new Uint8Array(16)))
      const verifier = await passwordVerifier(password, salt)
      // Outra aba pode ter cadastrado o mesmo e-mail durante o cálculo.
      if (find(id)) return null
      save(id, { name, salt, verifier })
      return id
    },
    async authenticate({ email, password }) {
      const test = testAccounts.find(account => account.email === email)
      if (test) return test.password === password ? test.id : null
      const id = await accountId(email)
      const account = find(id)
      if (!account) return null
      const verifier = await passwordVerifier(password, account.salt)
      return account.verifier === verifier ? id : null
    }
  }
}
