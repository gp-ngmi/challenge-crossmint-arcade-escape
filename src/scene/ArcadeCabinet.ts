import * as THREE from 'three'
import { stdMat, neonMat, facePlaneMat } from './materials'
import { makeScreenTexture, makeMarqueeTexture, makeControlPanelTexture } from './textures'

export interface CabinetConfig {
  pos: readonly [number, number]
  rotY: number
  color: number
  digit: string
  label: string
}

// Cabinet front face points in the local +z direction.
// Rotate the returned group to orient each cabinet toward the room centre.
export function buildArcadeCabinet(accentColor: number, digit: string, label: string): THREE.Group {
  const g = new THREE.Group()
  const accent = new THREE.Color(accentColor)
  const accentHex = '#' + accent.getHexString()

  // Body
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.7, 0.5), stdMat(0x111125, 0.4, 0.7)))

  // Accent side stripes
  for (const sx of [-0.43, 0.43]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.2, 0.52), neonMat(accentColor, 0.9))
    stripe.position.set(sx, 0.1, 0)
    g.add(stripe)
  }

  // Screen bezel — sits proud of body front to avoid z-fighting
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.48, 0.07), stdMat(0x080815, 0.5, 0.4))
  bezel.position.set(0, 0.05, 0.285)
  g.add(bezel)

  // Screen with pixel-art game texture — emissiveMap modulates per-pixel so dark areas stay dark
  const screenTex = makeScreenTexture(accentHex)
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.38, 0.04),
    new THREE.MeshStandardMaterial({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.9,
    }),
  )
  screen.position.set(0, 0.05, 0.325)
  g.add(screen)

  // Marquee box (top of cabinet)
  const marquee = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.3, 0.38),
    new THREE.MeshStandardMaterial({ color: accentColor, emissive: accent, emissiveIntensity: 1.0 }),
  )
  marquee.position.set(0, 1.0, -0.06)
  g.add(marquee)

  // Digit plane on marquee front face — polyOffset -4 to sit in front of the marquee box
  const digitPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.26),
    facePlaneMat(makeMarqueeTexture(digit, accentHex, label), 0.8, -4),
  )
  digitPlane.position.set(0, 1.0, 0.22)
  g.add(digitPlane)

  // Control panel surface
  const ctrl = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.07, 0.28), stdMat(0x1a1a2e, 0.6, 0.4))
  ctrl.position.set(0, -0.55, 0.18)
  g.add(ctrl)

  // Control panel overlay — joystick + buttons visible from above
  const cpOverlay = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.26), facePlaneMat(makeControlPanelTexture(), 1.2))
  cpOverlay.rotation.x = -Math.PI / 2
  cpOverlay.position.set(0, -0.513, 0.18)
  g.add(cpOverlay)

  // Coin slot accent
  const coin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.04), neonMat(accentColor, 1.0))
  coin.position.set(0, -0.32, 0.268)
  g.add(coin)

  return g
}
