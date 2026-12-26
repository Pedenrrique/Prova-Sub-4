export class ValidationError extends Error {
  constructor(fields) {
    super('Revise os campos indicados.')
    this.fields = fields
  }
}
