// Mantém as sessões existentes da primeira conta de teste.
const key = 'safeexpenses.demo.active'

export function browserSession(getStorage) {
  return {
    read() {
      try {
        return getStorage().getItem(key)
      } catch {
        return null
      }
    },
    start(id) {
      try {
        getStorage().setItem(key, id)
      } catch {
        throw new Error('Permita o armazenamento nesta aba para entrar.')
      }
    },
    signOut() {
      try {
        getStorage().removeItem(key)
      } catch {
        throw new Error('Não foi possível encerrar a sessão. Feche esta aba.')
      }
    }
  }
}
