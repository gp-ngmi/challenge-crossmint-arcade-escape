import * as THREE from 'three'

export function setupLighting(scene: THREE.Scene): void {
  const ambient = new THREE.AmbientLight(0x221040, 8)
  scene.add(ambient)

  const central = new THREE.PointLight(0xff00cc, 10, 18)
  central.position.set(0, 1.8, 0)
  central.castShadow = true
  central.shadow.mapSize.width = 1024
  central.shadow.mapSize.height = 1024
  scene.add(central)

  // Accent lights coloured to match each wall's cabinet / puzzle
  const north = new THREE.PointLight(0xff00ff, 8, 10)
  north.position.set(0, 0.5, -5)
  scene.add(north)

  const east = new THREE.PointLight(0x00ffff, 8, 10)
  east.position.set(5, 0.5, -1)
  scene.add(east)

  const west = new THREE.PointLight(0xff6600, 8, 10)
  west.position.set(-5, 0.5, 0)
  scene.add(west)

}
