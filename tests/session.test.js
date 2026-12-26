import { expect, it, vi } from 'vitest'
import { createSessionUseCases } from '../src/application/sessionUseCases'
import { ValidationError } from '../src/domain/ValidationError'
import { localAccounts, testAccounts } from '../src/infrastructure/localAccounts'
import { browserSession } from '../src/infrastructure/browserSession'

const input = { name: '  Luísa   Costa ', email: 'nova@example.test', password: 'minhaSenha8', confirmation: 'minhaSenha8' }

function storage() {
  const data = new Map()
  return {
    data,
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key)
  }
}

function setup() {
  const local = storage()
  const tab = storage()
  const create = () => createSessionUseCases(localAccounts(() => local), browserSession(() => tab))
  return { local, tab, create, session: create() }
}

it('valida os campos antes de tentar entrar', async () => {
  const authenticate = vi.fn()
  const session = createSessionUseCases({ authenticate })
  await expect(session.login({ email:'abc', password:'x' })).rejects.toThrow(ValidationError)
  await expect(session.login({ ...input, password:' ' })).rejects.toThrow(ValidationError)
  expect(authenticate).not.toHaveBeenCalled()
})

it('normaliza o e-mail e preserva os caracteres da senha', async () => {
  const authenticate = vi.fn(() => 'id')
  const session = createSessionUseCases({ authenticate }, { start: vi.fn() })
  await session.login({ email:' USER@EXAMPLE.TEST ', password:' abc ' })
  expect(authenticate).toHaveBeenCalledWith({ email:'user@example.test', password:' abc ' })
})

it.each([
  { name: '   ' },
  { name: 'a'.repeat(61) },
  { name: '<b>Luísa</b>' },
  { password:'curta', confirmation:'curta' },
  { password:'x'.repeat(129), confirmation:'x'.repeat(129) },
  { confirmation:'diferente' },
  { email:'email-invalido' },
  { email:testAccounts[0].email.toUpperCase() }
])('recusa cadastro inválido ou reservado %#', async invalid => {
  const { session, local } = setup()
  await expect(session.register({ ...input, ...invalid })).rejects.toThrow(ValidationError)
  expect(session.currentAccount()).toBeNull()
  expect(local.data.size).toBe(0)
})

it('cadastra, encerra e autentica de novo sem guardar e-mail ou senha em texto puro', async () => {
  const { session, create, local, tab } = setup()
  await session.register(input)
  const { id } = session.currentAccount()
  expect(id).toBeTruthy()
  expect(create().currentAccount()).toEqual({ id, name:'Luísa Costa' })
  const saved = JSON.stringify([...local.data, ...tab.data])
  expect(saved).not.toContain(input.password)
  expect(saved).not.toContain(input.email)
  session.logout()
  expect(create().currentAccount()).toBeNull()
  await expect(session.register({ ...input, email:input.email.toUpperCase() })).rejects.toThrow(ValidationError)
  await expect(session.login({ ...input, password:'incorreta' })).rejects.toThrow(/incorretos/)
  expect(tab.data.size).toBe(0)
  await create().login(input)
  expect(session.currentAccount()).toEqual({ id, name:'Luísa Costa' })
})

it('preserva outras chaves e separa as duas contas de teste', async () => {
  const { session, tab } = setup()
  tab.setItem('outra-chave', 'valor')
  for (const account of testAccounts) {
    await session.login(account)
    expect(session.currentAccount()).toEqual({ id:account.id, name:account.name })
    session.logout()
    expect([...tab.data.values()]).toEqual(['valor'])
  }
})

it('não libera o painel com armazenamento de sessão bloqueado', async () => {
  const blocked = browserSession(() => { throw new Error('Bloqueado') })
  const session = createSessionUseCases(localAccounts(storage), blocked)
  expect(session.currentAccount()).toBeNull()
  await expect(session.login(testAccounts[0])).rejects.toThrow(/armazenamento/)
  expect(() => session.logout()).toThrow(/encerrar/)
})

it('invalida a sessão quando a conta local fica ilegível e preserva o registro', async () => {
  const { session, local } = setup()
  await session.register(input)
  const key = [...local.data.keys()][0]
  local.setItem(key, '{')
  expect(session.currentAccount()).toBeNull()
  await expect(session.register(input)).rejects.toThrow(/ler a conta/)
  expect(local.getItem(key)).toBe('{')
})

it('permite completar uma conta antiga sem mudar o identificador nem a senha', async () => {
  const { session, local } = setup()
  await session.register(input)
  const { id } = session.currentAccount()
  const key = [...local.data.keys()][0]
  const { salt, verifier } = JSON.parse(local.getItem(key))
  local.setItem(key, JSON.stringify({ salt, verifier }))
  expect(session.currentAccount()).toEqual({ id, name:'' })
  expect(() => session.addName('  ')).toThrow(ValidationError)
  session.addName('  José  ')
  session.logout()
  await session.login(input)
  expect(session.currentAccount()).toEqual({ id, name:'José' })
})
