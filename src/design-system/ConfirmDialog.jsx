'use client'

import { useEffect, useId, useRef } from 'react'
import { Button } from './components'
import styles from './components.module.css'

export function ConfirmDialog({ title, children, action, danger, onConfirm, onCancel }) {
  const dialog = useRef(null)
  const id = useId()
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  function finish(callback) {
    dialog.current.close()
    callback()
  }

  return <dialog ref={dialog} className={styles.dialog} aria-labelledby={id}
    aria-describedby={id + '-message'} onCancel={onCancel}>
    <h2 id={id}>{title}</h2>
    <div id={id + '-message'}>{children}</div>
    <div className={styles.actions}>
      <Button variant="ghost" onClick={() => finish(onCancel)}
        hint="Fecha a janela sem alterar o histórico.">Cancelar</Button>
      <Button variant={danger ? 'destructive' : 'primary'} onClick={() => finish(onConfirm)}
        hint={danger ? 'Remove a despesa do histórico.' : 'Salva os novos dados e recalcula o total.'}>{action}</Button>
    </div>
  </dialog>
}
