import * as THREE from 'three'

export function stdMat(color: number, metalness = 0, roughness = 0.8): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness })
}

export function neonMat(color: number, intensity = 0.8): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: new THREE.Color(color),
    emissiveIntensity: intensity,
  })
}

export function wallMountedMat(
  color: number,
  emissive: number,
  emissiveIntensity: number,
  metalness = 0,
  roughness = 0.8,
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: new THREE.Color(emissive),
    emissiveIntensity,
    metalness,
    roughness,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  })
}

// Per-pixel emissive: bright canvas pixels glow, black pixels stay dark.
// Use polyOffset = -4 when layering over another face plane; -2 for planes on box surfaces.
export function facePlaneMat(
  texture: THREE.CanvasTexture,
  emissiveIntensity: number,
  polyOffset = -2,
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    map: texture,
    emissiveMap: texture,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity,
    polygonOffset: true,
    polygonOffsetFactor: polyOffset,
    polygonOffsetUnits: polyOffset,
  })
}
