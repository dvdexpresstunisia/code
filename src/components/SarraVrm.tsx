// ─────────────────────────────────────────────────────────────
// Sarra — avatar VRM 3D (sarra7.vrm, format VRM 0.x / Avaturn)
// Rendu three.js + @pixiv/three-vrm. Fonctionne sans clé API.
// ⚠️ Le modèle sarra7.vrm n'est PAS dans git (licence
// « Redistribution_Prohibited ») — voir public/models/.gitignore
// ─────────────────────────────────────────────────────────────
import { useEffect, useRef } from 'react'
import type { CoachMood } from '../lib/coach'
import { buildVisemeTimeline, sampleMouth, EMPTY_MOUTH, type MouthWeights } from '../lib/visemes'

interface Props {
  utterance: string | null
  speaking: boolean
  mood: CoachMood
  size?: number
  zoom?: number
  onError?: (message: string) => void
}

const CONTROLLED = [
  'aa', 'E', 'ih', 'oh', 'ou', 'PP', 'FF', 'jawOpen',
  'mouthSmileLeft', 'mouthSmileRight', 'cheekSquintLeft', 'cheekSquintRight',
  'browInnerUp', 'eyeSquintLeft', 'eyeSquintRight',
  'eyeBlinkLeft', 'eyeBlinkRight',
] as const
type MorphName = typeof CONTROLLED[number]

const DEG2RAD = Math.PI / 180

