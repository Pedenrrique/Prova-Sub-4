'use client'

import { useEffect, useId } from 'react'
import styles from './hint.module.css'

export function Hint({ as: Control, hint, ...props }) {
  const id = useId()
  if (!hint) return <Control {...props} />
  const description = [props['aria-describedby'], id].filter(Boolean).join(' ')
  return <>
    <Control {...props} data-hint={id} aria-describedby={description} />
    <span id={id} className={styles.hint} role="tooltip" hidden>{hint}</span>
  </>
}

function controlFor(target) {
  if (!(target instanceof Element)) return null
  const control = target.closest('[data-hint]') || target.closest('label')?.control
  return control?.dataset.hint && !control.disabled ? control : null
}

function positionHint(control, hint) {
  const box = control.getBoundingClientRect()
  const center = box.left + box.width / 2
  const margin = 10
  const left = Math.max(margin, Math.min(center - hint.offsetWidth / 2,
    document.documentElement.clientWidth - hint.offsetWidth - margin))
  const above = box.top - hint.offsetHeight - margin
  hint.dataset.side = above >= margin ? 'above' : 'below'
  hint.style.left = left + 'px'
  hint.style.top = (above >= margin ? above : box.bottom + margin) + 'px'
  hint.style.setProperty('--arrow', (center - left) + 'px')
}

// Um único conjunto de eventos também atende às linhas adicionadas ao histórico.
export function HintEvents() {
  useEffect(() => {
    const events = new AbortController()
    const options = { capture: true, signal: events.signal }
    let timer, active, pressed, held

    function hide() {
      clearTimeout(timer)
      if (active) active.hidden = true
      active = null
    }

    function schedule(control, delay, touch = false) {
      hide()
      if (!control) return
      timer = setTimeout(() => {
        if (!control.isConnected || control.disabled) return
        const hint = document.getElementById(control.dataset.hint)
        if (!hint) return
        active = hint
        hint.hidden = false
        positionHint(control, hint)
        if (touch) held = control
      }, delay)
    }

    document.addEventListener('pointerover', event => {
      if (event.pointerType === 'touch' || pressed) return
      const control = controlFor(event.target)
      if (control && control !== controlFor(event.relatedTarget)) schedule(control, 400)
    }, options)
    document.addEventListener('pointerout', event => {
      if (event.pointerType !== 'touch' && controlFor(event.target) !== controlFor(event.relatedTarget)) hide()
    }, options)
    document.addEventListener('focusin', event => {
      if (!pressed && event.target.matches(':focus-visible')) schedule(controlFor(event.target), 150)
    }, options)
    document.addEventListener('focusout', hide, options)
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && active) event.preventDefault()
      hide()
    }, options)

    document.addEventListener('pointerdown', event => {
      hide()
      pressed = true
      held = null
      if (event.pointerType === 'touch') schedule(controlFor(event.target), 550, true)
    }, options)
    document.addEventListener('pointerup', () => {
      pressed = false
      if (held) timer = setTimeout(hide, 3000)
      else hide()
    }, options)
    document.addEventListener('pointercancel', () => {
      pressed = false
      hide()
    }, options)
    // Manter pressionado exibe a dica sem acionar o botão ao soltar.
    document.addEventListener('click', event => {
      if (held && held === controlFor(event.target) && event.detail > 0) {
        event.preventDefault()
        event.stopPropagation()
      } else hide()
      held = null
    }, options)
    // O navegador pode rolar até o controle logo após ele receber foco.
    document.addEventListener('scroll', () => {
      if (active) hide()
    }, options)
    window.addEventListener('resize', hide, options)
    window.addEventListener('blur', hide, options)
    return () => {
      events.abort()
      hide()
    }
  }, [])

  return null
}
