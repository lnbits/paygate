import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {createRequire} from 'node:module'

const {BASE_URL: base, ADMIN_TOKEN: owner, LNBITS_CORE_PATH: core} = process.env
assert.ok(base.startsWith('http://127.0.0.1:'))
const endpoint = '/api/v1/ext/paygate'
async function http(
  path,
  method = 'GET',
  body,
  token = owner,
  key = null,
  expected = 200
) {
  const res = await fetch(base + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? {Authorization: 'Bearer ' + token} : {}),
      ...(key ? {'X-Api-Key': key} : {})
    },
    body: JSON.stringify(body)
  })
  const raw = await res.text()
  assert.ok(
    expected === 200 ? res.ok : res.status === expected,
    method + ' ' + path.split('?')[0] + ' ' + res.status
  )
  return raw ? JSON.parse(raw) : null
}
const call = (path, method, body, token, expected) =>
  http(endpoint + path, method, body, token, null, expected)
const password = randomUUID()
await http('/users/api/v1/user', 'POST', {
  username: 'visitor',
  password,
  password_repeat: password
})
const {access_token: visitor} = await http(
  '/api/v1/auth',
  'POST',
  {username: 'visitor', password},
  null
)
await http('/api/v1/extension/paygate/enable', 'PUT', undefined, visitor)
const guestWallet = (await http('/api/v1/auth', 'GET', undefined, visitor))
  .wallets[0]
await http('/users/api/v1/balance', 'PUT', {id: guestWallet.id, amount: 5000})
const pay = bolt11 =>
  http(
    '/api/v1/payments',
    'POST',
    {out: true, bolt11},
    null,
    guestWallet.adminkey
  )
import {chunks} from './download.mjs'
const {wallets, providers} = await call('/options')
const wallet = wallets[0].value
const auth = await http('/api/v1/auth')
const merchant = auth.wallets.find(w => w.id === wallet)
assert.ok(providers.includes('stripe'))
const seed = {
  memo: 'Studio session',
  description: 'Watch the full performance.',
  currency: 'sat',
  amount: 42,
  remembers: true,
  url: 'https://example.org/recording',
  wallet
}
const create = (changes = {}, token = owner, status = 200) =>
  call('/paywalls', 'POST', {...seed, ...changes}, token, status)
const link = await create()
const info = id => call('/public/' + id, 'GET', undefined, null)
const view = await info(link.id)
for (const field of ['url', 'wallet', 'headers', 'revision'])
  assert.ok(!(field in view))
assert.deepEqual(await call('/paywalls', 'GET', undefined, visitor), [])
await create({}, visitor, 400)
await call('/paywalls/' + link.id, 'DELETE', undefined, visitor, 400)
await create({kind: 'file', url: 'https://127.0.0.1/book'}, owner, 400)
const buy = (id, amount, fiat = false, status = 200) =>
  call(
    '/paywalls/invoice/' + id,
    'POST',
    {amount, pay_in_fiat: fiat},
    null,
    status
  )
const check = (id, receipt, status = 200) =>
  call('/paywalls/check_invoice/' + id, 'POST', receipt, null, status)
const fixed = '/paywalls/invoice/' + link.id
assert.equal((await call(fixed, 'GET', undefined, null)).amount, 42)
await buy(link.id, 41, false, 400)
await buy(link.id, 42, true, 400)
const priced = await call(fixed + '?amount=42', 'GET', undefined, null)
assert.equal((await check(link.id, priced.receipt)).paid, false)
await check(link.id, {payment_hash: priced.payment_hash}, 400)
await pay(priced.payment_request)
await check(link.id, {...priced.receipt, proof: priced.payment_hash}, 400)
const replays = await Promise.all(
  [0, 1, 2].map(() => check(link.id, priced.receipt))
)
assert.ok(replays.every(r => r.paid && r.url === seed.url))
console.log(
  'Verified owner isolation, exact minimum, payment binding and concurrent checks'
)
const usd = await create({
  currency: 'USD',
  amount: 1.25,
  fiat_provider: 'stripe'
})
await check(usd.id, priced.receipt, 400)
await call(
  '/paywalls/invoice/' + usd.id + '?amount=1249',
  'GET',
  undefined,
  null,
  400
)
const quote = await call(
  '/paywalls/invoice/' + usd.id + '?amount=1250',
  'GET',
  undefined,
  null
)
assert.equal((await check(usd.id, quote.receipt)).paid, false)
const sats = await buy(usd.id, 1.3)
const payment = await pay(sats.payment_request)
assert.ok((await check(usd.id, sats.receipt)).paid)
assert.equal(Math.abs(payment.amount), 1300000)
const hosted = await buy(usd.id, 1.25, true)
assert.equal(hosted.payment_request, 'https://checkout.example.org/pay')
await http(
  '/api/v1/payments/' + hosted.payment_hash,
  'GET',
  undefined,
  null,
  merchant.inkey
)
assert.equal((await check(usd.id, hosted.receipt)).paid, true)
console.log(
  'Verified USD quote, Lightning overpayment and hosted fiat settlement'
)
const file = {kind: 'file', url: 'https://files.example.org/book/{version}'}
const book = await create({
  ...file,
  headers: {Authorization: 'Bearer ' + process.env.FILE_ACCESS}
})
assert.equal(book.has_headers, true)
assert.ok(
  !JSON.stringify(await call('/paywalls')).includes(process.env.FILE_ACCESS)
)
await call('/paywalls/' + book.id, 'PUT', {...seed, ...file})
const order = await buy(book.id, 46)
const read = (body, status = 200) =>
  call('/download/' + book.id, 'POST', body, null, status)
