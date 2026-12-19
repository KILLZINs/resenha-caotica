// Resenha Caótica — Roleta Animada Neon (Canvas High-DPI com 8 fatias)

(function (global) {
  'use strict';

  class RouletteWheel {
    constructor(canvas, slices) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.slices = slices;
      this.angle = 0; // radianos
      this.spinning = false;
      this.rafId = null;
      this.lastSliceIndex = -1;
      this.ledPhase = 0;
      this.resize();
      this.draw();
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const size = Math.max(260, Math.min(rect.width || 310, 360));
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
      // Ponteiro está no topo (-PI/2)
      const pointerAngle = (Math.PI * 1.5 - angle) % (Math.PI * 2);
      const normalized = (pointerAngle + Math.PI * 2) % (Math.PI * 2);
      return Math.floor(normalized / sliceArc) % count;
    }

    draw() {
      const ctx = this.ctx;
      const size = this.size;
      const cx = size / 2;
      const cy = size / 2;
      const outerR = size * 0.46;
      const wheelR = size * 0.415;
      const count = this.slices.length;
      const sliceArc = (Math.PI * 2) / count;

      ctx.clearRect(0, 0, size, size);

      // Halo externo neon
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.fillStyle = '#120d26';
      ctx.shadowColor = 'rgba(0, 245, 255, 0.38)';
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#00f5ff';
      ctx.stroke();
      ctx.restore();

      // LEDs da borda
      const ledCount = 24;
      for (let i = 0; i < ledCount; i++) {
        const a = (i / ledCount) * Math.PI * 2;
        const lx = cx + Math.cos(a) * (outerR - 6.5);
        const ly = cy + Math.sin(a) * (outerR - 6.5);
        const lit = (i + Math.floor(this.ledPhase)) % 2 === 0;
        ctx.beginPath();
        ctx.arc(lx, ly, lit ? 3.2 : 2.1, 0, Math.PI * 2);
        ctx.fillStyle = lit ? '#fff04d' : 'rgba(255, 42, 133, 0.55)';
        ctx.fill();
      }

      // Fatias
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.angle);

      for (let i = 0; i < count; i++) {
        const slice = this.slices[i];
        const start = i * sliceArc;
        const end = start + sliceArc;

        // Gradiente radial escuro + neon por fatia
        const grad = ctx.createRadialGradient(0, 0, 16, 0, 0, wheelR);
        grad.addColorStop(0, '#181131');
        grad.addColorStop(0.45, slice.color + 'cc');
        grad.addColorStop(1, slice.color);

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, wheelR, start, end);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.lineWidth = 2;
        ctx.strokeStyle = '#0a0715';
        ctx.stroke();

        // Texto e ícone da fatia
        ctx.save();
        ctx.rotate(start + sliceArc / 2);
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';

        // Ícone próximo à borda
        ctx.font = '18px system-ui, "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
        ctx.fillText(slice.icon, wheelR - 10, 0);

        // Rótulo legível
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
        ctx.shadowBlur = 4;
        ctx.font = '700 10.5px system-ui, -apple-system, sans-serif';
        ctx.fillText(slice.label, wheelR - 34, 0.5);
        ctx.restore();
      }

      ctx.restore();

      // Botão central brilhante
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.105, 0, Math.PI * 2);
      const hubGrad = ctx.createRadialGradient(cx, cy - 4, 2, cx, cy, size * 0.11);
      hubGrad.addColorStop(0, '#ff2a85');
      hubGrad.addColorStop(1, '#5a189a');
      ctx.fillStyle = hubGrad;
      ctx.shadowColor = '#ff2a85';
      ctx.shadowBlur = 14;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowBlur = 0;
      ctx.fillText('GIRAR', cx, cy + 0.5);
      ctx.restore();
    }

    spin(onFinish) {
      if (this.spinning) return false;
      this.spinning = true;

      const startAngle = this.angle;
      const extraSpins = 5 + Math.floor(Math.random() * 4); // 5 a 8 voltas completas
      const randomOffset = Math.random() * Math.PI * 2;
      const totalDelta = extraSpins * Math.PI * 2 + randomOffset;
      const duration = 4200 + Math.random() * 900;
      const startTime = performance.now();

      this.lastSliceIndex = this.getSliceIndexAtPointer(this.angle);

      const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

      const frame = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = easeOutQuart(progress);
        this.angle = startAngle + totalDelta * eased;
        this.ledPhase = elapsed / 110;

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
