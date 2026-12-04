// Ported 1:1 from the reference bundle (texts/hero.txt → assets/HeroScene-*.js).
// three.js ring of 6 curved category panels with reflections, floor glow and accent particles.
import { useEffect, useRef } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Clock,
  Color,
  DoubleSide,
  Group,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Raycaster,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'

const PANEL_W = 2.15
const PANEL_H = 2.85
const RADIUS = 3.35
const BEND = 0.09

const panelVert = `
  varying vec2 vUv;
  uniform float uBend;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.z -= p.x * p.x * uBend;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const panelFrag = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uMap;
  uniform float uImgAspect;
  uniform float uPanelAspect;
  uniform float uDim;
  uniform float uReady;
  uniform float uTime;
  uniform float uReflect;
  uniform vec3 uAccent;

  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    // object-fit: cover
    vec2 uv = vUv;
    if (uImgAspect > uPanelAspect) {
      uv.x = (uv.x - 0.5) * (uPanelAspect / uImgAspect) + 0.5;
    } else {
      uv.y = (uv.y - 0.5) * (uImgAspect / uPanelAspect) + 0.5;
    }
    vec3 img = texture2D(uMap, uv).rgb;

    vec3 placeholder = mix(vec3(0.06, 0.06, 0.08), uAccent * 0.35, vUv.y * 0.6);
    vec3 col = mix(placeholder, img, uReady);

    // Depth: darken the lower part, lift the top edge.
    col *= mix(0.72, 1.06, smoothstep(0.0, 0.85, vUv.y));

    // Side panels recede into the dark.
    col = mix(col, col * 0.22 + uAccent * 0.04, uDim);

    // Travelling sheen on the front panel.
    float band = smoothstep(0.0, 0.08, 0.08 - abs(fract((vUv.x + vUv.y * 0.6) * 0.5 - uTime * 0.08) - 0.5));
    col += band * 0.10 * (1.0 - uDim);

    // Rounded corners + accent rim light.
    vec2 p = (vUv - 0.5) * vec2(uPanelAspect, 1.0);
    float d = roundedBox(p, vec2(uPanelAspect, 1.0) * 0.5, 0.06);
    float alpha = 1.0 - smoothstep(-0.003, 0.0, d);
    float rim = smoothstep(-0.018, 0.0, d) * alpha;
    col = mix(col, uAccent * 1.4 + 0.15, rim * (1.0 - uDim * 0.7) * 0.85);

    if (!gl_FrontFacing) col *= 0.25;

    if (uReflect > 0.5) {
      alpha *= (1.0 - smoothstep(0.0, 0.42, vUv.y)) * 0.2;
    }
    if (alpha < 0.002) discard;
    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`

const floorFrag = `
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uAccent;
  uniform float uTime;
  uniform float uRadius;
  void main() {
    vec2 p = (vUv - 0.5) * 14.0;
    float r = length(p);
    float glow = exp(-r * r * 0.05) * 0.55;
    float ring = smoothstep(0.03, 0.0, abs(r - uRadius)) * 0.6;
    float a = atan(p.y, p.x);
    float dashes = step(0.5, fract(a * 18.0 / 6.2831 + uTime * 0.05));
    float ring2 = smoothstep(0.02, 0.0, abs(r - uRadius * 1.55)) * dashes * 0.35;
    float fade = 1.0 - smoothstep(4.0, 7.0, r);
    vec3 col = uAccent * (glow + ring + ring2);
    gl_FragColor = vec4(col, (glow + ring + ring2) * fade);
    #include <colorspace_fragment>
  }
`

const basicVert = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const pointsVert = `
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    p.y += sin(uTime * 0.4 + aPhase) * 0.15;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (18.0 / -mv.z);
    vAlpha = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * 1.3 + aPhase * 3.0));
  }
`

const pointsFrag = `
  precision highp float;
  uniform vec3 uAccent;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    vec3 col = mix(vec3(1.0), uAccent, 0.55);
    gl_FragColor = vec4(col, a * vAlpha * 0.8);
    #include <colorspace_fragment>
  }
`

const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a))