export default function SarraVrm({ utterance, speaking, mood, size = 220, zoom = 1, onError }: Props) {
  const mountRef = useRef<HTMLDivElement>(null)
  const stateRef = useRef({
    utteranceRef: utterance,
    timeline: utterance ? buildVisemeTimeline(utterance) : null,
    utteranceStart: 0,
    mood,
    speaking,
    zoom,
    clockElapsed: 0,
  })
  // Repères dynamiques pour la boucle de rendu
  stateRef.current.mood = mood
  stateRef.current.speaking = speaking
  stateRef.current.zoom = zoom
  if (stateRef.current.utteranceRef !== utterance) {
    stateRef.current.utteranceRef = utterance
    stateRef.current.timeline = utterance ? buildVisemeTimeline(utterance) : null
    stateRef.current.utteranceStart = stateRef.current.clockElapsed
  }

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    let cancelled = false
    let dispose: (() => void) | null = null

    const fail = (msg: string) => {
      if (!cancelled) onError?.(msg)
    }

    ;(async () => {
      try {
        const THREE = await import('three')
        const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
        const { VRMLoaderPlugin, VRMUtils, VRMHumanBoneName } = await import('@pixiv/three-vrm')

        if (cancelled) return

        // ─── Renderer / scène ─────────────────────────────
        const canvas = document.createElement('canvas')
        canvas.style.width = '100%'
        canvas.style.height = '100%'
        canvas.style.display = 'block'
        canvas.setAttribute('role', 'img')
        canvas.setAttribute('aria-label', 'Sarra — avatar 3D')
        mount.appendChild(canvas)

        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
        renderer.setSize(size, size, false)
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.toneMapping = THREE.AgXToneMapping
        renderer.toneMappingExposure = 1.0

        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 100)

        // Éclairage studio (hémisphère + key/fill/rim)
        scene.add(new THREE.HemisphereLight(0xf0f3ff, 0x4a4238, 0.85))
        const key = new THREE.DirectionalLight(0xfff5ed, 2.1); key.position.set(2.6, 3.0, 2.8); scene.add(key)
        const fill = new THREE.DirectionalLight(0xd7e3ff, 0.6); fill.position.set(-3, 1.0, 2.5); scene.add(fill)
        const rim = new THREE.DirectionalLight(0xffd9c2, 0.75); rim.position.set(-1, 3.0, -2); scene.add(rim)

        // ─── Chargement du VRM ────────────────────────────
        const loader = new GLTFLoader()
        loader.register((parser: any) => new VRMLoaderPlugin(parser))

        const gltf = await new Promise<any>((resolve, reject) => {
          loader.load('/models/sarra7.vrm', resolve, undefined, () => reject(new Error('Modèle sarra7.vrm introuvable — déposez-le dans public/models/ (licence Redistribution_Prohibited).')))
        })
        if (cancelled) { renderer.dispose(); return }

        const vrm = gltf.userData.vrm
        // Restaure les morphTargetDictionary depuis les primitives (exporters VRM0)
        vrm.scene.traverse((obj: any) => {
          if (!obj.isMesh || !obj.morphTargetInfluences?.length) return
          const ref = gltf.parser?.associations?.get(obj)
          const def = ref ? gltf.parser?.json?.meshes?.[ref.meshes] : undefined
          const prim = def?.primitives?.[ref?.primitives ?? 0]
          for (const names of [prim?.extras?.targetNames, def?.extras?.targetNames]) {
            if (Array.isArray(names) && names.length === obj.morphTargetInfluences.length &&
                names.every((n: unknown) => typeof n === 'string' && n) && new Set(names).size === names.length) {
              // ⚠️ NE PAS appeler mesh.updateMorphTargets() ici : three.js
              // reconstruit morphTargetDictionary à partir des noms des
              // attributs de morph (souvent vides sur cet export Avaturn)
              // et écrase les clés « aa / PP / jawOpen… » → lipsync mort.
              obj.morphTargetDictionary = Object.fromEntries(names.map((n: string, i: number) => [n, i]))
              break
            }
          }
        })
        VRMUtils.rotateVRM0(vrm)
        scene.add(vrm.scene)

        // Index morph → meshes
        const morphIndex = new Map<string, Array<{ obj: any; index: number }>>()
        vrm.scene.traverse((obj: any) => {
          if (!obj.isMesh || !obj.morphTargetDictionary || !obj.morphTargetInfluences?.length) return
          for (const [name, index] of Object.entries(obj.morphTargetDictionary)) {
            const list = morphIndex.get(name) ?? []
            list.push({ obj, index: index as number })
            morphIndex.set(name, list)
          }
        })

        // ─── Sonde de diagnostic (visible dans la console) ──
        const miss = CONTROLLED.filter(m => !morphIndex.has(m))
        console.info('[Sarra] morphs liés :', [...morphIndex.keys()].sort().join(' '))
        if (miss.length) console.warn('[Sarra] morphs manquants sur ce rig :', miss.join(' '))

        // ─── Cadrage caméra (portrait → tête seule) ───────
        vrm.scene.updateMatrixWorld(true)
        const box = new THREE.Box3().setFromObject(vrm.scene)
        const sizeV = box.getSize(new THREE.Vector3())
        const bone = (name: string) => vrm.humanoid?.getNormalizedBoneNode(name as never) ?? null
        const head = bone(VRMHumanBoneName.Head)
        const neck = bone(VRMHumanBoneName.Neck)
        const eyeL = bone(VRMHumanBoneName.LeftEye)
        const eyeR = bone(VRMHumanBoneName.RightEye)
        const headY = head ? head.getWorldPosition(new THREE.Vector3()).y : box.max.y - sizeV.y * 0.14
        const neckY = neck ? neck.getWorldPosition(new THREE.Vector3()).y : headY - sizeV.y * 0.11
        const eyeY = (eyeL && eyeR)
          ? (eyeL.getWorldPosition(new THREE.Vector3()).y + eyeR.getWorldPosition(new THREE.Vector3()).y) / 2
          : headY + sizeV.y * 0.03
        const frameTop = box.max.y + sizeV.y * 0.035           // léger margin au-dessus des cheveux
        const frameBottom = neckY + (eyeY - neckY) * 0.22      // coupe nette sous le menton / base du cou
        const centerY = (frameTop + frameBottom) / 2
        const visibleH = (frameTop - frameBottom) * 1.22
        const dist = (visibleH / 2) / Math.tan(16 * DEG2RAD)
        camera.position.set(0, centerY, box.max.z + dist * 0.96 * (stateRef.current.zoom || 1))
        camera.lookAt(0, centerY, 0)

        // ─── Boucle de rendu ──────────────────────────────
        const clock = new THREE.Clock()
        const current: Record<MorphName, number> = Object.fromEntries(CONTROLLED.map(m => [m, 0])) as any
        let lastZoom = stateRef.current.zoom || 1
        let raf = 0
        let nextBlinkAt = 1.4
        let blinkStart = -1

        const setMorphs = (targets: Record<MorphName, number>) => {
          for (const name of CONTROLLED) {
            const list = morphIndex.get(name)
            if (!list) continue
            const v = targets[name]
            for (const { obj, index } of list) obj.morphTargetInfluences[index] = v
          }
        }

        const tick = () => {
          raf = requestAnimationFrame(tick)
          const delta = Math.min(clock.getDelta(), 0.05)
          const t = clock.elapsedTime
          const st = stateRef.current
          st.clockElapsed = t

          // Recadrage caméra en direct (slider « Recul »)
          const zoom = st.zoom || 1
          if (zoom !== lastZoom) {
            camera.position.set(0, centerY, box.max.z + dist * 0.96 * zoom)
            camera.lookAt(0, centerY, 0)
            lastZoom = zoom
          }

          // Clignements
          if (blinkStart < 0 && t >= nextBlinkAt) { blinkStart = t; nextBlinkAt = t + 2.4 + Math.random() * 2.6 }
          let blink = 0
          if (blinkStart >= 0) {
            const p = (t - blinkStart) / 0.19
            if (p >= 1) blinkStart = -1
            else blink = Math.sin(Math.PI * p)
          }

          // Expression selon l'humeur
          const smile = st.mood === 'happy' ? 0.78 : 0.18
          const cheek = st.mood === 'happy' ? 0.34 : 0
          const brow = st.mood === 'thinking' ? 0.55 : 0
          const squint = st.mood === 'thinking' ? 0.22 : 0

          // Morphs de bouche depuis la timeline de parole
          let mouth: MouthWeights = { ...EMPTY_MOUTH }
          if (st.timeline && st.utteranceRef) {
            const local = t - st.utteranceStart
            if (local > st.timeline.total + 0.25) { st.timeline = null }
            else mouth = sampleMouth(st.timeline, local)
          }

          // Lerp doux vers les cibles
          const targets = {
            aa: mouth.aa, E: mouth.E, ih: mouth.ih, oh: mouth.oh, ou: mouth.ou, PP: mouth.PP, FF: mouth.FF,
            jawOpen: mouth.jawOpen,
            mouthSmileLeft: smile, mouthSmileRight: smile,
            cheekSquintLeft: cheek, cheekSquintRight: cheek,
            browInnerUp: brow,
            eyeSquintLeft: squint, eyeSquintRight: squint,
            eyeBlinkLeft: blink, eyeBlinkRight: blink,
          } as Record<MorphName, number>
          const k = 1 - Math.exp(-delta * 15)
          for (const name of CONTROLLED) current[name] += (targets[name] - current[name]) * k
          setMorphs(current)

          // Balance d'attente (tête + buste)
          const headBone = vrm.humanoid?.getNormalizedBoneNode(VRMHumanBoneName.Head)
          const chestBone = vrm.humanoid?.getNormalizedBoneNode(VRMHumanBoneName.Chest)
          const talk = st.speaking ? 1 : 0
          if (headBone) {
            headBone.rotation.y = Math.sin(t * 0.45) * 0.075
            headBone.rotation.x = Math.sin(t * 0.62 + 1.1) * 0.032 + talk * Math.sin(t * 6.4) * 0.011
            headBone.rotation.z = Math.sin(t * 0.3 + 0.6) * 0.02
          }
          if (chestBone) {
            chestBone.rotation.z = Math.sin(t * 0.9) * 0.012
            chestBone.rotation.x = Math.sin(t * 1.25) * 0.008 + talk * 0.012
          }

          vrm.update(delta)
          renderer.render(scene, camera)
        }
        tick()

        dispose = () => {
          cancelAnimationFrame(raf)
          vrm.scene.traverse((obj: any) => {
            if (obj.isMesh) {
              obj.geometry?.dispose?.()
              const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
              for (const m of mats) {
                if (!m) continue
                for (const keyName of Object.keys(m)) {
                  const val = (m as any)[keyName]
                  if (val?.isTexture) val.dispose()
                }
                m.dispose?.()
              }
            }
          })
          renderer.dispose()
          renderer.forceContextLoss()
          if (canvas.parentNode === mount) mount.removeChild(canvas)
        }
      } catch (err) {
        fail(err instanceof Error ? err.message : String(err))
      }
    })()

    return () => { cancelled = true; dispose?.() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size])

  return <div ref={mountRef} style={{ width: size, height: size }} aria-label="Sarra" />
}
