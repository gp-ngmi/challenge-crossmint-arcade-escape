import * as THREE from 'three'

export function makeCheckerboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  const tile = 512 / 8
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#050008' : '#140028'
      ctx.fillRect(c * tile, r * tile, tile, tile)
    }
  }
  return new THREE.CanvasTexture(canvas)
}

export function makeMarqueeTexture(digit: string, colorHex: string, label: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#000000'
  ctx.fillRect(0, 0, 256, 128)
  ctx.shadowColor = colorHex
  ctx.shadowBlur = 8
  ctx.strokeStyle = colorHex
  ctx.lineWidth = 4
  ctx.strokeRect(4, 4, 248, 120)
  ctx.shadowBlur = 0
  ctx.fillStyle = colorHex
  ctx.font = 'bold 17px Courier New'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  ctx.fillText(label, 128, 8)
  ctx.shadowColor = colorHex
  ctx.shadowBlur = 12
  ctx.fillStyle = colorHex
  ctx.font = 'bold 82px Courier New'
  ctx.textBaseline = 'middle'
  ctx.fillText(digit, 128, 82)
  ctx.shadowBlur = 0
  return new THREE.CanvasTexture(canvas)
}

export function makeEQPresetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 200
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#05000a'
  ctx.fillRect(0, 0, 256, 200)
  ctx.strokeStyle = '#ff6600'
  ctx.lineWidth = 2
  ctx.strokeRect(4, 4, 248, 192)
  ctx.fillStyle = '#ff6600'
  ctx.font = 'bold 13px Courier New'
  ctx.textAlign = 'center'
  ctx.fillText('EQ PRESET — ARCADE', 128, 24)
  ctx.font = '12px Courier New'
  ctx.fillStyle = '#ffaa44'
  ctx.fillText('1↓  2↑  3↓  4↑  5↓', 128, 50)
  ctx.font = '10px Courier New'
  ctx.fillStyle = '#884400'
  ctx.fillText('UP = BOOST    DOWN = CUT', 128, 70)
  const boosts = [false, true, false, true, false]
  const startX = 30
  const step = 44
  for (let i = 0; i < 5; i++) {
    const x = startX + i * step
    const up = boosts[i]
    ctx.strokeStyle = up ? '#ff8800' : '#4477bb'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x, 110)
    ctx.lineTo(x, 170)
    ctx.stroke()
    ctx.fillStyle = up ? '#ff8800' : '#4477bb'
    ctx.beginPath()
    if (up) {
      ctx.moveTo(x, 110)
      ctx.lineTo(x - 7, 122)
      ctx.lineTo(x + 7, 122)
    } else {
      ctx.moveTo(x, 170)
      ctx.lineTo(x - 7, 158)
      ctx.lineTo(x + 7, 158)
    }
    ctx.fill()
    ctx.fillStyle = up ? '#ff8800' : '#88aadd'
    ctx.font = '10px Courier New'
    ctx.textAlign = 'center'
    ctx.fillText(String(i + 1), x, 190)
  }
  return new THREE.CanvasTexture(canvas)
}

type JukeboxTrack = { id: string; plays: number; featured: boolean }

