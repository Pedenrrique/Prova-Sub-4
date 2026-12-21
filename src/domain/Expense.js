export const categories = ['Alimentação', 'Transporte', 'Hospedagem', 'Material', 'Outros']

export class ValidationError extends Error {
  constructor(fields) {
    super('Revise os campos indicados.')
    this.fields = fields
  }
}

export function parseAmount(value) {
  const match = typeof value === 'string' && /^(\d{1,7})(?:[,.](\d{1,2}))?$/.exec(value.trim())
  return match ? Number(match[1]) * 100 + Number((match[2] || '').padEnd(2, '0')) : NaN
}

export class Expense {
  constructor({ id, description, cents, category }) {
    const errors = {}
    const clean = typeof description === 'string' ? description.normalize().trim().replace(/\s+/g, ' ') : ''
    if (!clean || clean.length > 100 || /[<>\x00-\x1f]/.test(clean))
      errors.description = 'Use de 1 a 100 caracteres sem os sinais < ou >.'
    if (!Number.isSafeInteger(cents) || cents <= 0 || cents > 999999999)
      errors.amount = 'Informe de 0,01 a 9999999,99, sem separador de milhar.'
    if (!categories.includes(category)) errors.category = 'Selecione uma categoria.'
    if (Object.keys(errors).length) throw new ValidationError(errors)
    if (typeof id !== 'string' || !/^[\w-]{1,64}$/.test(id)) throw new Error('Identificador inválido.')
    Object.assign(this, { id, description: clean, cents, category })
    Object.freeze(this)
  }
}
