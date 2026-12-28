// The few things the smoke test needs from Chrome, over its DevTools protocol.
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))

async function pageSocket(port) {
  for (let i = 0; i < 100; i++) {
    const tabs = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json(), () => [])
    const tab = tabs.find((t) => t.type === 'page')
    if (tab) return new WebSocket(tab.webSocketDebuggerUrl)
    await sleep(100)
  }
  throw new Error('Chrome did not start')
}

export async function openBrowser(port) {
  const socket = await pageSocket(port)
  await new Promise((done) => (socket.onopen = done))
  const waiting = new Map()
  const errors = []
  let id = 0
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data)
    if (message.id) waiting.get(message.id)(message.result)
    if (message.method === 'Runtime.exceptionThrown') {
      errors.push(message.params.exceptionDetails.exception?.description?.split('\n')[0])
    }
  }
  const send = (method, params = {}) => new Promise((done) => {
    waiting.set(++id, done)
    socket.send(JSON.stringify({ id, method, params }))
  })
  const run = async (expression) =>
    (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.value

  /** Waits up to 10 seconds for the expression to be true. */
  const until = async (expression) => {
    for (let i = 0; i < 100; i++) {
      if (await run(expression)) return true
      await sleep(100)
    }
    return false
  }
  const go = async (url) => {
    await send('Page.navigate', { url })
    await sleep(300)
    await until(`document.readyState === 'complete' && !!document.querySelector('main')`)
  }
  const click = async (text) => {
    const find = `[...document.querySelectorAll('button, a')].find((e) => e.textContent.trim() === ${JSON.stringify(text)})`
    if (!(await until(`!!${find}`))) return errors.push(`No button called "${text}"`)
    await run(`${find}.click()`)
    await sleep(300)
  }
  const upload = async (file) => {
    await until(`!!document.querySelector('input[type="file"]')`)
    const { root } = await send('DOM.getDocument')
    const { nodeId } = await send('DOM.querySelector', { nodeId: root.nodeId, selector: 'input[type="file"]' })
    await send('DOM.setFileInputFiles', { nodeId, files: [file] })
  }
  await send('Runtime.enable')
  return { run, until, go, click, upload, errors }
}
