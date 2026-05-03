// WebGL pipeline that applies a HALD CLUT (289x17 strip image) to any
// HTMLImageElement / HTMLVideoElement / HTMLCanvasElement source, writing
// the result to a 2D output canvas.
//
// The WebGL context is created lazily and reused across calls.

const VS = `
attribute vec2 a_position;
attribute vec2 a_texCoord;
varying vec2 v_texCoord;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
  v_texCoord = a_texCoord;
}
`

// Trilinear LUT lookup against a 17×289 strip CLUT.
const FS = `
precision mediump float;
uniform sampler2D u_image;
uniform sampler2D u_lut;
uniform float u_flipX;
varying vec2 v_texCoord;

vec3 lookupLut(vec3 c) {
  const float SIZE = 17.0;
  const float TEX_W = 289.0; // SIZE * SIZE

  float bScaled = c.b * (SIZE - 1.0);
  float b0 = floor(bScaled);
  float b1 = min(b0 + 1.0, SIZE - 1.0);
  float bFrac = bScaled - b0;

  float xInSlice = c.r * (SIZE - 1.0);
  float y = c.g * (SIZE - 1.0);

  vec2 uv0 = vec2((b0 * SIZE + xInSlice + 0.5) / TEX_W, (y + 0.5) / SIZE);
  vec2 uv1 = vec2((b1 * SIZE + xInSlice + 0.5) / TEX_W, (y + 0.5) / SIZE);

  vec3 c0 = texture2D(u_lut, uv0).rgb;
  vec3 c1 = texture2D(u_lut, uv1).rgb;

  return mix(c0, c1, bFrac);
}

void main() {
  vec2 uv = v_texCoord;
  if (u_flipX > 0.5) uv.x = 1.0 - uv.x;
  vec4 src = texture2D(u_image, uv);
  gl_FragColor = vec4(lookupLut(src.rgb), src.a);
}
`

let gl: WebGLRenderingContext | null = null
let prog: WebGLProgram | null = null
let glCanvas: HTMLCanvasElement | null = null
let imageTex: WebGLTexture | null = null
let lutTex: WebGLTexture | null = null
const attribs = { pos: -1, tex: -1 }
const uniforms: {
  image: WebGLUniformLocation | null
  lut: WebGLUniformLocation | null
  flipX: WebGLUniformLocation | null
} = { image: null, lut: null, flipX: null }
let lastLutCanvas: HTMLCanvasElement | null = null
let initFailed = false

function compile(g: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const shader = g.createShader(type)!
  g.shaderSource(shader, src)
  g.compileShader(shader)
  if (!g.getShaderParameter(shader, g.COMPILE_STATUS)) {
    const log = g.getShaderInfoLog(shader)
    g.deleteShader(shader)
    throw new Error('Shader compile error: ' + log)
  }
  return shader
}

function init(): boolean {
  if (initFailed) return false
  if (gl) return true
  glCanvas = document.createElement('canvas')
  const ctx =
    glCanvas.getContext('webgl', {
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
    }) ||
    glCanvas.getContext('experimental-webgl', {
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
    })
  if (!ctx) {
    initFailed = true
    return false
  }
  gl = ctx as WebGLRenderingContext

  try {
    const vs = compile(gl, gl.VERTEX_SHADER, VS)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FS)
    prog = gl.createProgram()!
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error('Program link error: ' + gl.getProgramInfoLog(prog))
    }
  } catch (e) {
    console.error(e)
    initFailed = true
    gl = null
    return false
  }

  attribs.pos = gl.getAttribLocation(prog, 'a_position')
  attribs.tex = gl.getAttribLocation(prog, 'a_texCoord')
  uniforms.image = gl.getUniformLocation(prog, 'u_image')
  uniforms.lut = gl.getUniformLocation(prog, 'u_lut')
  uniforms.flipX = gl.getUniformLocation(prog, 'u_flipX')

  // unit quad (clip-space) + flipped texCoords (so output is right-side-up
  // when paired with UNPACK_FLIP_Y_WEBGL=true on the source upload)
  const posBuf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuf)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  )
  gl.enableVertexAttribArray(attribs.pos)
  gl.vertexAttribPointer(attribs.pos, 2, gl.FLOAT, false, 0, 0)

  const texBuf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, texBuf)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([0, 1, 1, 1, 0, 0, 1, 0]),
    gl.STATIC_DRAW,
  )
  gl.enableVertexAttribArray(attribs.tex)
  gl.vertexAttribPointer(attribs.tex, 2, gl.FLOAT, false, 0, 0)

  imageTex = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, imageTex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

  lutTex = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, lutTex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

  gl.useProgram(prog)
  return true
}

export function isLutSupported(): boolean {
  return init()
}

type Source = HTMLVideoElement | HTMLCanvasElement | HTMLImageElement | ImageBitmap

/**
 * Apply the given LUT to a source image, writing the result to `output`.
 * Returns true on success. If WebGL is unavailable or the source isn't ready,
 * returns false (and `output` is untouched).
 */
export function applyLutToCanvas(
  source: Source,
  lutCanvas: HTMLCanvasElement,
  output: HTMLCanvasElement,
  options: { flipX?: boolean } = {},
): boolean {
  if (!init() || !gl || !prog || !glCanvas || !imageTex || !lutTex) return false

  // sanity-check source
  const sw =
    'videoWidth' in source
      ? (source as HTMLVideoElement).videoWidth
      : (source as HTMLCanvasElement | HTMLImageElement).width
  const sh =
    'videoHeight' in source
      ? (source as HTMLVideoElement).videoHeight
      : (source as HTMLCanvasElement | HTMLImageElement).height
  if (!sw || !sh) return false

  const w = output.width
  const h = output.height
  if (glCanvas.width !== w || glCanvas.height !== h) {
    glCanvas.width = w
    glCanvas.height = h
  }
  gl.viewport(0, 0, w, h)
  gl.useProgram(prog)

  // upload source — orientation handled by the texCoord buffer (no flip-Y)
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D, imageTex)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
  try {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source as TexImageSource)
  } catch {
    return false
  }

  // upload LUT (cached — only re-upload if it changed)
  if (lastLutCanvas !== lutCanvas) {
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, lutTex)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false) // LUT keeps its native orientation
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, lutCanvas)
    lastLutCanvas = lutCanvas
  } else {
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, lutTex)
  }

  gl.uniform1i(uniforms.image, 0)
  gl.uniform1i(uniforms.lut, 1)
  gl.uniform1f(uniforms.flipX!, options.flipX ? 1.0 : 0.0)

  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

  // copy to output 2D canvas
  const outCtx = output.getContext('2d')
  if (outCtx) {
    outCtx.clearRect(0, 0, w, h)
    outCtx.drawImage(glCanvas, 0, 0)
  }

  return true
}
