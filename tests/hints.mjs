import assert from 'node:assert/strict'

export async function checkHints(page) {
  const missing = await page.locator('button, a[href], input, select').evaluateAll(controls =>
    controls.filter(control => {
      const ids = control.getAttribute('aria-describedby')?.split(/\s+/) || []
      return !ids.some(id => {
        const hint = document.getElementById(id)
        return hint?.role === 'tooltip' && hint.textContent.trim()
      })
    }).map(control => control.outerHTML)
  )
  assert.deepEqual(missing, [])
}

export async function checkHover(page, control, expected) {
  await page.mouse.move(0, 0)
  await control.hover()
  const tooltip = page.getByRole('tooltip')
  await tooltip.waitFor()
  assert.match(await tooltip.innerText(), expected)
  const box = await tooltip.boundingBox()
  const { width, height } = page.viewportSize()
  assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height)
  await page.keyboard.press('Escape')
  await tooltip.waitFor({ state:'hidden' })
}

export async function checkTouch(browser, origin) {
  const page = await browser.newPage({ hasTouch:true, viewport:{ width:360, height:740 } })
  page.setDefaultTimeout(6000)
  await page.goto(origin + '/login')
  const button = page.getByRole('button', { name:'Preencher' })
  await button.waitFor()
  const { x, y, width, height } = await button.boundingBox()
  const client = await page.context().newCDPSession(page)
  await client.send('Input.dispatchTouchEvent', {
    type:'touchStart', touchPoints:[{ x:x + width / 2, y:y + height / 2 }]
  })
  await page.getByRole('tooltip').waitFor()
  await client.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] })
  const email = page.getByLabel('E-mail', { exact:true })
  assert.equal(await email.inputValue(), '')
  await button.tap()
  assert.match(await email.inputValue(), /@gmail\.com$/)
  await page.close()
}
