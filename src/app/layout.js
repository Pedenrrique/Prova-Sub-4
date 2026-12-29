import '../design-system/tokens.css'
import { HintEvents } from '../design-system/Hint'
export const metadata = { title: 'SafeExpenses | Despesas' }
export default function Layout({ children }) {
  return <html lang="pt-BR"><body>{children}<HintEvents /></body></html>
}
