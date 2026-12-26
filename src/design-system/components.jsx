import styles from './components.module.css'
import { Hint } from './Hint'

export function Button({ variant = 'primary', type = 'button', ...props }) {
  return <Hint as="button" type={type} className={styles[variant]} {...props} />
}

export function Card({children, className = ''}) {
  return <section className={styles.card + ' ' + className}>{children}</section>
}

export function ValidationMessage({name, error}) {
  return error && <small id={name + '-error'} className={styles.error}>{error}</small>
}

export function Input({label, name, error, icon, action, children, ...props}) {
  const Control = children ? 'select' : 'input'
  return <div className={styles.field}>
    <label htmlFor={name}>{label}</label>
    <div className={styles.control}>
      {icon && <span aria-hidden="true" className={styles.icon}>{icon}</span>}
      <Hint as={Control} id={name} name={name} required aria-invalid={!!error}
        aria-describedby={error ? name + '-error' : undefined} {...props}>{children}</Hint>
      {action && <span className={styles.action}>{action}</span>}
    </div>
    <ValidationMessage name={name} error={error}/>
  </div>
}

export function Alert({children, error}) {
  return <div role={error ? 'alert' : 'status'} className={error ? styles.error : styles.success}>{children}</div>
}
