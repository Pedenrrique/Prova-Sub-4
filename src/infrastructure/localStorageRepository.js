import { Expense } from '../domain/Expense'

const key = 'safeexpenses.v1'
export function localStorageRepository(getStorage) {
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
