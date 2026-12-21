import { chromium } from 'playwright-core'
import next from 'next'
import { createServer } from 'node:http'
import assert from 'node:assert/strict'

const app = next({dev:false})
await app.prepare()
const server = createServer(app.getRequestHandler())
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
let browser
try {
  browser = await chromium.launch({channel:'msedge', headless:true})
  const page = await browser.newPage()
  page.setDefaultTimeout(6000)
  await page.goto('http://127.0.0.1:' + server.address().port, {waitUntil:'networkidle'})
  const click = name => page.getByRole('button', {name}).click()
  await click('Adicionar despesa')
  await page.getByText('Revise os campos indicados.').waitFor()
  await page.getByLabel('Descrição').fill('Táxi')
  await page.getByLabel('Valor').fill('45,90')
  await page.getByLabel('Categoria').selectOption('Transporte')
  await click('Adicionar despesa')
  await page.getByText('Despesa cadastrada.').waitFor()
  await page.reload()
  await page.setViewportSize({width:360,height:740})
  await click('Editar Táxi')
  await page.getByLabel('Valor').fill('50')
  await click('Salvar alterações')
  await page.locator('li').getByText(/50,00/).waitFor()
  assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth))
  page.once('dialog', dialog => dialog.accept())
  await click('Excluir Táxi')
  await page.getByText('Nenhuma despesa cadastrada').waitFor()
  console.log('CRUD e persistência verificados no Edge.')
} catch (error) {
  console.error(error)
  process.exitCode = 1
} finally {
  await browser?.close()
  server.close()
  await app.close()
}
