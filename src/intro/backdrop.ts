import { POST } from './shaders'

export type Uniforms = Record<string, number | number[]>
export interface Look { bloom: number; ca: number; grain: number; vig: number }
export interface Backdrop { canvas: HTMLCanvasElement; draw(t: number, uniforms: Uniforms, look: Look): void; drop(): void }

const PHOTO = [1024, 576] as const // every file in /images/intro is this big

const loadPhoto = (name: string) => {
  const photo = new Image()
  photo.src = `/images/intro/${name}.webp`
  return photo.decode().then(() => photo)
}

/** A canvas that draws one of the scenes. Gives null where WebGL is missing or would run on the processor. */
export async function makeBackdrop(scene: string, photos: string[], force: boolean): Promise<Backdrop | null> {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, failIfMajorPerformanceCaveat: !force, powerPreference: 'high-performance' })
  if (!gl) return null
  // some browsers draw without a graphics card and don't say so when asked
  const card = gl.getExtension('WEBGL_debug_renderer_info')
  if (!force && /swiftshader|llvmpipe|basic render|software/i.test(String(gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER)))) return null
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null

  const program = (source: string) => {
    const p = gl.createProgram()!
    const vertex = '#version 300 es\nin vec2 a;out vec2 uv;void main(){uv=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}'
    for (const [kind, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, source]] as const) {
      const shader = gl.createShader(kind)!
      gl.shaderSource(shader, text)
      gl.compileShader(shader)
      gl.attachShader(p, shader)
    }
    gl.bindAttribLocation(p, 0, 'a')
    gl.linkProgram(p)
    return p
  }
  const first = program(scene)
  const second = program(POST)
  const images = await Promise.all(photos.map(loadPhoto))
  // read after the photos have loaded, so the browser can compile in the meantime
  for (const p of [first, second]) if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null

  const spots = new Map<string, WebGLUniformLocation | null>()
  const types = new Map<string, number>()
  for (const p of [first, second]) {
    const label = p === first ? '1' : '2'
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const info = gl.getActiveUniform(p, i)!
      const name = label + info.name.replace('[0]', '')
      spots.set(name, gl.getUniformLocation(p, info.name))
      types.set(name, info.type)
    }
  }
  const put = (label: string, values: Uniforms) => {
    for (const key in values) {
      const spot = spots.get(label + key)
      if (!spot) continue
      const list = [values[key]].flat()
      const type = types.get(label + key)
      if (type === gl.FLOAT) gl.uniform1fv(spot, list)
      else if (type === gl.FLOAT_VEC2) gl.uniform2fv(spot, list)
      else if (type === gl.FLOAT_VEC3) gl.uniform3fv(spot, list)
      else if (type === gl.FLOAT_VEC4) gl.uniform4fv(spot, list)
      else if (type === gl.FLOAT_MAT3) gl.uniformMatrix3fv(spot, false, list)
      else gl.uniform1i(spot, list[0])
    }
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  const smooth = (kind: number) => {
    gl.texParameteri(kind, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(kind, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(kind, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  }
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture())
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 10, gl.RGBA8, ...PHOTO, images.length)
  images.forEach((image, i) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, ...PHOTO, 1, gl.RGBA, gl.UNSIGNED_BYTE, image))
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY)
  smooth(gl.TEXTURE_2D_ARRAY)

  gl.activeTexture(gl.TEXTURE1)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  smooth(gl.TEXTURE_2D)
  const buffer = gl.createFramebuffer()
  let most = 1_300_000 // pixels drawn; everything in the scene is soft, so this needn't match the screen
  const size = () => {
    const [w, h] = [document.documentElement.clientWidth, window.innerHeight]
    const scale = Math.min(1, Math.sqrt(most / (w * h)))
    canvas.width = Math.round(w * scale)
    canvas.height = Math.round(h * scale)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, canvas.width, canvas.height, 0, gl.RGBA, gl.HALF_FLOAT, null)
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, gl.getParameter(gl.TEXTURE_BINDING_2D), 0)
  }
  size()
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return null
  window.addEventListener('resize', size)

  // slow graphics get fewer pixels: judged on every eighth frame
  let [frames, since] = [0, 0]
  const pace = () => {
    const now = performance.now()
    if (frames++ % 8) return
    const each = (now - since) / 8
    since = now
    if (frames < 10 || each < 24 || each > 400 || most < 200_000) return
    most *= 0.55
    size()
  }

  return {
    canvas,
    draw(t, uniforms, look) {
      pace()
      const res = [canvas.width, canvas.height]
      gl.useProgram(first)
      put('1', { t, res, T: 0, ...uniforms })
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.useProgram(second)
      put('2', { t, res, S0: 1, ...look })
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    drop() {
      window.removeEventListener('resize', size)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      canvas.remove()
    }
  }
}
