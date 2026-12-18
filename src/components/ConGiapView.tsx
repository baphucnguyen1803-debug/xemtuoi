import { useEffect, useRef, useState } from 'react'
import type { RigId } from '../lib/rig'
import { CON_GIAP_TEN, modelUrl } from '../lib/rig'
import { urlConGiapAnh } from '../lib/con-giap-anh'

type Props = {
  id: RigId
  size?: number
  className?: string
}

/**
 * Hiển thị mô hình con giáp (GLB đã nén meshopt).
 * Đèn theo Tuoi12Kit.Lights (remotion-econ): Ambient 0.95,
 * Hemisphere (#FFF,#8FD0F2,0.6), Directional 1.35@(5,12,8) + 0.35@(-6,5,6);
 * ACESFilmicToneMapping + SRGBColorSpace.
 */
export function ConGiapView({ id, size = 160, className }: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [loi, setLoi] = useState('')
  const [loading, setLoading] = useState(true)
  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let disposed = false
    let renderer: import('three').WebGLRenderer | null = null
    let frame = 0

    ;(async () => {
      try {
        const THREE = await import('three')
        const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js')
        const { MeshoptDecoder } = await import(
          'three/examples/jsm/libs/meshopt_decoder.module.js'
        )
        const { makeInstFrom, RIGS } = await import('../../vendor/remotion-econ/src/rigCore')

        if (disposed) return

        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 100)

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        renderer.setPixelRatio(dpr)
        renderer.setSize(size, size)
        renderer.setClearColor(0x000000, 0)
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.outputColorSpace = THREE.SRGBColorSpace
        host.replaceChildren(renderer.domElement)

        // Tuoi12Kit.Lights
        scene.add(new THREE.AmbientLight(0xffffff, 0.95))
        scene.add(new THREE.HemisphereLight(0xffffff, 0x8fd0f2, 0.6))
        const key = new THREE.DirectionalLight(0xffffff, 1.35)
        key.position.set(5, 12, 8)
        scene.add(key)
        const fill = new THREE.DirectionalLight(0xffffff, 0.35)
        fill.position.set(-6, 5, 6)
        scene.add(fill)

        const loader = new GLTFLoader()
        loader.setMeshoptDecoder(MeshoptDecoder)
        const gltf = await loader.loadAsync(modelUrl(id))
        if (disposed) return

        const def = RIGS[id]
        const inst = makeInstFrom(gltf, def)
        const root = inst.root

        root.position.set(inst.off[0], inst.off[1], inst.off[2])
        root.rotation.y = -inst.yaw0
        root.updateMatrixWorld(true)

        const box = new THREE.Box3().setFromObject(root)
        const center = box.getCenter(new THREE.Vector3())
        root.position.x -= center.x
        root.position.y -= center.y
        root.position.z -= center.z
        root.updateMatrixWorld(true)

        const box2 = new THREE.Box3().setFromObject(root)
        const extent = box2.getSize(new THREE.Vector3())
        const fitHeight = extent.y || 1
        const MARGIN = 0.08
        const targetFrac = 1 - MARGIN * 2
        const fovRad = (camera.fov * Math.PI) / 180
        const dist = 4
        camera.position.set(0, 0, dist)
        camera.lookAt(0, 0, 0)
        const visibleH = 2 * dist * Math.tan(fovRad / 2)
        root.scale.setScalar((targetFrac * visibleH) / fitHeight)

        root.updateMatrixWorld(true)
        const box3 = new THREE.Box3().setFromObject(root)
        const c3 = box3.getCenter(new THREE.Vector3())
        root.position.x -= c3.x
        root.position.y -= c3.y
        root.position.z -= c3.z

        scene.add(root)
        setLoading(false)

        const baseYaw = -inst.yaw0
        const tick = (t: number) => {
          if (disposed || !renderer) return
          if (!reduceMotion) {
            root.rotation.y = baseYaw + Math.sin(t / 1000) * 0.12
          } else {
            root.rotation.y = baseYaw
          }
          renderer.render(scene, camera)
          frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
      } catch (e) {
        if (!disposed) {
          setLoi(e instanceof Error ? e.message : 'Không tải được mô hình')
          setLoading(false)
        }
      }
    })()

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      renderer?.dispose()
      host.replaceChildren()
    }
  }, [id, size, reduceMotion])

  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        margin: '0 auto',
        position: 'relative',
        borderRadius: 16,
        background: 'var(--cream)',
        border: '2px solid var(--teal)',
        overflow: 'hidden',
      }}
      aria-label={`Con giáp ${CON_GIAP_TEN[id]}`}
    >
      <div ref={hostRef} style={{ width: '100%', height: '100%' }} />
      {loading || loi ? (
        <img
          src={urlConGiapAnh(id, 'nhun_mung')}
          alt=""
          width={size}
          height={size}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none',
          }}
          aria-hidden={loading && !loi ? true : undefined}
        />
      ) : null}
      {loi ? (
        <span
          role="alert"
          className="visually-hidden"
        >
          Không tải được mô hình {CON_GIAP_TEN[id]}
        </span>
      ) : null}
    </div>
  )
}