export default function HeroScene({ items, active, onSelect, onOpen, onHoverChange, onError, className = '' }) {
  const mountRef = useRef(null)
  const activeRef = useRef(active)
  const cbRef = useRef({ onSelect, onOpen, onHoverChange })
  activeRef.current = active
  cbRef.current = { onSelect, onOpen, onHoverChange }

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    let renderer
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch {
      onError?.()
      return
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio, 2)
    renderer.setPixelRatio(dpr)
    renderer.outputColorSpace = SRGBColorSpace
    renderer.setClearColor(0, 0)
    mount.appendChild(renderer.domElement)
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.touchAction = 'pan-y'

    const scene = new Scene()
    const camera = new PerspectiveCamera(34, 1, 0.1, 100)
    const camBase = new Vector3(0, 0.55, 10.2)
    camera.position.copy(camBase)

    const accent = new Color(items[active]?.accent || '#7557F6')
    const accentTarget = accent.clone()
    const ring = new Group()
    scene.add(ring)

    const count = items.length
    const step = (Math.PI * 2) / count
    const panelGeo = new PlaneGeometry(PANEL_W, PANEL_H, 32, 1)
    const loader = new TextureLoader()
    loader.setCrossOrigin('anonymous')
    const materials = []
    const panels = []
    const textures = []

    items.forEach((item, i) => {
      const uniforms = {
        uMap: { value: null },
        uImgAspect: { value: 1 },
        uPanelAspect: { value: PANEL_W / PANEL_H },
        uDim: { value: i === active ? 0 : 1 },
        uReady: { value: 0 },
        uTime: { value: 0 },
        uReflect: { value: 0 },
        uAccent: { value: accent },
        uBend: { value: BEND },
      }
      const mat = new ShaderMaterial({ uniforms, vertexShader: panelVert, fragmentShader: panelFrag, transparent: true, side: DoubleSide })
      const reflMat = mat.clone()
      reflMat.uniforms.uReflect.value = 1
      reflMat.uniforms.uAccent = uniforms.uAccent
      reflMat.depthWrite = false

      const holder = new Group()
      const angle = i * step
      holder.position.set(Math.sin(angle) * RADIUS, 0, Math.cos(angle) * RADIUS)
      holder.rotation.y = angle
      const mesh = new Mesh(panelGeo, mat)
      mesh.userData.index = i
      const refl = new Mesh(panelGeo, reflMat)
      refl.scale.y = -1
      refl.position.y = -PANEL_H - 0.12
      holder.add(mesh, refl)
      ring.add(holder)
      materials.push(mat, reflMat)
      panels.push(mesh)

      loader.load(
        item.image,
        (tex) => {
          tex.colorSpace = SRGBColorSpace
          tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
          textures.push(tex)
          const img = tex.image
          const aspect = img.width / img.height || 1
          for (const m of [mat, reflMat]) {
            m.uniforms.uMap.value = tex
            m.uniforms.uImgAspect.value = aspect
            m.userData.loaded = true
          }
        },
        undefined,
        () => {},
      )
    })
    ring.position.y = 0.25

    // Floor glow + rings
    const floorMat = new ShaderMaterial({
      uniforms: { uAccent: { value: accent }, uTime: { value: 0 }, uRadius: { value: RADIUS } },
      vertexShader: basicVert,
      fragmentShader: floorFrag,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    })
    const floorGeo = new PlaneGeometry(14, 14)
    const floor = new Mesh(floorGeo, floorMat)
    floor.rotation.x = -Math.PI / 2
    floor.position.y = ring.position.y - PANEL_H / 2 - 0.06
    scene.add(floor)

    // Particles
    const N = window.innerWidth < 768 ? 350 : 800
    const pos = new Float32Array(N * 3)
    const sizes = new Float32Array(N)
    const phases = new Float32Array(N)
    for (let i = 0; i < N; i++) {
      const r = 4.5 + Math.random() * 7
      const a = Math.random() * Math.PI * 2
      pos[i * 3] = Math.cos(a) * r
      pos[i * 3 + 1] = (Math.random() - 0.35) * 8
      pos[i * 3 + 2] = Math.sin(a) * r - 2
      sizes[i] = 0.6 + Math.random() * 2.2
      phases[i] = Math.random() * Math.PI * 2
    }
    const pGeo = new BufferGeometry()
    pGeo.setAttribute('position', new BufferAttribute(pos, 3))
    pGeo.setAttribute('aSize', new BufferAttribute(sizes, 1))
    pGeo.setAttribute('aPhase', new BufferAttribute(phases, 1))
    const pMat = new ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uAccent: { value: accent }, uPixelRatio: { value: dpr } },
      vertexShader: pointsVert,
      fragmentShader: pointsFrag,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    })
    const points = new Points(pGeo, pMat)
    scene.add(points)

    const resize = () => {
      const w = mount.clientWidth
      const h = mount.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      renderer.domElement.style.width = `${w}px`
      renderer.domElement.style.height = `${h}px`
      camera.aspect = w / h
      camBase.z = camera.aspect < 1 ? 12.5 : 10.2
      camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(mount)
    resize()

    // Interaction
    let rotation = -active * step
    let dragging = false
    let travelled = 0
    let lastX = 0
    let velocity = 0
    const pointer = new Vector2(0, 0)
    const smoothPointer = new Vector2(0, 0)
    const raycaster = new Raycaster()
    const ndc = new Vector2()
    const canvas = renderer.domElement

    const setNdc = (e) => {
      const r = canvas.getBoundingClientRect()
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    }
    const pick = (e) => {
      setNdc(e)
      raycaster.setFromCamera(ndc, camera)
      const hit = raycaster.intersectObjects(panels, false)[0]
      return hit ? hit.object.userData.index : null
    }
    const onDown = (e) => {
      dragging = true
      travelled = 0
      lastX = e.clientX
      velocity = 0
      if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId)
    }
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1)
      if (dragging) {
        const dx = e.clientX - lastX
        lastX = e.clientX
        travelled += Math.abs(dx)
        const d = dx * 0.0055
        rotation += d
        velocity = d
      } else if (e.pointerType === 'mouse' && e.target === canvas) {
        canvas.style.cursor = pick(e) !== null ? 'pointer' : 'grab'
      }
    }
    const onUp = (e) => {
      if (!dragging) return
      dragging = false
      if (travelled < 6) {
        const idx = pick(e)
        if (idx !== null) (idx === activeRef.current ? cbRef.current.onOpen : cbRef.current.onSelect)(idx)
        return
      }
      const projected = rotation + velocity * 12
      const idx = ((Math.round(-projected / step) % count) + count) % count
      cbRef.current.onSelect(idx)
    }
    const onEnter = () => cbRef.current.onHoverChange?.(true)
    const onLeave = () => {
      pointer.set(0, 0)
      cbRef.current.onHoverChange?.(false)
    }
    canvas.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointerenter', onEnter)
    canvas.addEventListener('pointerleave', onLeave)

    let visible = true
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0 })
    io.observe(mount)

    const clock = new Clock()
    let raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!visible || document.hidden) {
        clock.getDelta()
        return
      }
      const dt = Math.min(clock.getDelta(), 0.05)
      const t = clock.elapsedTime
      if (!dragging) {
        const target = -activeRef.current * step
        rotation += wrapAngle(target - rotation) * (1 - Math.pow(0.0015, dt))
      }
      ring.rotation.y = rotation
      accentTarget.set(items[activeRef.current]?.accent || '#7557F6')
      accent.lerp(accentTarget, 1 - Math.pow(0.02, dt))

      const front = -rotation / step
      for (let i = 0; i < panels.length; i++) {
        const dist = Math.abs(wrapAngle((i - front) * step)) / step
        const dim = Math.min(1, dist * 1.3)
        const m = materials[i * 2]
        const rm = materials[i * 2 + 1]
        m.uniforms.uDim.value += (dim - m.uniforms.uDim.value) * 0.15
        rm.uniforms.uDim.value = m.uniforms.uDim.value
        for (const mm of [m, rm]) {
          if (mm.userData.loaded && mm.uniforms.uReady.value < 1) mm.uniforms.uReady.value = Math.min(1, mm.uniforms.uReady.value + dt * 1.5)
          mm.uniforms.uTime.value = t
        }
      }

      const rect = mount.getBoundingClientRect()
      const scrolled = Math.min(1, Math.max(0, -rect.top / (rect.height || 1)))
      smoothPointer.lerp(pointer, 1 - Math.pow(0.01, dt))
      const bob = reduced ? 0 : Math.sin(t * 0.6) * 0.04
      ring.rotation.x = smoothPointer.y * 0.08 + scrolled * 0.35 + bob * 0.5
      ring.rotation.z = smoothPointer.x * -0.03
      ring.position.y = 0.25 + (reduced ? 0 : Math.sin(t * 0.8) * 0.06)
      camera.position.x = camBase.x + smoothPointer.x * 0.6
      camera.position.y = camBase.y - smoothPointer.y * 0.3 + scrolled * 1.2
      camera.position.z = camBase.z + scrolled * 3
      camera.lookAt(0, 0, 0)
      points.rotation.y = t * 0.02
      pMat.uniforms.uTime.value = t
      floorMat.uniforms.uTime.value = t
      renderer.render(scene, camera)
    }
    tick()

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointerenter', onEnter)
      canvas.removeEventListener('pointerleave', onLeave)
      panelGeo.dispose()
      floorGeo.dispose()
      pGeo.dispose()
      materials.forEach((m) => m.dispose())
      floorMat.dispose()
      pMat.dispose()
      textures.forEach((t) => t.dispose())
      renderer.dispose()
      if (canvas.parentNode === mount) mount.removeChild(canvas)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items])

  return <div ref={mountRef} className={className} />
}
