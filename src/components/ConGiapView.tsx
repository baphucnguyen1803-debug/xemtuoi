import { useEffect, useRef, useState } from 'react'
import type { RigId } from '../lib/rig'
import { CON_GIAP_TEN, modelUrl } from '../lib/rig'

type Props = {
  id: RigId
  size?: number
  /** V1: tư thế tĩnh; V1.1 sẽ thêm động tác */
  className?: string
}

/**
 * Hiển thị mô hình con giáp (GLB đã nén meshopt).
 * Chuẩn hoá hướng mặt + vật liệu qua makeInstFrom của rigCore
 * (bỏ normal map, metallic = 0, xoay theo faceAng/bodyAng).
 * Fit theo bounding box cả con (chiều cao), căn giữa, lề 8%.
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
        // FOV hẹp + camera xa hơn để dễ fit chiều cao đồng đều
        const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 100)

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        renderer.setPixelRatio(dpr)
        renderer.setSize(size, size)
        renderer.setClearColor(0x000000, 0)
        host.replaceChildren(renderer.domElement)

        const hemi = new THREE.HemisphereLight(0xffffff, 0x8fd0f2, 1.15)
        scene.add(hemi)
        const dir = new THREE.DirectionalLight(0xffffff, 0.95)
        dir.position.set(2, 4, 3)
        scene.add(dir)

        const loader = new GLTFLoader()
        loader.setMeshoptDecoder(MeshoptDecoder)
        const gltf = await loader.loadAsync(modelUrl(id))
        if (disposed) return

        const def = RIGS[id]
        const inst = makeInstFrom(gltf, def)
        const root = inst.root

        // Đặt chân xuống sàn, tâm ngang; xoay để mặt nhìn thẳng ra camera (+Z)
        root.position.set(inst.off[0], inst.off[1], inst.off[2])
        root.rotation.y = -inst.yaw0
        root.updateMatrixWorld(true)

        // Fit theo bbox CẢ con (ưu tiên chiều cao), lề 8%, căn giữa dọc
        const box = new THREE.Box3().setFromObject(root)
        const center = box.getCenter(new THREE.Vector3())
        root.position.x -= center.x
        root.position.y -= center.y
        root.position.z -= center.z
        root.updateMatrixWorld(true)

        const box2 = new THREE.Box3().setFromObject(root)
        const extent = box2.getSize(new THREE.Vector3())
        const fitHeight = extent.y || 1
        const fitWidth = Math.max(extent.x, extent.z) || 1

        // Mục tiêu: chiều cao chiếm 84% khung nhìn (lề 8% mỗi phía)
        const MARGIN = 0.08
        const targetFrac = 1 - MARGIN * 2
        const fovRad = (camera.fov * Math.PI) / 180
        const dist = 4
        camera.position.set(0, 0, dist)
        camera.lookAt(0, 0, 0)
        const visibleH = 2 * dist * Math.tan(fovRad / 2)
        const scaleH = (targetFrac * visibleH) / fitHeight
        const scaleW = (targetFrac * visibleH) / fitWidth
        const scale = Math.min(scaleH, scaleW)
        root.scale.setScalar(scale)

        // Căn giữa lại sau scale (bbox quanh origin)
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
      {loading ? (
        <span
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            color: 'var(--navy)',
            fontSize: 16,
          }}
        >
          {CON_GIAP_TEN[id]}…
        </span>
      ) : null}
      {loi ? (
        <span
          role="alert"
          style={{
            position: 'absolute',
            inset: 8,
            display: 'grid',
            placeItems: 'center',
            textAlign: 'center',
            fontSize: 14,
            color: 'var(--navy)',
          }}
        >
          {CON_GIAP_TEN[id]}
        </span>
      ) : null}
    </div>
  )
}
