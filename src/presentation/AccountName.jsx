import { useRef, useState } from 'react'
import { UserRound } from 'lucide-react'
import { Alert, Button, Input } from '../design-system/components'
import s from './page.module.css'

export default function AccountName({ name, onSave }) {
  const dialog = useRef(null)
  const [error, setError] = useState(null)

  if (name) return (
    <div className={s.profile}>
      <UserRound size={18} aria-hidden="true"/>
      <bdi title={name}>{name}</bdi>
    </div>
  )

  function submit(event) {
    event.preventDefault()
    const field = event.currentTarget.elements.namedItem('name')
    try {
      onSave(field.value)
      dialog.current.close()
    } catch (err) {
      setError(err)
      field.focus()
    }
  }

  return <>
    <Button variant="ghost" onClick={() => dialog.current.showModal()}
      hint="Abre uma janela para definir seu nome no painel.">Adicionar nome</Button>
    <dialog className={s.nameDialog} ref={dialog} aria-labelledby="name-title" onClose={() => setError(null)}>
      <h2 id="name-title">Adicionar nome</h2>
      <form onSubmit={submit} noValidate>
        <Input label="Nome" name="name" autoComplete="nickname" maxLength={60}
          hint="Digite o nome ou apelido que aparecerá no cabeçalho."
          placeholder="Como quer ser chamado?" error={error?.fields?.name}/>
        {error && !error.fields && <Alert error>{error.message}</Alert>}
        <Button type="submit" hint="Salva seu nome nesta conta e o exibe no cabeçalho.">Salvar nome</Button>
        <Button variant="ghost" onClick={() => dialog.current.close()}
          hint="Fecha a janela sem salvar o nome.">Cancelar</Button>
      </form>
    </dialog>
  </>
}
