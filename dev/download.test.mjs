import assert from 'node:assert/strict'
import {test} from 'node:test'
import {chunks} from './download.mjs'

const part = {offset: 0, total: 2, bytes: 1, content: 'YQ==', etag: '"one"'}

test('reuses the first strong validator and preserves exact bytes', async () => {
  const read = async ({offset, etag}) => {
    assert.equal(etag, offset ? part.etag : undefined)
    return {...part, offset, content: offset ? 'Yg==' : part.content}
  }
  const bytes = await Array.fromAsync(chunks(read, {}, 'v1'))
  assert.equal(Buffer.concat(bytes).toString(), 'ab')
})

test('stops before emitting a changed or malformed continuation', async () => {
  for (const change of [
    {etag: '"two"'},
    {etag: undefined},
    {total: 3},
    {offset: 0},
    {content: 'YQ==!'}
  ]) {
    const read = async ({offset}) => offset ? {...part, offset, ...change} : part
    const stream = chunks(read, {}, 'v1')
    assert.deepEqual((await stream.next()).value, Buffer.from('a'))
    await assert.rejects(stream.next(), /Inconsistent protected file/)
  }
})

test('requires a strong validator only for multi-part content', async () => {
  for (const etag of [undefined, '*', 'W/"weak"', '"one", "two"']) {
    const read = async () => ({...part, etag})
    await assert.rejects(chunks(read, {}).next(), /Inconsistent protected file/)
  }
  const read = async () => ({...part, total: 1, etag: null})
  assert.deepEqual(await Array.fromAsync(chunks(read, {})), [Buffer.from('a')])
})
