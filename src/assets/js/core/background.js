// background.js
export function createBackground({ imageCache, src, alpha = 1 }) {
  const rec = imageCache.load(src);

  function isReady() {
    return !!rec.ready;
  }

  function start() {
    if (rec.ready || rec.error) {
      return Promise.resolve(!rec.error);
    }

    return new Promise((resolve) => {
      const check = () => {
        if (rec.ready) resolve(true);
        else if (rec.error) resolve(false);
        else requestAnimationFrame(check);
      };
      check();
    });
  }

  function draw(ctx, viewport) {
    if (!rec.ready) return;

    // cover
    const iw = rec.w;
    const ih = rec.h;
    const vw = viewport.width;
    const vh = viewport.height;

    const s = Math.max(vw / iw, vh / ih);
    const dw = iw * s;
    const dh = ih * s;
    const dx = (vw - dw) / 2;
    const dy = (vh - dh) / 2;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(rec.img, dx, dy, dw, dh);
    ctx.restore();
  }

  return { start, draw, isReady };
}
