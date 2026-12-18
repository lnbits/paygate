// Pass the private receipt on standard input, never in the query string.
import {pathToFileURL} from 'node:url'
export async function* chunks(read, receipt, version) {
  let total, etag
  let offset = 0
  do {
    const row = await read({...receipt, version, offset, etag})
    const part = Buffer.from(row.content, 'base64')
    if (!offset) {
      total = row.total
      etag = row.etag
    }
    if (
      !Number.isSafeInteger(total) ||
      total > 2 ** 32 ||
      total !== row.total ||
      row.etag !== etag ||
      (part.length < total &&
        (typeof etag !== 'string' || !/^"[!#-~]{1,254}"$/.test(etag))) ||
      part.toString('base64') !== row.content ||
      row.offset !== offset ||
      !part.length ||
      part.length !== row.bytes ||
      part.length > 65536 ||
      offset + part.length > total
    )
      throw Error('Inconsistent protected file')
    yield part
    offset += part.length
  } while (offset < total)
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const [, , url, version] = process.argv
  const endpoint = new URL(url)
  if (
    endpoint.protocol !== 'https:' ||
    !/^\/api\/v1\/ext\/paygate\/download\/[a-zA-Z0-9_-]+$/.test(
      endpoint.pathname
    )
  )
    throw Error('Use an HTTPS Paygate download endpoint')
  let input = ''
  for await (const data of process.stdin) input += data
  const read = async body => {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      redirect: 'error',
      body: JSON.stringify(body)
    })
    if (!response.ok) throw Error('Protected file unavailable')
    return response.json()
  }
  const {pipeline} = await import('node:stream/promises')
  await pipeline(chunks(read, JSON.parse(input), version), process.stdout)
}
