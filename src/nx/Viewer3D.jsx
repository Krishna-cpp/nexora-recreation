// Stand-in for the reference's lazy `Viewer3D` chunk, which was NOT included in texts/ (only its
// call sites are: <Viewer3D category color className/> on the product page and <Viewer3D build className/>
// in the PC builder). Neutral placeholder: a drag-to-rotate rounded slab (device) or tower (PC),
// tinted with the selected colour. Replace with the real chunk if it is recovered.
import { useEffect, useRef } from 'react'
import { AmbientLight, BoxGeometry, DirectionalLight, Group, Mesh, MeshStandardMaterial, PerspectiveCamera, Scene, WebGLRenderer, Color } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { tintFor } from './pages/Product'

const SHAPES = {
  smartphones: [0.78, 1.6, 0.09, 0.09],
  tablets: [1.3, 1.75, 0.07, 0.07],
  laptops: [1.9, 0.08, 1.3, 0.04],
  smartwatches: [0.8, 0.95, 0.25, 0.18],
  headphones: [1.3, 1.3, 0.4, 0.3],
  accessories: [0.9, 0.9, 0.12, 0.12],
}

export default function Viewer3D({ category, color, build, className = '' }) {
  const host = useRef(null)
  useEffect(() => {
    const el = host.current
    if (!el) return
    const renderer = new WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    el.appendChild(renderer.domElement)
    const scene = new Scene()
    const camera = new PerspectiveCamera(35, 1, 0.1, 50)
    camera.position.set(0, 0.6, build ? 7.5 : 5)
    camera.lookAt(0, 0, 0)
    scene.add(new AmbientLight(0xffffff, 0.7))
    const key = new DirectionalLight(0xffffff, 1.4)
    key.position.set(3, 4, 5)
    scene.add(key)
    const group = new Group()
    scene.add(group)

    if (build) {
      const body = new Mesh(new RoundedBoxGeometry(1.1, 2, 2, 4, 0.06), new MeshStandardMaterial({ color: '#1b1c21', metalness: 0.4, roughness: 0.45 }))
      group.add(body)
      const glass = new Mesh(new BoxGeometry(0.02, 1.7, 1.7), new MeshStandardMaterial({ color: '#7557F6', emissive: new Color('#7557F6'), emissiveIntensity: Object.values(build).filter(Boolean).length / 8, transparent: true, opacity: 0.6 }))
      glass.position.x = 0.56
      group.add(glass)
    } else {
      const [w, h, d, r] = SHAPES[category] || SHAPES.smartphones
      const mesh = new Mesh(new RoundedBoxGeometry(w, h, d, 6, r), new MeshStandardMaterial({ color: tintFor(color), metalness: 0.55, roughness: 0.3 }))
      group.add(mesh)
    }

    let rotY = 0.6
    let rotX = 0.15
    let dragging = false
    let lx = 0
    let ly = 0
    const down = (e) => {
      dragging = true
      lx = e.clientX
      ly = e.clientY
    }
    const move = (e) => {
      if (!dragging) return
      rotY += (e.clientX - lx) * 0.01
      rotX = Math.max(-0.8, Math.min(0.8, rotX + (e.clientY - ly) * 0.01))
      lx = e.clientX
      ly = e.clientY
    }
    const up = () => (dragging = false)
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)

    const resize = () => {
      const { width, height } = el.getBoundingClientRect()
      renderer.setSize(width, height, false)
      renderer.domElement.style.width = '100%'
      renderer.domElement.style.height = '100%'
      camera.aspect = width / Math.max(1, height)
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    let raf = 0
    const loop = () => {
      if (!dragging) rotY += 0.004
      group.rotation.set(rotX, rotY, 0)
      renderer.render(scene, camera)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      renderer.dispose()
      el.removeChild(renderer.domElement)
    }
  }, [category, color, build])
  return <div ref={host} className={`relative w-full cursor-grab active:cursor-grabbing ${className}`} data-cursor="Drag" />
}
