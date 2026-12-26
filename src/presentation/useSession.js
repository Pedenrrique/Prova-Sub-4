import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { session } from '../composition/sessionDependencies'

export function useSession({ requiresLogin }) {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [account, setAccount] = useState(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    function check() {
      const current = session.currentAccount()
      setAccount(current)
      const active = !!current
      setReady(active === requiresLogin)
      if (active !== requiresLogin) router.replace(active ? '/' : '/login')
    }
    check()
    window.addEventListener('pageshow', check)
    window.addEventListener('storage', check)
    return () => {
      window.removeEventListener('pageshow', check)
      window.removeEventListener('storage', check)
    }
  }, [requiresLogin, router])

  async function changeSession(action, destination) {
    if (pending) return
    setPending(true)
    setError(null)
    try {
      await action()
      setReady(false)
      router.replace(destination)
    } catch (err) {
      setError(err)
    } finally {
      setPending(false)
    }
  }

  return {
    ready, error, pending, account,
    addName: value => setAccount(session.addName(value)),
    clearError: () => setError(null),
    login: values => changeSession(() => session.login(values), '/'),
    register: values => changeSession(() => session.register(values), '/'),
    logout: () => changeSession(() => session.logout(), '/login')
  }
}
