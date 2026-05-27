export class InputManager {
  private pressed = new Set<string>()
  private mouseDeltaX = 0
  private mouseDeltaY = 0
  private interactPending = false
  private hintPending = false
  isLocked = false
  pointerLockEnabled = true

  private canvas: HTMLElement

  constructor(canvas: HTMLElement) {
    this.canvas = canvas
    document.addEventListener('click', this.onCanvasClick)
    document.addEventListener('keydown', this.onKeyDown)
    document.addEventListener('keyup', this.onKeyUp)
    document.addEventListener('mousemove', this.onMouseMove)
    document.addEventListener('pointerlockchange', this.onPointerLockChange)
  }

  private onCanvasClick = (): void => {
    if (!this.isLocked && this.pointerLockEnabled) {
      this.canvas.requestPointerLock()
    }
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    this.pressed.add(e.code)
    if (e.code === 'KeyE') this.interactPending = true
    if (e.code === 'KeyH') this.hintPending = true
  }

  private onKeyUp = (e: KeyboardEvent): void => {
    this.pressed.delete(e.code)
  }

  private onMouseMove = (e: MouseEvent): void => {
    if (this.isLocked) {
      this.mouseDeltaX += e.movementX
      this.mouseDeltaY += e.movementY
    }
  }

  private onPointerLockChange = (): void => {
    this.isLocked = document.pointerLockElement === this.canvas
  }

  isPressed(code: string): boolean {
    return this.pressed.has(code)
  }

  consumeMouseDelta(): { x: number; y: number } {
    const result = { x: this.mouseDeltaX, y: this.mouseDeltaY }
    this.mouseDeltaX = 0
    this.mouseDeltaY = 0
    return result
  }

  consumeInteract(): boolean {
    const val = this.interactPending
    this.interactPending = false
    return val
  }

  consumeHint(): boolean {
    const val = this.hintPending
    this.hintPending = false
    return val
  }

  dispose(): void {
    document.removeEventListener('click', this.onCanvasClick)
    document.removeEventListener('keydown', this.onKeyDown)
    document.removeEventListener('keyup', this.onKeyUp)
    document.removeEventListener('mousemove', this.onMouseMove)
    document.removeEventListener('pointerlockchange', this.onPointerLockChange)
  }
}
