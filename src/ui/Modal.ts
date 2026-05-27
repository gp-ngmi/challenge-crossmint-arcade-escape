import type { EventBus } from '../core/EventBus'

const MODAL_CSS = `
#modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(5,0,10,0.88);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  font-family: 'Courier New', Courier, monospace;
}
#modal-overlay[hidden] { display: none; }
#modal-box {
  background: rgba(8,0,18,0.97);
  border: 2px solid #ff00ff;
  padding: 28px 36px;
  min-width: 360px;
  max-width: 540px;
  width: 90%;
  color: #00ffff;
  box-shadow: 0 0 48px rgba(255,0,255,0.2);
}
#modal-title {
  font-size: 0.95rem;
  letter-spacing: 0.2em;
  border-bottom: 1px solid #ff00ff;
  padding-bottom: 10px;
  margin-bottom: 16px;
  color: #ff00ff;
}
#modal-body {
  font-size: 0.78rem;
  line-height: 1.7;
  color: #88ccff;
  white-space: pre-wrap;
  margin-bottom: 16px;
}
#modal-input {
  background: rgba(5,0,10,0.85);
  border: 1px solid #ff00ff;
  color: #00ffff;
  font-family: 'Courier New', monospace;
  font-size: 1.1rem;
  padding: 8px 12px;
  width: 100%;
  letter-spacing: 0.3em;
  outline: none;
  margin-bottom: 12px;
}
#modal-input:focus { border-color: #00ffff; box-shadow: 0 0 8px rgba(0,255,255,0.3); }
.modal-btn {
  background: transparent;
  border: 1px solid #ff00ff;
  color: #ff00ff;
  font-family: 'Courier New', monospace;
  font-size: 0.85rem;
  padding: 8px 20px;
  cursor: pointer;
  letter-spacing: 0.1em;
  margin-right: 8px;
}
.modal-btn:hover { background: rgba(255,0,255,0.1); }
#modal-feedback {
  margin-top: 10px;
  font-size: 0.8rem;
  min-height: 1.2em;
  letter-spacing: 0.05em;
}
#modal-feedback.error { color: #ff4444; }
#modal-feedback.success { color: #ffff00; }
.eq-grid {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}
.eq-btn {
  background: rgba(5,0,10,0.85);
  border: 1px solid #333;
  color: #aaa;
  font-family: 'Courier New', monospace;
  font-size: 0.75rem;
  padding: 10px 12px;
  cursor: pointer;
  text-align: center;
  min-width: 72px;
}
.eq-btn.up   { border-color: #cc00ff; color: #cc00ff; background: rgba(204,0,255,0.08); }
.eq-btn.down { border-color: #ff4444; color: #ff4444; background: rgba(255,68,68,0.08); }
.eq-hint {
  font-size: 0.75rem;
  color: #00ffff;
  margin-bottom: 14px;
  border: 1px solid #ff00ff;
  padding: 8px 12px;
  letter-spacing: 0.08em;
}
`

export class Modal {
  private overlay!: HTMLDivElement
  private box!: HTMLDivElement
  private titleEl!: HTMLDivElement
  private bodyEl!: HTMLDivElement
  private feedbackEl!: HTMLDivElement
  private successTimer: ReturnType<typeof setTimeout> | null = null

  isOpen = false

  constructor(private bus: EventBus) {
    this.mount()
  }

  private mount(): void {
    const style = document.createElement('style')
    style.textContent = MODAL_CSS
    document.head.appendChild(style)

    this.overlay = document.createElement('div')
    this.overlay.id = 'modal-overlay'
    this.overlay.hidden = true

    this.box = document.createElement('div')
    this.box.id = 'modal-box'

    this.titleEl = document.createElement('div')
    this.titleEl.id = 'modal-title'

    this.bodyEl = document.createElement('div')
    this.bodyEl.id = 'modal-body'

    this.feedbackEl = document.createElement('div')
    this.feedbackEl.id = 'modal-feedback'

    this.box.appendChild(this.titleEl)
    this.box.appendChild(this.bodyEl)
    this.box.appendChild(this.feedbackEl)
    this.overlay.appendChild(this.box)
    document.body.appendChild(this.overlay)
  }

  private open(title: string): void {
    this.isOpen = true
    this.titleEl.textContent = title
    this.bodyEl.textContent = ''
    this.feedbackEl.textContent = ''
    this.feedbackEl.className = ''
    this.box.replaceChildren(this.titleEl, this.bodyEl, this.feedbackEl)
    this.overlay.hidden = false
    this.bus.emit('ui:lockControls', {})
  }

  close(): void {
    if (this.successTimer) { clearTimeout(this.successTimer); this.successTimer = null }
    this.isOpen = false
    this.overlay.hidden = true
    this.bus.emit('ui:unlockControls', {})
  }

