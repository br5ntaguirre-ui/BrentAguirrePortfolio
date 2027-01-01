import sizes from './sizes.json'

// iPhones and Safari only play a video or song when the server can send it a piece at a time,
// and static files are always sent whole. This runs for /videos/* and /music/* only (see wrangler.jsonc) and does the cutting.
export default {
  async fetch(request, env) {
    const wanted = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') ?? '')
    const whole = await env.ASSETS.fetch(request)
    const type = whole.headers.get('content-type') ?? ''
    if (whole.status !== 200 || !/^(video|audio)\//.test(type)) return whole

    // public/_headers isn't used for what a Worker sends
    const headers = new Headers(whole.headers)
    headers.set('x-content-type-options', 'nosniff')
    const size = sizes[new URL(request.url).pathname]
    if (!size) return new Response(whole.body, { headers })
    headers.set('accept-ranges', 'bytes')

    // a piece of an older version of the file can't be continued with this one
    const version = request.headers.get('if-range')
    const changed = version && version !== headers.get('etag')
    if (request.method !== 'GET' || !wanted || (!wanted[1] && !wanted[2]) || changed) return new Response(whole.body, { headers })

    // "bytes=5-9" is a stretch, "bytes=5-" is everything from there, "bytes=-5" is the last five
    const start = wanted[1] ? Number(wanted[1]) : Math.max(0, size - Number(wanted[2]))
    const end = wanted[1] && wanted[2] ? Math.min(Number(wanted[2]), size - 1) : size - 1
    if (start > end) {
      await whole.body?.cancel()
      headers.set('content-range', `bytes */${size}`)
      headers.delete('content-length')
      return new Response(null, { status: 416, headers })
    }
    headers.set('content-range', `bytes ${start}-${end}/${size}`)
    headers.set('content-length', String(end - start + 1))
    // FixedLengthStream is Cloudflare's: without it the piece goes out without its length
    const piece = new FixedLengthStream(end - start + 1)
    cut(whole.body, start, end + 1).pipeTo(piece.writable).catch(() => {}) // the visitor left halfway
    return new Response(piece.readable, { status: 206, headers })
  }
}

// Passes on only the bytes from `start` up to `stop`, without ever holding the whole file, and stops reading once it has them.
function cut(body, start, stop) {
  const reader = body.getReader()
  let at = 0
  return new ReadableStream({
    async pull(out) {
      while (true) {
        const { done, value } = await reader.read()
        if (done) return out.close()
        const piece = value.subarray(Math.max(0, start - at), Math.max(0, stop - at))
        at += value.byteLength
        if (piece.byteLength) out.enqueue(piece)
        if (at >= stop) {
          out.close()
          return reader.cancel()
        }
        if (piece.byteLength) return
      }
    },
    cancel: (why) => reader.cancel(why)
  })
}
