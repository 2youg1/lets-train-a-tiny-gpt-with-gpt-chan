// SPDX-License-Identifier: MPL-2.0
// The GPU path only draws particles. It neither samples the art nor rerenders the UI.
import type { Weather } from './weather'
const shader = `
struct Scene { width:f32, height:f32, seconds:f32, rain:f32, light:f32, slope:f32, pace:f32, pad:f32 }
@group(0) @binding(0) var<uniform> scene:Scene;
struct Varyings {
  @builtin(position) clip:vec4f,
  @location(0) uv:vec2f,
  @location(1) color:vec4f,
  @location(2) drop:f32
}
fn hash(x:f32)->f32 { return fract(sin(x*73.813+19.)*19931.876); }
@vertex fn vertex(@builtin(vertex_index) vertex:u32,@builtin(instance_index) i:u32)->Varyings {
  let plane=array(vec2f(-1,-1),vec2f(1,-1),vec2f(1,1),vec2f(-1,-1),vec2f(1,1),vec2f(-1,1));
  let uv=plane[vertex];
  let seed=f32(i)*8.21;
  let depth=hash(seed+0.2);
  let t=scene.seconds*scene.pace;
  let size=vec2f(scene.width,scene.height);
  var origin=vec2f(hash(seed),hash(seed+0.4))*size;
  var xy=vec2f(0.);
  var color=vec4f(0.);
  let isRain=i>=75u;
  if(isRain) {
    let speed=340.+depth*410.;
    let y=fract(hash(seed+0.4)+t*speed/(size.y+60.))*(size.y+60.)-30.;
    let x=fract(hash(seed)+y*scene.slope/size.x)*size.x;
    let h=5.+depth*14.;
    xy=vec2f(x,y)+vec2f(uv.x*(0.45+depth*0.52)+uv.y*h*scene.slope,uv.y*h);
    color=vec4f(0.60,0.85,1.,(0.06+0.21*depth)*scene.rain);
  } else {
    let p=t*(0.32+depth)+seed;
    let y=fract(hash(seed+0.4)-t*(4.+depth*11.)/size.y)*size.y;
    let r=1.1+depth*depth*6.;
    xy=vec2f(origin.x+sin(p*0.6)*15.,y)+r*uv;
    color=vec4f(mix(vec3f(0.58,0.91,1.),vec3f(1.,0.86,0.57),hash(seed+27.)),scene.light*(0.4+0.37*sin(p*1.7))*smoothstep(0.,85.,min(y,size.y-y)));
  }
  return Varyings(vec4f((xy/size*2.-1.)*vec2f(1.,-1.),0.,1.),uv,color,select(0.,1.,isRain));
}
@fragment fn fragment(v:Varyings)->@location(0) vec4f {
  let a=abs(v.uv);
  let falloff=max(0.,1.-length(a));
  var alpha=falloff*falloff*falloff+max(0.,1.-min(a.x,a.y)*9.)*falloff*0.52;
  if(v.drop>0.) { alpha=(1.-a.x)*(1.-a.y*a.y); }
  let opacity=min(1.,alpha*v.color.a);
  return vec4f(v.color.rgb*opacity,opacity);
}`

