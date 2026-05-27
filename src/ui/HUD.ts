import type { EventBus } from '../core/EventBus'
import type { Modal } from './Modal'

const CSS = `
#hud-root {
  position: fixed;
  top: 0; left: 0;
  width: 100%; height: 100%;
  pointer-events: none;
  font-family: 'Courier New', Courier, monospace;
  color: #ff00ff;
  z-index: 10;
}
#start-screen {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(5,0,10,0.88);
  pointer-events: auto;
  cursor: pointer;
}
#start-screen h1 {
  font-size: 2.6rem;
  color: #ff00ff;
  text-shadow: 0 0 24px #ff00ff, 0 0 48px #ff00ff;
  margin-bottom: 0.6rem;
  letter-spacing: 0.15em;
}
#start-screen .tagline {
  font-size: 1rem;
  color: #00ffff;
  margin-bottom: 1.2rem;
  letter-spacing: 0.12em;
}
#start-screen p {
  font-size: 0.85rem;
  color: #aaa;
  margin: 0.2rem 0;
  letter-spacing: 0.08em;
}
#start-screen .cta {
  font-size: 1rem;
  color: #ffff00;
  margin-top: 1.8rem;
  animation: blink 1.2s step-end infinite;
  letter-spacing: 0.2em;
}
@keyframes blink { 50% { opacity: 0; } }
#progress {
  position: absolute;
  top: 16px; left: 50%;
  transform: translateX(-50%);
  background: rgba(5,0,10,0.88);
  border: 1px solid #00ffff;
  padding: 6px 18px;
  font-size: 0.78rem;
  letter-spacing: 0.15em;
  color: #ff00ff;
}
#crosshair {
  position: absolute;
  top: 50%; left: 50%;
  transform: translate(-50%, -50%);
  font-size: 1.2rem;
  color: rgba(255,0,255,0.65);
  line-height: 1;
  user-select: none;
}
#interaction-prompt {
  position: absolute;
  bottom: 80px; left: 50%;
  transform: translateX(-50%);
  background: rgba(5,0,10,0.88);
  border: 1px solid #ff00ff;
  padding: 8px 20px;
  font-size: 0.85rem;
  letter-spacing: 0.1em;
  white-space: nowrap;
  color: #ffff00;
}
#interaction-prompt[hidden] { display: none; }
#hint-overlay {
  position: absolute;
  top: 70px; left: 50%;
  transform: translateX(-50%);
  max-width: 500px;
  background: rgba(5,0,10,0.92);
  border: 1px solid #ff00ff;
  padding: 12px 20px;
  font-size: 0.8rem;
  line-height: 1.55;
  text-align: center;
  color: #00ffff;
}
#hint-overlay[hidden] { display: none; }
#win-screen {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(5,0,10,0.9);
  pointer-events: auto;
}
#win-screen[hidden] { display: none; }
#win-screen h1 {
  font-size: 3rem;
  color: #ff00ff;
  text-shadow: 0 0 32px #ff00ff;
  margin-bottom: 0.8rem;
  letter-spacing: 0.1em;
}
#win-screen p {
  color: #00ffff;
  font-size: 1rem;
  margin: 0.35rem 0;
}
#win-screen button {
  margin-top: 2rem;
  padding: 10px 30px;
  background: transparent;
  border: 1px solid #ff00ff;
  color: #ff00ff;
  font-family: 'Courier New', monospace;
  font-size: 0.9rem;
  cursor: pointer;
  letter-spacing: 0.15em;
}
#win-screen button:hover { background: rgba(255,0,255,0.1); }
#codes-log {
  position: fixed;
  bottom: 16px; left: 16px;
  background: rgba(5,0,10,0.9);
  border: 1px solid #ff00ff;
  padding: 8px 14px;
  font-size: 0.75rem;
  color: #00ffff;
  display: none;
  z-index: 20;
  font-family: 'Courier New', monospace;
  line-height: 1.6;
  pointer-events: none;
}
#room-map {
  position: absolute;
  top: 70px; right: 20px;
  background: rgba(5,0,10,0.92);
  border: 1px solid #ff00ff;
  padding: 12px 18px;
  font-size: 0.75rem;
  line-height: 1.8;
  color: #00ffff;
  pointer-events: none;
}
#room-map[hidden] { display: none; }
`

export class HUD {
  private root!: HTMLDivElement
  private startScreen!: HTMLDivElement
  private progressEl!: HTMLDivElement
  private crosshair!: HTMLDivElement
  private promptEl!: HTMLDivElement
  private promptLabel!: HTMLSpanElement
  private hintEl!: HTMLDivElement
  private winScreen!: HTMLDivElement
  private codesLog!: HTMLDivElement
  private roomMap!: HTMLDivElement
  private hintTimer: ReturnType<typeof setTimeout> | null = null
  private roomMapTimer: ReturnType<typeof setTimeout> | null = null

  constructor(private bus: EventBus, private modal: Modal) {}

