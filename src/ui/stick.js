// 虛擬搖桿。只有觸控裝置才會出現；桌面用 WASD / 方向鍵。
export class Stick {
  constructor() {
    this.el = document.getElementById('stick');
    this.ring = this.el.querySelector('.ring');
    this.knob = this.el.querySelector('.knob');
    this.vec = { x: 0, y: 0 };
    this.active = false;
    this.pid = null;
    this.start = { x: 0, y: 0 };
    this.max = 54;

    const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    this.el.style.display = 'none';
    if (!isTouch) return;
    this.enabled = true;

    this.el.addEventListener('pointerdown', e => {
      // 全螢幕都可以做搖桿（HUD 按鈕 z-index 更高，按下按鈕時不會傳到這裡）
      this.pid = e.pointerId;
      this.active = true;
      this.moved = 0;
      this.start = { x: e.clientX, y: e.clientY };
      this.ring.style.left = e.clientX + 'px';
      this.ring.style.top = e.clientY + 'px';
      this.el.classList.add('on');
      this._move(e);
    });
    this.el.addEventListener('pointermove', e => {
      if (this.active && e.pointerId === this.pid) this._move(e);
    });
    const end = e => {
      if (e.pointerId !== this.pid) return;
      // 幾乎冇移動 = 點擊：轉交給 canvas，令裂隙／道具照樣點得到
      if ((this.moved || 0) < 12) {
        const cv = document.querySelector('canvas');
        if (cv) {
          const opt = { clientX: e.clientX, clientY: e.clientY, bubbles: true, pointerId: 1, pointerType: 'touch', isPrimary: true };
          cv.dispatchEvent(new PointerEvent('pointerdown', opt));
          cv.dispatchEvent(new PointerEvent('pointerup', opt));
        }
      }
      this.active = false;
      this.pid = null;
      this.vec.x = this.vec.y = 0;
      this.knob.style.transform = 'translate(-50%,-50%)';
      this.el.classList.remove('on');
    };
    this.el.addEventListener('pointerup', end);
    this.el.addEventListener('pointercancel', end);
  }

  show() { if (this.enabled) this.el.style.display = 'block'; }
  hide() {
    this.el.style.display = 'none';
    this.active = false;
    this.vec.x = this.vec.y = 0;
    this.el.classList.remove('on');
  }

  _move(e) {
    let dx = e.clientX - this.start.x;
    let dy = e.clientY - this.start.y;
    const d = Math.hypot(dx, dy) || 1;
    const m = Math.min(1, d / this.max);
    if (d > this.max) { dx = dx / d * this.max; dy = dy / d * this.max; }
    this.knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    this.vec.x = (dx / this.max);
    this.vec.y = (dy / this.max);
    this.moved = Math.hypot(e.clientX - this.start.x, e.clientY - this.start.y);
    if (m < 0.15) { this.vec.x = 0; this.vec.y = 0; }   // 死區
  }
}