type Draw = (sec: number, weather: Weather) => void
async function accelerated(el: HTMLCanvasElement, lost: () => void) {
  const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'low-power' })
  if (!adapter || adapter.info?.isFallbackAdapter) throw Error('No hardware adapter')
  const device = await adapter.requestDevice()
  const format = navigator.gpu.getPreferredCanvasFormat()
  const program = device.createShaderModule({ code: shader })
  const blend: GPUBlendComponent = { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' }
  const pipeline = await device.createRenderPipelineAsync({
    layout: 'auto',
    vertex: { module: program, entryPoint: 'vertex' },
    fragment: {
      module: program,
      entryPoint: 'fragment',
      targets: [{ format, blend: { color: blend, alpha: blend } }],
    },
  })
  const state = device.createBuffer({ size: 32, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST })
  const group = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: { buffer: state } }],
  })
  const ctx = el.getContext('webgpu')!
  ctx.configure({ device, format, alphaMode: 'premultiplied' })
  device.lost.then(lost)
  const values = new Float32Array(8)
  return (sec: number, weather: Weather) => {
    values.set([el.clientWidth, el.clientHeight, sec, ...weather, 0])
    device.queue.writeBuffer(state, 0, values)
    const stream = device.createCommandEncoder()
    const pass = stream.beginRenderPass({
      colorAttachments: [
        {
          view: ctx.getCurrentTexture().createView(),
          loadOp: 'clear',
          storeOp: 'store',
          clearValue: [0, 0, 0, 0],
        },
      ],
    })
    pass.setPipeline(pipeline)
    pass.setBindGroup(0, group)
    if (weather[1]) pass.draw(6, 75)
    if (weather[0]) pass.draw(6, 365, 0, 75)
    pass.end()
    device.queue.submit([stream.finish()])
  }
}
function software(el: HTMLCanvasElement): Draw {
  const ctx = el.getContext('2d')!
  const drops = Array.from({ length: 250 }, () => [Math.random(), Math.random(), Math.random()])
  return (seconds, [rain, light, slope, pace]) => {
    const t = seconds * pace
    const w = el.width,
      h = el.height
    ctx.clearRect(0, 0, w, h)
    if (rain) {
      ctx.strokeStyle = 'rgba(192,220,255,' + rain * 0.14 + ')'
      ctx.lineWidth = 0.8
      ctx.beginPath()
      for (const [a, b, z] of drops) {
        const y = ((b * (h + 50) + t * (280 + 435 * z)) % (h + 50)) - 25
        const x = (a * w + y * slope + w) % w
        const dy = z * 19 + 7
        ctx.moveTo(x, y)
        ctx.lineTo(x + dy * slope, y + dy)
      }
      ctx.stroke()
    }
    for (let i = 0; light && i < 56; i++) {
      const [a, b, z] = drops[i]
      const y = (b * h - ((t * (3 + 9 * z)) % h) + h) % h
      const x = a * w + Math.sin(t * 0.46 + b * 70) * 16
      const r = 0.6 + 1.15 * z
      ctx.fillStyle = i % 3 ? '#fff1bc' : '#b2edff'
      ctx.globalAlpha = light * (0.36 + 0.33 * Math.sin(b * 60 + t * (0.8 + z)))
      ctx.beginPath()
      ctx.arc(x, y, r, 0, 2 * Math.PI)
      ctx.fill()
      if (i % 5 === 0) {
        ctx.fillRect(x - 3.5, y - 0.33, 7, 0.66)
        ctx.fillRect(x - 0.38, y - 5, 0.76, 10)
      }
    }
    ctx.globalAlpha = 1
  }
}
export function atmosphere(root: HTMLElement, report: (mode: string) => void) {
  let el = document.createElement('canvas')
  el.hidden = true
  root.append(el)
  let draw: Draw | undefined
  let weather: Weather | undefined
  let gpu = false,
    active = true,
    last = -100,
    pending = 0
  function frame(t: number) {
    pending = 0
    if (!active || !weather || !draw) return
    pending = requestAnimationFrame(frame)
    if (t - last < (gpu ? 16 : 32)) return
    last = t
    const scale = gpu ? Math.min(1.75, window.devicePixelRatio) : 1
    const width = Math.floor(el.clientWidth * scale)
    const height = Math.floor(el.clientHeight * scale)
    if (!width || !height) return
    if (el.width !== width || el.height !== height) {
      el.width = width
      el.height = height
    }
    draw(t * 0.001, weather)
  }
  // No frame callback on a still, in the gallery, or while the page is hidden.
  function update(value?: Weather) {
    weather = value && (value[0] || value[1]) ? value : undefined
    el.hidden = !weather
    if (!weather) {
      if (pending) cancelAnimationFrame(pending)
      pending = 0
    } else if (active && draw && !pending) {
      last = -100
      pending = requestAnimationFrame(frame)
    }
  }
  function fallback() {
    if (!active) return
    root.replaceChildren((el = document.createElement('canvas')))
    draw = software(el)
    gpu = false
    report('Canvas 2D')
    update(weather)
  }
  accelerated(el, fallback).then((render) => {
    if (!active) return
    draw = render
    gpu = true
    report('WebGPU')
    update(weather)
  }, fallback)
  return {
    update,
    close() {
      active = false
      update()
      el.remove()
    },
  }
}
// Original, quietly voiced UI chimes. Initialisation always follows a gesture.
let context: AudioContext | undefined
export function chime(level: number, notes = [880, 1320]) {
  if (!level || !window.AudioContext) return
  try {
    const audio = (context ??= new AudioContext())
    if (audio.state === 'suspended') void audio.resume()
    notes.forEach((frequency, i) => {
      const note = audio.createOscillator()
      const gain = audio.createGain()
      note.frequency.value = frequency
      const when = audio.currentTime + i * 0.067
      gain.gain.setValueAtTime(0, when)
      gain.gain.linearRampToValueAtTime(level * 0.044, when + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.00001, when + 0.46)
      note.connect(gain).connect(audio.destination)
      note.start(when)
      note.stop(when + 0.5)
    })
  } catch {
    /* Music can still be played using HTMLAudio. */
  }
}
