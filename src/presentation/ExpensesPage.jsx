'use client'

import { useRef, useState } from 'react'
import { ShieldCheck, LogOut, Plus, Pencil, Trash2, ReceiptText, Wallet, Utensils, Car, Bed, Package, Tag, Check } from 'lucide-react'
import { categories } from '../domain/Expense'
import { Alert, Button, Card, Input } from '../design-system/components'
import AccountName from './AccountName'
import { ConfirmDialog } from '../design-system/ConfirmDialog'
import { useExpenses } from './useExpenses'
import { useSession } from './useSession'
import s from './page.module.css'

const icons = { Alimentação: Utensils, Transporte: Car, Hospedagem: Bed, Material: Package, Outros: Tag }
const currency = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'})
const money = cents => currency.format(cents / 100)

export default function ExpensesPage() {
  const { ready, account, addName, error, logout } = useSession({ requiresLogin: true })
  if (!ready || !account) return <main role="status" className={s.main}>Carregando…</main>
  return <>
    <header className={s.header}><div>
      <strong><ShieldCheck size={30}/>SafeExpenses</strong>
      <div className={s.user}>
        <AccountName name={account.name} onSave={addName} />
        <Button variant="ghost" onClick={logout} hint="Encerra a sessão nesta aba e mantém as despesas salvas.">
          <LogOut size={17}/> Sair
        </Button>
      </div>
    </div></header>
    <Expenses key={account.id} accountId={account.id} sessionError={error} />
  </>
}

function Expenses({ accountId, sessionError }) {
  const { rows, errors, notice, save, remove, reset, previewUpdate } = useExpenses(accountId)
  const [pending, setPending] = useState(null)
  const [editing, setEditing] = useState(null)
  const form = useRef(null)
  const total = rows.reduce((sum, row) => sum + row.cents, 0)

  function edit(row) {
    reset()
    setEditing(row)
    requestAnimationFrame(() => form.current.elements.description.focus())
  }

  function submit(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(form.current))
    if (editing && previewUpdate(editing.id, values, row => setPending({row, values}))) return
    if (!editing && save(null, values)) {
      form.current.reset()
      setEditing(null)
    } else {
      requestAnimationFrame(() => form.current.querySelector('[aria-invalid=true]')?.focus())
    }
  }

  function confirmChange() {
    const {row, values} = pending
    setPending(null)
    const success = values ? save(row.id, values) : remove(row.id)
    if (success && editing?.id === row.id) setEditing(null)
  }

  return (
    <main className={s.main}>
      <h1>Minhas despesas</h1>
      {pending && <ConfirmDialog
        title={pending.values ? 'Salvar alterações?' : 'Excluir despesa?'}
        action={pending.values ? 'Confirmar alterações' : 'Confirmar exclusão'}
        danger={!pending.values}
        onCancel={() => setPending(null)} onConfirm={confirmChange}>
        <strong>{pending.row.description}</strong>
        <p>{pending.row.category} · {money(pending.row.cents)}</p>
        {!pending.values && <p>Esta ação não pode ser desfeita.</p>}
      </ConfirmDialog>}
      {sessionError && <Alert error>{sessionError.message}</Alert>}
      <div className={s.summary}>
        <div><span><Wallet size={19}/> Total em despesas</span><strong>{money(total)}</strong></div>
        <div><span><ReceiptText size={19}/> Registros</span><strong>{rows.length}</strong></div>
      </div>
      <Alert error={notice.error}>{notice.message}</Alert>
      <div className={s.grid}>
        <Card>
          <h2>{editing ? 'Editar despesa' : 'Nova despesa'}</h2>
          <form key={editing?.id || 'new'} ref={form} onSubmit={submit} noValidate>
            <Input label="Descrição" name="description" placeholder="Ex.: Almoço com a equipe"
              hint="Descreva o gasto em até 100 caracteres."
              maxLength={100} defaultValue={editing?.description} error={errors.description}/>
            <Input label="Valor (R$)" name="amount" inputMode="decimal" placeholder="0,00"
              hint="Digite o valor em reais sem separador de milhar, como 1250,90."
              defaultValue={editing ? (editing.cents / 100).toFixed(2).replace('.', ',') : ''} error={errors.amount}/>
            <Input label="Categoria" name="category" defaultValue={editing?.category || ''} error={errors.category}
              hint="Selecione a categoria que melhor descreve o gasto.">
              <option value="">Selecione a categoria</option>
              {categories.map(c => <option key={c}>{c}</option>)}
            </Input>
            <Button type="submit" hint={editing ? 'Revise e confirme as alterações antes de salvar.' : 'Adiciona a despesa ao histórico e atualiza o total.'}>
              {editing ? <Check size={18}/> : <Plus size={18}/>}
              {editing ? 'Salvar alterações' : 'Adicionar despesa'}</Button>
            {editing && <Button variant="ghost" onClick={() => edit(null)}
              hint="Descarta as alterações e volta ao cadastro de despesas.">Cancelar</Button>}
          </form>
        </Card>
        <Card>
          <h2>Histórico de despesas</h2>
          {!rows.length ? <div className={s.empty}>
            <div><ReceiptText size={38}/></div>
            <strong>Nenhuma despesa cadastrada</strong>
            <p>Adicione uma despesa pelo formulário para vê-la aqui.</p>
          </div> : <ul className={s.list}>{rows.map(row => {
            const Icon = icons[row.category]
            return <li key={row.id}>
              <span className={s.icon}><Icon size={20}/></span>
              <div><strong>{row.description}</strong><small>{row.category}</small></div>
              <b>{money(row.cents)}</b>
              <Button variant="ghost" aria-label={'Editar ' + row.description} onClick={() => edit(row)}
                hint="Abre esta despesa no formulário para edição."><Pencil size={17}/></Button>
              <Button variant="danger" aria-label={'Excluir ' + row.description} onClick={() => setPending({row})}
                hint="Pede sua confirmação antes de excluir esta despesa."><Trash2 size={17}/></Button>
            </li>
          })}</ul>}
        </Card>
      </div>
      <p className={s.note}>Dados salvos apenas neste navegador. Evite incluir informações sensíveis.</p>
    </main>
  )
}
