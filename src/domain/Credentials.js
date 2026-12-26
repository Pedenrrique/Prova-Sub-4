import { ValidationError } from './ValidationError'

export function normalizeName(value) {
  const name = typeof value === 'string' ? value.normalize().trim().replace(/\s+/g, ' ') : ''
  return name.length <= 60 && /\p{L}/u.test(name) && !/[<>@\p{Cc}]/u.test(name) ? name : ''
}

export const nameError = 'Informe um nome ou apelido de até 60 caracteres.'

export function parseCredentials({ name, email, password, confirmation }, registering = false) {
  const address = typeof email === 'string' ? email.trim().toLowerCase() : ''
  const errors = {}
  const displayName = normalizeName(name)
  if (registering && !displayName) errors.name = nameError
  if (address.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(address)) {
    errors.email = 'Informe um e-mail válido.'
  }
  if (typeof password !== 'string' || !password.trim()) {
    errors.password = 'Informe a senha.'
  } else if (registering && (password.length < 8 || password.length > 128)) {
    errors.password = 'Use de 8 a 128 caracteres.'
  }
  if (registering && (!confirmation || confirmation !== password)) {
    errors.confirmation = 'As senhas precisam ser iguais.'
  }
  if (Object.keys(errors).length) throw new ValidationError(errors)
  return registering ? { name: displayName, email: address, password } : { email: address, password }
}
