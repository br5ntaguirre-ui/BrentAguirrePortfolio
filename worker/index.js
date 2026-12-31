// iPhones and Safari only play a video or song when the server can send it a piece at a time,
// and static files are always sent whole. This runs for /videos/* and /music/* only (see wrangler.jsonc) and does the cutting.
export default {
  async fetch(request, env) {
    const wanted = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') ?? '')
    const whole = await env.ASSETS.fetch(request)
    const type = whole.headers.get('content-type') ?? ''
    if (whole.status !== 200 || !/^(video|audio)\//.test(type)) return whole

    const headers = new Headers(whole.headers)
    headers.set('accept-ranges', 'bytes')
    if (request.method !== 'GET' || !wanted || (!wanted[1] && !wanted[2])) return new Response(whole.body, { headers })

    // The size isn't known until the file is read. Cloudflare allows 25 MB a file at most, so it fits in memory.
    const file = await whole.arrayBuffer()
    const size = file.byteLength
    // "bytes=5-9" is a stretch, "bytes=5-" is everything from there, "bytes=-5" is the last five
    const start = wanted[1] ? Number(wanted[1]) : Math.max(0, size - Number(wanted[2]))
    const end = wanted[1] && wanted[2] ? Math.min(Number(wanted[2]), size - 1) : size - 1
    if (start > end) {
      headers.set('content-range', `bytes */${size}`)
      headers.delete('content-length')
      return new Response(null, { status: 416, headers })
    }
    const length = end - start + 1
    headers.set('content-range', `bytes ${start}-${end}/${size}`)
    headers.set('content-length', String(length))
    return new Response(new Uint8Array(file, start, length), { status: 206, headers })
  }
}