  init(): void {
    const style = document.createElement('style')
    style.textContent = CSS
    document.head.appendChild(style)

    this.root = document.createElement('div')
    this.root.id = 'hud-root'

    this.startScreen = document.createElement('div')
    this.startScreen.id = 'start-screen'
    this.startScreen.innerHTML = `
      <h1>ARCADE ESCAPE</h1>
      <p class="tagline">The arcade is closed. The door is locked.</p>
      <p>Find the master code hidden across four machines.</p>
      <p style="margin-top:1rem">WASD / Arrows: Move &nbsp;|&nbsp; Mouse: Look</p>
      <p>E: Interact &nbsp;|&nbsp; H: Hint &nbsp;|&nbsp; ESC: Release mouse</p>
      <p class="cta">[ CLICK TO START ]</p>
    `
    this.root.appendChild(this.startScreen)

    this.progressEl = document.createElement('div')
    this.progressEl.id = 'progress'
    this.progressEl.textContent = 'STAGE: 0 / 4'
    this.root.appendChild(this.progressEl)

    this.crosshair = document.createElement('div')
    this.crosshair.id = 'crosshair'
    this.crosshair.textContent = '+'
    this.root.appendChild(this.crosshair)

    this.promptEl = document.createElement('div')
    this.promptEl.id = 'interaction-prompt'
    this.promptEl.hidden = true
    this.promptLabel = document.createElement('span')
    this.promptEl.appendChild(document.createTextNode('Press [E] — '))
    this.promptEl.appendChild(this.promptLabel)
    this.root.appendChild(this.promptEl)

    this.hintEl = document.createElement('div')
    this.hintEl.id = 'hint-overlay'
    this.hintEl.hidden = true
    this.root.appendChild(this.hintEl)

    this.roomMap = document.createElement('div')
    this.roomMap.id = 'room-map'
    this.roomMap.hidden = true
    this.roomMap.innerHTML = `
      <div style="color:#ff00ff;margin-bottom:4px;letter-spacing:0.1em">ROOM LAYOUT</div>
      NORTH: Cabinet Keypad <span style="color:#ff00ff">(PINK)</span><br>
      EAST:  Jukebox Terminal <span style="color:#00ffff">(CYAN)</span><br>
      WEST:  EQ Panel <span style="color:#cc00ff">(PURPLE)</span><br>
      SOUTH: Service Exit <span style="color:#ff6600">(ORANGE)</span>
    `
    this.root.appendChild(this.roomMap)

    this.winScreen = document.createElement('div')
    this.winScreen.id = 'win-screen'
    this.winScreen.hidden = true
    this.root.appendChild(this.winScreen)

    this.codesLog = document.createElement('div')
    this.codesLog.id = 'codes-log'
    document.body.appendChild(this.codesLog)

    document.body.appendChild(this.root)

    document.addEventListener('pointerlockchange', () => {
      if (document.pointerLockElement) {
        this.hideStartScreen()
        this.hideRoomMap()
      } else if (!this.modal.isOpen) {
        this.showStartScreen()
      }
    })

    this.bus.on('hint:show', ({ message }) => this.showHint(message))
  }

  setProgress(solved: number, total: number): void {
    this.progressEl.textContent = `STAGE: ${solved} / ${total}`
  }

  showInteractionPrompt(label: string): void {
    this.promptLabel.textContent = label
    this.promptEl.hidden = false
  }

  hideInteractionPrompt(): void {
    this.promptEl.hidden = true
  }

  showHint(message: string, duration = 4500): void {
    this.hintEl.textContent = message
    this.hintEl.hidden = false
    if (this.hintTimer) clearTimeout(this.hintTimer)
    this.hintTimer = setTimeout(() => { this.hintEl.hidden = true }, duration)
  }

  showStartScreen(): void {
    this.startScreen.style.display = 'flex'
  }

  hideStartScreen(): void {
    this.startScreen.style.display = 'none'
    this.showRoomMap()
  }

  showRoomMap(): void {
    this.roomMap.hidden = false
    if (this.roomMapTimer) clearTimeout(this.roomMapTimer)
    this.roomMapTimer = setTimeout(() => this.hideRoomMap(), 6000)
  }

  hideRoomMap(): void {
    this.roomMap.hidden = true
    if (this.roomMapTimer) { clearTimeout(this.roomMapTimer); this.roomMapTimer = null }
  }

  addCollectedCode(label: string, code: string): void {
    this.codesLog.style.display = 'block'
    const line = document.createElement('div')
    line.textContent = `✓ ${label}: ${code}`
    line.style.color = '#ffff00'
    this.codesLog.appendChild(line)
  }

  clearCodesLog(): void {
    this.codesLog.replaceChildren()
    this.codesLog.style.display = 'none'
  }

  showWinScreen(elapsedMs: number, onReset: () => void): void {
    const secs = Math.floor(elapsedMs / 1000)
    const mins = Math.floor(secs / 60)
    const s = secs % 60
    this.winScreen.innerHTML = `
      <h1>YOU ESCAPED</h1>
      <p>All four stages cleared.</p>
      <p>The service exit is open.</p>
      <p style="margin-top:1rem; color:#ffff00">Escape time: ${mins}m ${s}s</p>
      <button id="reset-btn">[ INSERT COIN — PLAY AGAIN ]</button>
    `
    this.winScreen.hidden = false
    document.getElementById('reset-btn')?.addEventListener('click', onReset)
  }

  hideWinScreen(): void {
    this.winScreen.hidden = true
  }
}
