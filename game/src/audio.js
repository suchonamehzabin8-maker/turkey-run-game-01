// Synthesized sound effects (WebAudio, no audio files). Everything is built
// from oscillators and filtered noise, so the game stays silent on disk and
// offline. Audio starts only after the first user gesture.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let master = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo, delay = 0) {
    const c = ensure();
    if (!c || muted) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, filterFreq, delay = 0) {
    const c = ensure();
    if (!c || muted) return;
    const t0 = c.currentTime + delay;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buffer = c.createBuffer(1, len, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const source = c.createBufferSource();
    source.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = c.createGain();
    gain.gain.value = vol;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(t0);
  }

  return {
    unlock() {
      const c = ensure();
      if (c && c.state === 'suspended') c.resume().catch(() => {});
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    jump() {
      tone(280, 0.16, 'sine', 0.25, 560);
    },
    corn() {
      tone(880, 0.09, 'sine', 0.22, 1320);
      tone(1320, 0.12, 'sine', 0.18, 1760, 0.07);
    },
    stumble() {
      noise(0.22, 0.35, 900);
      tone(160, 0.25, 'sawtooth', 0.2, 60);
    },
    gobble() {
      // Two quick descending clucks, the turkey's war cry.
      tone(420, 0.07, 'square', 0.12, 300);
      tone(360, 0.07, 'square', 0.12, 240, 0.09);
    },
    caught() {
      tone(392, 0.22, 'sawtooth', 0.22, 330);
      tone(330, 0.22, 'sawtooth', 0.22, 262, 0.2);
      tone(262, 0.5, 'sawtooth', 0.22, 131, 0.4);
    },
    escaped() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((f, i) => tone(f, 0.22, 'triangle', 0.25, null, i * 0.13));
    },
    click() {
      tone(660, 0.05, 'sine', 0.15);
    },
  };
}
