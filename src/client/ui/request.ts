/** JSON call to this app's API. Failures carry a message fit to show the reader. */
export async function request<T>(url: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new Error('Cannot reach the server. Check your connection and try again.')
  })
  const reply = (await res.json().catch(() => null)) as (T & { error?: string }) | null
  if (!res.ok || !reply) throw new Error(reply?.error ?? 'Something went wrong. Please try again.')
  return reply
}
