import { Expense } from '../domain/Expense'

export function localStorageRepository(getStorage, accountId) {
  if (!accountId) throw new Error('Selecione uma conta para acessar as despesas.')
  // A primeira conta de teste continua usando a lista anterior ao cadastro.
  const key = accountId === '1' ? 'safeexpenses.v1' : 'safeexpenses.v1.' + accountId
  return {
    list() {
      try {
        const data = JSON.parse(getStorage().getItem(key) ?? '[]')
        const rows = data.map(item => new Expense(item))
        if (new Set(rows.map(row => row.id)).size !== rows.length) throw new Error()
        return rows
      } catch {
        throw new Error('Falha ao ler os dados locais. Verifique as permissões ou os registros do navegador.')
      }
    },
    save(rows) {
      try {
        getStorage().setItem(key, JSON.stringify(rows))
      } catch {
        throw new Error('Não foi possível salvar. Verifique o espaço e as permissões do navegador.')
      }
    }
  }
}
