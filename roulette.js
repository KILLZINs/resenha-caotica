// Resenha Caótica — Roleta Editorial Papel & Tinta (Canvas High-DPI com 8 fatias)

(function (global) {
  'use strict';

  // Paleta estrita: papel, papel fosco, tinta preta e 1 única cor de destaque (#D9381E)
  const SLICE_PALETTE = [
    { bg: '#FAF7F0', fg: '#141210' },
    { bg: '#141210', fg: '#F4EFE6' },
    { bg: '#E8E1D3', fg: '#141210' },
    { bg: '#D9381E', fg: '#FAF7F0' },
    { bg: '#FAF7F0', fg: '#141210' },
    { bg: '#141210', fg: '#F4EFE6' },
    { bg: '#E8E1D3', fg: '#141210' },
    { bg: '#D9381E', fg: '#FAF7F0' }
  ];

  class RouletteWheel {
    constructor(canvas, slices) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.slices = slices;
      this.angle = 0;
      this.spinning = false;
      this.rafId = null;
      this.lastSliceIndex = -1;
      this.resize();
      this.draw();
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const size = Math.max(260, Math.min(rect.width || 310, 350));
      const dpr = Math.min(global.devicePixelRatio || 1, 2.5);
      this.size = size;
      this.canvas.width = Math.round(size * dpr);
      this.canvas.height = Math.round(size * dpr);
      this.canvas.style.width = size + 'px';
      this.canvas.style.height = size + 'px';
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.draw();
    }

    getSliceIndexAtPointer(angle) {
      const count = this.slices.length;
      const sliceArc = (Math.PI * 2) / count;
      const pointerAngle = (Math.PI * 1.5 - angle) % (Math.PI * 2);
      const normalized = (pointerAngle + Math.PI * 2) % (Math.PI * 2);
      return Math.floor(normalized / sliceArc) % count;
    }

    draw() {
      const ctx = this.ctx;
      const size = this.size;
      const cx = size / 2;
      const cy = size / 2;
      const outerR = size * 0.47;
      const wheelR = size * 0.43;
      const count = this.slices.length;
      const sliceArc = (Math.PI * 2) / count;

      ctx.clearRect(0, 0, size, size);

      // Moldura circular editorial (sem brilho/sombra pesada)
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.fillStyle = '#F4EFE6';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#141210';
      ctx.stroke();

      // Marcações de mostrador ao redor da borda
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * Math.PI * 2;
        const inner = i % 4 === 0 ? outerR - 7 : outerR - 4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a) * (outerR - 1), cy + Math.sin(a) * (outerR - 1));
        ctx.lineWidth = i % 4 === 0 ? 1.8 : 1;
        ctx.strokeStyle = i % 4 === 0 ? '#D9381E' : '#141210';
        ctx.stroke();
      }

      // Fatias rotacionáveis
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.angle);

      for (let i = 0; i < count; i++) {
        const slice = this.slices[i];
        const tone = SLICE_PALETTE[i % SLICE_PALETTE.length];
        const start = i * sliceArc;
        const end = start + sliceArc;

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, wheelR, start, end);
        ctx.closePath();
        ctx.fillStyle = tone.bg;
        ctx.fill();

        ctx.lineWidth = 1.6;
        ctx.strokeStyle = '#141210';
        ctx.stroke();

        // Tipografia e índice da fatia
        ctx.save();
        ctx.rotate(start + sliceArc / 2);
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';

        ctx.font = '15px system-ui, "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
        ctx.fillText(slice.icon, wheelR - 10, 0);

        ctx.fillStyle = tone.fg;
        ctx.font = '700 10.5px "Space Grotesk", "Segoe UI", sans-serif';
        ctx.fillText(slice.label.toUpperCase(), wheelR - 32, 0.5);
        ctx.restore();
      }

      ctx.restore();

      // Pino central sólido em tinta preta
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.11, 0, Math.PI * 2);
      ctx.fillStyle = '#141210';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#F4EFE6';
      ctx.stroke();

      ctx.fillStyle = '#F4EFE6';
      ctx.font = '700 10px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('GIRAR', cx, cy + 0.5);
    }

    spin(onFinish) {
      if (this.spinning) return false;
      this.spinning = true;

      const startAngle = this.angle;
      const extraSpins = 5 + Math.floor(Math.random() * 4);
      const randomOffset = Math.random() * Math.PI * 2;
      const totalDelta = extraSpins * Math.PI * 2 + randomOffset;
      const duration = 4100 + Math.random() * 800;
      const startTime = performance.now();

      this.lastSliceIndex = this.getSliceIndexAtPointer(this.angle);

      const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

      const frame = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = easeOutQuart(progress);
        this.angle = startAngle + totalDelta * eased;

        const currentSlice = this.getSliceIndexAtPointer(this.angle);
        if (currentSlice !== this.lastSliceIndex) {
          this.lastSliceIndex = currentSlice;
          if (global.ResenhaAudio) {
            global.ResenhaAudio.rouletteTick(1 - progress * 0.7);
          }
        }

        this.draw();

        if (progress < 1) {
          this.rafId = requestAnimationFrame(frame);
        } else {
          this.spinning = false;
          this.angle = this.angle % (Math.PI * 2);
          this.draw();
          const winnerIndex = this.getSliceIndexAtPointer(this.angle);
          const slice = this.slices[winnerIndex];
          if (global.ResenhaAudio) {
            global.ResenhaAudio.rouletteWin();
          }
          if (typeof onFinish === 'function') {
            onFinish(slice, winnerIndex);
          }
        }
      };

      this.rafId = requestAnimationFrame(frame);
      return true;
    }

    destroy() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.spinning = false;
    }
  }

  global.ResenhaRoulette = RouletteWheel;
})(window);