export function makeJukeboxScreenTexture(tracks: ReadonlyArray<JukeboxTrack>): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 220
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#000a1a'
  ctx.fillRect(0, 0, 256, 220)
  ctx.strokeStyle = '#00ffff'
  ctx.lineWidth = 2
  ctx.strokeRect(4, 4, 248, 212)
  ctx.fillStyle = '#00ffff'
  ctx.font = 'bold 13px Courier New'
  ctx.textAlign = 'center'
  ctx.fillText('PLAY LOG TERMINAL', 128, 22)
  ctx.strokeStyle = '#003333'
  ctx.lineWidth = 1
  ctx.beginPath(); ctx.moveTo(10, 32); ctx.lineTo(246, 32); ctx.stroke()
  ctx.font = '11px Courier New'
  ctx.textAlign = 'left'
  tracks.forEach((t, i) => {
    const y = 48 + i * 22
    ctx.fillStyle = '#005555'
    ctx.fillText(t.id, 14, y)
    ctx.fillStyle = '#00ffff'
    ctx.fillText(String(t.plays).padStart(3), 114, y)
    if (t.featured) {
      ctx.fillStyle = '#ffff00'
      ctx.fillText('★', 146, y)
    }
  })
  ctx.strokeStyle = '#003333'
  ctx.lineWidth = 1
  ctx.beginPath(); ctx.moveTo(10, 190); ctx.lineTo(246, 190); ctx.stroke()
  ctx.fillStyle = '#00aa88'
  ctx.font = 'bold 10px Courier New'
  ctx.textAlign = 'center'
  ctx.fillText('★ = FEATURED  |  PRESS E TO ANALYZE', 128, 206)
  return new THREE.CanvasTexture(canvas)
}

export function makeScreenTexture(accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 192
  canvas.height = 144
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#000008'
  ctx.fillRect(0, 0, 192, 144)
  const pixels = [
    '...X.X...',
    '..XXXXX..',
    '.XXXXXXX.',
    'XX.XXX.XX',
    'XXXXXXXXX',
    '.X.X.X.X.',
    'X.X...X.X',
    '.X.X.X.X.',
  ]
  const ps = 12
  const ox = (192 - 9 * ps) / 2
  const oy = (144 - 8 * ps) / 2
  ctx.shadowColor = accentHex
  ctx.shadowBlur = 6
  ctx.fillStyle = '#ffffff'
  for (let r = 0; r < pixels.length; r++) {
    for (let c = 0; c < pixels[r].length; c++) {
      if (pixels[r][c] === 'X') ctx.fillRect(ox + c * ps, oy + r * ps, ps - 1, ps - 1)
    }
  }
  ctx.shadowBlur = 0
  ctx.fillStyle = 'rgba(0,0,0,0.18)'
  for (let y = 0; y < 144; y += 2) ctx.fillRect(0, y, 192, 1)
  return new THREE.CanvasTexture(canvas)
}

