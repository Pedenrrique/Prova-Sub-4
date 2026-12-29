'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Eye, EyeOff, KeyRound, LockKeyhole, Mail, ShieldCheck, UserRound } from 'lucide-react'
import { testAccounts } from '../composition/sessionDependencies'
import { Alert, Button, Card, Input } from '../design-system/components'
import { Hint } from '../design-system/Hint'
import { useSession } from './useSession'
import WalletIllustration from './WalletIllustration'
import s from './login.module.css'

export default function LoginPage({ registering = false }) {
  const { ready, error, pending, clearError, login, register } = useSession({ requiresLogin: false })
  const [visible, setVisible] = useState(false)
  const [testAccount, setTestAccount] = useState(testAccounts[0])
  const form = useRef(null)
  const title = registering ? 'Criar conta' : 'Entrar'

  useEffect(() => {
    if (error && form.current) {
      const field = form.current.querySelector('[aria-invalid=true]') || form.current.elements.password
      field.focus()
    }
  }, [error])

  function fillTestAccount() {
    const fields = form.current.elements
    fields.email.value = testAccount.email
    fields.password.value = testAccount.password
    setVisible(false)
    clearError()
    form.current.querySelector('button[type=submit]').focus()
  }

  function submit(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    if (registering) register(values)
    else login(values)
  }

  if (!ready) return <main role="status" className={s.main}>Carregando…</main>

  return (
    <main className={s.main}>
      <Card className={s.panel}>
        <div className={s.brand}>
          <strong><ShieldCheck size={32} aria-hidden="true"/> SafeExpenses</strong>
          <p>Suas despesas<br/><span>em um só lugar.</span></p>
          <WalletIllustration />
        </div>
        <div className={s.content}>
          <h1>{title}</h1>
          <p>{registering
            ? 'Sua conta ficará neste navegador. Use uma senha fictícia, diferente da senha do seu e-mail.'
            : 'Acesse seu painel ou use uma conta de teste.'}</p>
          <form ref={form} onSubmit={submit} method="post" noValidate>
            {registering && <Input label="Nome" name="name" autoComplete="nickname" maxLength={60}
              hint="Este nome ou apelido aparecerá no cabeçalho do painel."
              icon={<UserRound size={18}/>} placeholder="Como quer ser chamado?" error={error?.fields?.name}/>}
            <Input label="E-mail" name="email" type="email" autoComplete="username"
              hint={registering ? 'Escolha o e-mail que você usará para entrar.' : 'Digite o e-mail cadastrado neste navegador ou use uma conta de teste.'}
              icon={<Mail size={18}/>} placeholder="nome@gmail.com" error={error?.fields?.email}/>
            <Input label="Senha" name="password" type={visible ? 'text' : 'password'}
              hint={registering ? 'Crie uma senha fictícia de 8 a 128 caracteres.' : 'Digite a senha da sua conta no SafeExpenses.'}
              autoComplete={registering ? 'new-password' : 'current-password'}
              placeholder={registering ? 'De 8 a 128 caracteres' : 'Digite sua senha'} icon={<LockKeyhole size={18}/>}
              error={error?.fields?.password}
              action={
                <Button variant="ghost" aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
                  hint={visible ? 'Oculta os caracteres da senha.' : 'Mostra os caracteres da senha para você conferir.'}
                  onClick={() => setVisible(!visible)}>
                  {visible ? <EyeOff size={19}/> : <Eye size={19}/>}
                </Button>
              }/>
            {registering && <Input label="Confirmar senha" name="confirmation" type={visible ? 'text' : 'password'}
              hint="Digite a mesma senha novamente para confirmá-la."
              autoComplete="new-password" placeholder="Repita a senha" icon={<LockKeyhole size={18}/>}
              error={error?.fields?.confirmation}/>}
            <Alert error>{error?.message}</Alert>
            <Button type="submit" disabled={pending}
              hint={registering ? 'Cria sua conta neste navegador e abre o painel.' : 'Ao clicar, você entrará no SafeExpenses.'}>
              {pending ? 'Aguarde…' : title} <ArrowRight size={18}/>
            </Button>
          </form>
          <div className={s.switchPage}>
            {registering ? 'Já tem uma conta? ' : 'Ainda não tem uma conta? '}
            <Hint as={Link} href={registering ? '/login' : '/cadastro'}
              hint={registering ? 'Volta à tela de login.' : 'Abre o formulário para criar uma conta.'}>
              {registering ? 'Entrar' : 'Cadastre-se'}
            </Hint>
          </div>
          {!registering && <div className={s.demo}>
            <div>
              <label htmlFor="testAccount"><KeyRound size={16} aria-hidden="true"/> Conta de teste</label>
              <Button variant="ghost" disabled={pending} onClick={fillTestAccount}
                hint="Preenche o e-mail e a senha da conta de teste selecionada.">Preencher</Button>
            </div>
            <Hint as="select" id="testAccount" value={testAccount.id} disabled={pending}
              hint="Escolha uma conta de teste e depois use Preencher."
              onChange={event => setTestAccount(testAccounts.find(item => item.id === event.target.value))}>
              {testAccounts.map(item => <option key={item.id} value={item.id}>{item.email}</option>)}
            </Hint>
            <p>Senha <b>{testAccount.password}</b></p>
          </div>}
        </div>
      </Card>
    </main>
  )
}
