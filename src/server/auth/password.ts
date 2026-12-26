import { fromHex, randomHex, toHex } from './hex.ts'

// Workers rejects PBKDF2 above 100,000 iterations, so use SHA-512 to get more work per iteration.
const ITERATIONS = 100_000

// Compared against when the email is unknown, so both login failures cost the same time.
export const DUMMY_HASH = `${ITERATIONS}:${'00'.repeat(16)}:${'00'.repeat(32)}`

async function derive(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  const bytes = new TextEncoder().encode(password)
  const key = await crypto.subtle.importKey('raw', bytes, 'PBKDF2', false, ['deriveBits'])
  const params = { name: 'PBKDF2', hash: 'SHA-512', salt, iterations }
  return new Uint8Array(await crypto.subtle.deriveBits(params, key, 256))
}

// Stored as "iterations:saltHex:hashHex"
export async function hashPassword(password: string) {
  const salt = randomHex(16)
  return `${ITERATIONS}:${salt}:${toHex(await derive(password, fromHex(salt), ITERATIONS))}`
}

export async function verifyPassword(password: string, stored: string) {
  const [iterations, salt, hash] = stored.split(':')
  const actual = await derive(password, fromHex(salt), Number(iterations))
  const expected = fromHex(hash)
  // Constant-time comparison.
  let diff = actual.length ^ expected.length
  for (let i = 0; i < actual.length; i++) diff |= actual[i] ^ expected[i]
  return diff === 0
}