export function makeControlPanelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 96
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#0a0a1e'
  ctx.fillRect(0, 0, 256, 96)
  ctx.fillStyle = '#1a1a3a'
  ctx.beginPath()
  ctx.arc(56, 48, 28, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#666688'
  ctx.beginPath()
  ctx.arc(56, 48, 14, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#999999'
  ctx.beginPath()
  ctx.arc(56, 48, 8, 0, Math.PI * 2)
  ctx.fill()
  const btns: Array<[number, number, string]> = [
    [160, 30, '#ff0044'], [196, 52, '#00dd44'],
    [196, 10, '#ffcc00'], [232, 30, '#0099ff'],
  ]
  for (const [bx, by, color] of btns) {
    ctx.shadowColor = color
    ctx.shadowBlur = 6
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(bx, by, 12, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0
  }
  return new THREE.CanvasTexture(canvas)
}

export function makeKeypadPanelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 340
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#08001a'
  ctx.fillRect(0, 0, 256, 340)
  ctx.strokeStyle = '#ff00ff'
  ctx.lineWidth = 3
  ctx.strokeRect(4, 4, 248, 332)
  ctx.fillStyle = '#ff00ff'
  ctx.font = 'bold 15px Courier New'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  ctx.fillText('ENTER CODE', 128, 14)
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#']
  const kw = 64, kh = 56, gap = 8
  const gridW = 3 * kw + 2 * gap
  const sx = (256 - gridW) / 2
  for (let i = 0; i < 12; i++) {
    const row = Math.floor(i / 3)
    const col = i % 3
    const kx = sx + col * (kw + gap)
    const ky = 44 + row * (kh + gap)
    ctx.strokeStyle = '#ff00ff'
    ctx.lineWidth = 1.5
    ctx.strokeRect(kx, ky, kw, kh)
    ctx.fillStyle = '#cc44ff'
    ctx.font = 'bold 26px Courier New'
    ctx.textBaseline = 'middle'
    ctx.fillText(keys[i], kx + kw / 2, ky + kh / 2)
  }
  return new THREE.CanvasTexture(canvas)
}

export function makeAlienDoorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 768
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#080000'
  ctx.fillRect(0, 0, 512, 768)
  ctx.fillStyle = '#330000'
  for (let i = 0; i < 80; i++) {
    ctx.fillRect((i * 127 + 43) % 508, (i * 233 + 17) % 764, 2, 2)
  }
  ctx.fillStyle = '#660000'
  for (let i = 0; i < 30; i++) {
    ctx.fillRect((i * 317 + 89) % 508, (i * 419 + 53) % 764, 3, 3)
  }
  ctx.strokeStyle = '#ff0000'
  ctx.lineWidth = 5
  ctx.strokeRect(5, 5, 502, 758)
  ctx.strokeStyle = '#660000'
  ctx.lineWidth = 2
  ctx.strokeRect(12, 12, 488, 744)
  ctx.fillStyle = '#ff4444'
  for (const [cx, cy] of [[5, 5], [497, 5], [5, 757], [497, 757]]) {
    ctx.fillRect(cx, cy, 10, 10)
  }
  ctx.shadowColor = '#ff0000'
  ctx.shadowBlur = 16
  ctx.fillStyle = '#ff0000'
  ctx.font = 'bold 30px Courier New'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  ctx.fillText('◄ SERVICE EXIT ►', 256, 22)
  ctx.shadowBlur = 0
  ctx.fillStyle = '#660000'
  ctx.font = '13px Courier New'
  ctx.fillText('STAGE 04     HI-SCORE 99999', 256, 60)
  const alien = [
    '..X.....X..',
    '...X...X...',
    '..XXXXXXXXX',
    '.XX.X.X.XX.',
    'XXXXXXXXXXX',
    '.X.XXXXX.X.',
    'X..X...X..X',
    '...XX.XX...',
  ]
  const ps = 36
  const aox = (512 - 11 * ps) / 2
  const aoy = 86
  ctx.shadowColor = '#ff3333'
  ctx.shadowBlur = 12
  ctx.fillStyle = '#ff2222'
  for (let r = 0; r < alien.length; r++) {
    for (let c = 0; c < alien[r].length; c++) {
      if (alien[r][c] === 'X') ctx.fillRect(aox + c * ps, aoy + r * ps, ps - 3, ps - 3)
    }
  }
  ctx.shadowBlur = 0
  ctx.strokeStyle = '#440000'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(20, 402)
  ctx.lineTo(492, 402)
  ctx.stroke()
  ctx.shadowColor = '#ff0000'
  ctx.shadowBlur = 8
  ctx.fillStyle = '#cc0000'
  ctx.font = 'bold 19px Courier New'
  ctx.textBaseline = 'top'
  ctx.fillText('▼  ENTER MASTER CODE  ▼', 256, 412)
  ctx.shadowBlur = 0
  const kkeys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#']
  const kw = 68, kh = 52, kgap = 8
  const ksx = (512 - (3 * kw + 2 * kgap)) / 2
  for (let i = 0; i < 12; i++) {
    const row = Math.floor(i / 3)
    const col = i % 3
    const kx = ksx + col * (kw + kgap)
    const ky = 444 + row * (kh + kgap)
    ctx.strokeStyle = '#ff0000'
    ctx.lineWidth = 1.5
    ctx.strokeRect(kx, ky, kw, kh)
    ctx.fillStyle = '#cc0000'
    ctx.font = 'bold 22px Courier New'
    ctx.textBaseline = 'middle'
    ctx.fillText(kkeys[i], kx + kw / 2, ky + kh / 2)
  }
  ctx.fillStyle = '#440000'
  ctx.font = '12px Courier New'
  ctx.textBaseline = 'bottom'
  ctx.fillText('COLLECT ALL 4 CODES TO ESCAPE', 256, 756)
  return new THREE.CanvasTexture(canvas)
}
