import styles from './components.module.css'

export function Button({ variant = 'primary', type = 'button', ...props }) {
  return <button type={type} className={styles[variant]} {...props} />
}

export function Card({children}) {
  return <section className={styles.card}>{children}</section>
}

export function ValidationMessage({name, error}) {
  return error && <small id={name + '-error'} className={styles.error}>{error}</small>
}

export function Input({label, name, error, children, ...props}) {
  const Control = children ? 'select' : 'input'
  return <div className={styles.field}>
    <label htmlFor={name}>{label}</label>
    <Control id={name} name={name} required aria-invalid={!!error}
      aria-describedby={error ? name + '-error' : undefined} {...props}>{children}</Control>
    <ValidationMessage name={name} error={error}/>
  </div>
}

export function Alert({children, error}) {
  return <div role={error ? 'alert' : 'status'} className={error ? styles.error : styles.success}>{children}</div>
}