const claim = {...order.receipt, offset: 0, version: 'v1'}
const attachment = body => fetch(base + endpoint + '/attachment/' + book.id, {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify(body)
})
assert.equal((await attachment(claim)).status, 400)
await read(claim, 400)
await pay(order.payment_request)
await read({...claim, version: '../invalid'}, 400)
await read({...claim, offset: -1}, 400)
const permitted = await check(book.id, order.receipt)
assert.ok(permitted.file && permitted.versioned && !permitted.url)
const parts = []
for await (const part of chunks(read, order.receipt, 'v1')) parts.push(part)
assert.equal(parts.length, 2)
assert.ok(
  Buffer.concat(parts).equals(
    Buffer.from(Array.from({length: 76800}, (_, i) => i % 256))
  )
)
assert.equal((await attachment({...claim, proof: randomUUID()})).status, 400)
assert.equal((await attachment({...claim, version: 'changed'})).status, 400)
const result = await attachment({...claim, version: 'v2'})
assert.equal(result.status, 200)
assert.match(result.headers.get('content-disposition'), /attachment; filename="paygate.txt"/)
assert.equal(await result.text(), 'paid content'.repeat(6400))
await call('/paywalls/' + book.id, 'PUT', {...seed, ...file, headers: {}})
assert.equal((await attachment(claim)).status, 400)
await read(claim, 400)
for (const gate of [book, usd]) await call('/paywalls/' + gate.id, 'DELETE')
console.log(
  'Verified protected bytes, offsets, version, authentication and private headers'
)
const original = Boolean(process.env.PYTHON_SOURCE)
const py =
  original &&
  (await http(
    '/paywall/api/v1/paywalls',
    'POST',
    {...seed, extras: {type: 'url'}},
    null,
    merchant.adminkey
  ))
const {chromium} = createRequire(core + '/package.json')('playwright')
const browser = await chromium.launch()
try {
  for (const [width, height] of [
    [1440, 960],
    [390, 844]
  ])
    for (const dark of [false, true])
      for (const old of original ? [true, false] : [false]) {
        const context = await browser.newContext({
          viewport: {width, height},
          timezoneId: 'UTC'
        })
        await context.route('**/*', r =>
          new URL(r.request().url()).origin === base ? r.continue() : r.abort()
        )
        await context.addCookies([
          {name: 'cookie_access_token', value: owner, url: base},
          {name: 'is_lnbits_user_authorized', value: 'true', url: base}
        ])
        const page = await context.newPage()
        const errors = []
        page.setDefaultTimeout(15000)
        page.on('pageerror', () => errors.push('page exception'))
        page.on('console', m => {
          if (m.type() === 'error' || /content security policy/i.test(m.text()))
            errors.push('console or CSP error')
        })
        await page.addInitScript(() => {
          if (window === window.top && location.protocol === 'http:')
            localStorage.setItem('lnbits.disclaimerShown', 'true')
        })
        const prefix =
          'dist/' +
          (old ? 'python' : 'wasm') +
          '-' +
          width +
          '-' +
          (dark ? 'dark' : 'light')
        const theme = '?dark=' + dark
        const ui = old ? page : page.frameLocator('iframe.wasm-extension-frame')
        await page.goto(base + (old ? '/paywall/' : '/ext/paygate') + theme)
        await ui.getByText('Studio session', {exact: true}).first().waitFor()
        await ui
          .locator(dark ? 'body.body--dark' : 'body.body--light')
          .waitFor()
        await page.waitForTimeout(300)
        await page.screenshot({path: prefix + '.png'})
        await ui.getByText('New paywall', {exact: true}).first().click()
        await ui.getByText('Title *', {exact: true}).first().waitFor()
        await page.waitForTimeout(350)
        await page.screenshot({path: prefix + '-add.png'})
        await context.clearCookies()
        await page.goto(
          base + (old ? '/paywall/' + py.id : '/ext/paygate/' + link.id) + theme
        )
        await ui
          .getByText('Watch the full performance.', {exact: true})
          .first()
          .waitFor()
        await ui
          .locator(dark ? 'body.body--dark' : 'body.body--light')
          .waitFor()
        await page.waitForTimeout(350)
        await page.screenshot({path: prefix + '-public.png'})
        if (!old) {
          const frame = page.frames().find(f => f.parentFrame())
          assert.equal(
            await frame.evaluate(() =>
              window.paygateBridge
                .request({
                  action: 'ui.download_file',
                  filename: 'file.zip',
                  data: 'AA=='
                })
                .then(
                  () => true,
                  () => false
                )
            ),
            false
          )
          await ui.locator('input[type=number]').fill('56')
          const result = page.waitForResponse(
            r =>
              r.url().includes('/paywalls/invoice/') &&
              r.request().method() === 'POST'
          )
          await ui.getByText('Pay', {exact: true}).click()
          const {payment_request} = await (await result).json()
          await ui.locator('canvas').waitFor()
          await pay(payment_request)
          await ui.getByText('Open URL', {exact: true}).waitFor()
          await page.reload()
          await ui.getByText('Open URL', {exact: true}).waitFor()
          await ui.getByText('Open URL', {exact: true}).click()
          await page
            .getByText(/example.org/)
            .first()
            .waitFor()
          assert.deepEqual(errors, [])
        }
        await context.close()
        console.log('Verified', prefix)
      }
} finally {
  await browser.close()
}
await call('/paywalls/' + link.id, 'PATCH', {
  ...seed,
  url: 'https://example.org/updated'
})
await check(link.id, priced.receipt, 400)
console.log('Verified receipt revocation on destination change')
