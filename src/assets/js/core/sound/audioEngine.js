// audioEngine.js
export function createAudioEngine() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const master = ctx.createGain();
  master.gain.value = 1;
  master.connect(ctx.destination);

  async function loadBuffer(url) {
    const res = await fetch(url);
    const arr = await res.arrayBuffer();
    return await ctx.decodeAudioData(arr);
  }

  function createLoopPlayer(buffer) {
    const gain = ctx.createGain();
    gain.gain.value = 0;

    gain.connect(master);

    let src = null;

    function start() {
      if (src) return;
      src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      src.connect(gain);
      src.start(0);
    }

    function stop() {
      if (!src) return;
      try {
        src.stop();
      } catch {}
      src.disconnect();
      src = null;
    }

    function setGain(v) {
      const t = ctx.currentTime;
      const g = gain.gain;
      g.cancelScheduledValues(t);
      g.setTargetAtTime(v, t, 0.02);
    }

    return { start, stop, setGain, gainNode: gain };
  }

  async function resume() {
    if (ctx.state === 'suspended') await ctx.resume();
  }

  return { ctx, master, loadBuffer, createLoopPlayer, resume };
}