  showError(msg: string): void {
    this.feedbackEl.textContent = `[!] ${msg}`
    this.feedbackEl.className = 'error'
  }

  showSuccess(msg: string): void {
    this.feedbackEl.textContent = `[✓] ${msg}`
    this.feedbackEl.className = 'success'
    if (this.successTimer) clearTimeout(this.successTimer)
    this.successTimer = setTimeout(() => { this.successTimer = null; this.close() }, 1500)
  }

  showObservationPuzzle(onSubmit: (code: string) => void): void {
    document.exitPointerLock()
    this.open('CABINET CODE KEYPAD')
    this.bodyEl.textContent =
      'Each arcade cabinet displays one digit on its marquee.\nRead them in compass order: N → E → S → W.\nEnter the 4-digit sequence below.'

    const input = this.makeInput('4-digit code', 4)
    this.box.insertBefore(input, this.feedbackEl)
    this.box.insertBefore(
      this.makeActions([
        { label: 'SUBMIT',  fn: () => onSubmit(input.value.trim()) },
        { label: 'CANCEL',  fn: () => this.close() },
      ]),
      this.feedbackEl,
    )
    input.focus()
  }

  showJukeboxPuzzle(tracks: string[], onSubmit: (code: string) => void): void {
    document.exitPointerLock()
    this.open('JUKEBOX PLAY LOG')
    this.bodyEl.textContent = tracks.join('\n')

    const input = this.makeInput('2-digit key', 2)
    this.box.insertBefore(input, this.feedbackEl)
    this.box.insertBefore(
      this.makeActions([
        { label: 'SUBMIT', fn: () => onSubmit(input.value.trim()) },
        { label: 'CANCEL', fn: () => this.close() },
      ]),
      this.feedbackEl,
    )
    input.focus()
  }

  showEQPuzzle(
    states: boolean[],
    onToggle: (idx: number) => void,
    onConfirm: () => void,
  ): void {
    if (!this.isOpen) {
      document.exitPointerLock()
      this.open('EQ PANEL — FREQUENCY PRESET')
    } else {
      this.box.replaceChildren(this.titleEl, this.bodyEl, this.feedbackEl)
    }

    const hint = document.createElement('div')
    hint.className = 'eq-hint'
    hint.textContent = 'EQ PRESET DIAGRAM:  BAND 1↓  BAND 2↑  BAND 3↓  BAND 4↑  BAND 5↓'
    this.box.insertBefore(hint, this.feedbackEl)

    const grid = document.createElement('div')
    grid.className = 'eq-grid'
    for (let i = 0; i < states.length; i++) {
      const btn = document.createElement('button')
      btn.className = `eq-btn ${states[i] ? 'up' : 'down'}`
      btn.innerHTML = `BAND ${i + 1}<br>${states[i] ? '▲ BOOST' : '▼ CUT'}`
      const idx = i
      btn.addEventListener('click', () => onToggle(idx))
      grid.appendChild(btn)
    }
    this.box.insertBefore(grid, this.feedbackEl)

    this.box.insertBefore(
      this.makeActions([
        { label: 'CONFIRM PRESET', fn: onConfirm },
        { label: 'CANCEL',        fn: () => this.close() },
      ]),
      this.feedbackEl,
    )
  }

  showExitDoorPuzzle(hint: string, onSubmit: (code: string) => void): void {
    document.exitPointerLock()
    this.open('SERVICE EXIT — MASTER CODE')
    this.bodyEl.textContent = hint

    const input = this.makeInput('6-digit master code', 6)
    this.box.insertBefore(input, this.feedbackEl)
    this.box.insertBefore(
      this.makeActions([
        { label: 'SUBMIT', fn: () => onSubmit(input.value.trim()) },
        { label: 'CANCEL', fn: () => this.close() },
      ]),
      this.feedbackEl,
    )
    input.focus()
  }

  private makeInput(placeholder: string, expectedLen: number): HTMLInputElement {
    const input = document.createElement('input')
    input.type = 'text'
    input.id = 'modal-input'
    input.placeholder = placeholder
    input.maxLength = expectedLen + 2
    input.autocomplete = 'off'
    input.spellcheck = false
    return input
  }

  private makeActions(btns: Array<{ label: string; fn: () => void }>): HTMLDivElement {
    const div = document.createElement('div')
    div.className = 'modal-actions'
    div.style.marginBottom = '10px'
    for (const { label, fn } of btns) {
      const btn = document.createElement('button')
      btn.className = 'modal-btn'
      btn.textContent = label
      btn.addEventListener('click', fn)
      div.appendChild(btn)
    }
    return div
  }
}
