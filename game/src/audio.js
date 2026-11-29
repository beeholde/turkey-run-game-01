// All sound is synthesised with WebAudio: no audio files ship with the game.
// Each cue is a short envelope so a gobble, a knife whoosh or an oven blast
// reads at once, and the farm ambience is a soft loop under the run.

export function makeAudio() {
  let context = null;
  let master = null;
  let ambienceStarted = false;

  function ensureContext() {
    if (context) return context;
    const Factory = window.AudioContext || window.webkitAudioContext;
    if (!Factory) return null;
    context = new Factory();
    master = context.createGain();
    master.gain.value = 0.5;
    master.connect(context.destination);
    return context;
  }

  function tone({ from, to, seconds, type = 'sine', gain = 0.2, delay = 0 }) {
    const ctx = ensureContext();
    if (!ctx || !master) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + seconds);
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(gain, start + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(amp).connect(master);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  }

  function noise({ seconds, gain = 0.15, delay = 0, lowpass = 1200 }) {
    const ctx = ensureContext();
    if (!ctx || !master) return;
    const start = ctx.currentTime + delay;
    const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(gain, start);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    source.connect(filter).connect(amp).connect(master);
    source.start(start);
  }

  return {
    unlock() {
      const ctx = ensureContext();
      if (ctx && ctx.state === 'suspended') ctx.resume();
      if (ctx && !ambienceStarted) {
        ambienceStarted = true;
        const osc = ctx.createOscillator();
        const amp = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = 98;
        amp.gain.value = 0.015;
        osc.connect(amp).connect(master);
        osc.start();
      }
    },
    gobble() {
      tone({ from: 620, to: 240, seconds: 0.12, type: 'sawtooth', gain: 0.12 });
      tone({ from: 540, to: 210, seconds: 0.12, type: 'sawtooth', gain: 0.1, delay: 0.1 });
      tone({ from: 470, to: 190, seconds: 0.16, type: 'sawtooth', gain: 0.1, delay: 0.2 });
    },
    dash() {
      noise({ seconds: 0.18, gain: 0.12, lowpass: 2400 });
    },
    corn() {
      tone({ from: 880, to: 1320, seconds: 0.09, type: 'triangle', gain: 0.14 });
    },
    spotted() {
      tone({ from: 392, to: 392, seconds: 0.1, type: 'square', gain: 0.08 });
      tone({ from: 587, to: 587, seconds: 0.14, type: 'square', gain: 0.08, delay: 0.09 });
    },
    knifeThrow() {
      noise({ seconds: 0.22, gain: 0.1, lowpass: 3600 });
    },
    knifeMiss() {
      tone({ from: 1500, to: 900, seconds: 0.08, type: 'triangle', gain: 0.06 });
    },
    hurt() {
      tone({ from: 300, to: 90, seconds: 0.25, type: 'sawtooth', gain: 0.16 });
      noise({ seconds: 0.15, gain: 0.1, lowpass: 900 });
    },
    ovenBlast() {
      noise({ seconds: 0.5, gain: 0.16, lowpass: 700 });
      tone({ from: 140, to: 60, seconds: 0.4, type: 'triangle', gain: 0.12 });
    },
    decoy() {
      tone({ from: 500, to: 760, seconds: 0.08, type: 'triangle', gain: 0.1 });
    },
    kick() {
      noise({ seconds: 0.12, gain: 0.16, lowpass: 1000 });
      tone({ from: 180, to: 70, seconds: 0.16, type: 'triangle', gain: 0.16 });
    },
    stunned() {
      tone({ from: 880, to: 660, seconds: 0.09, type: 'triangle', gain: 0.08 });
      tone({ from: 660, to: 880, seconds: 0.09, type: 'triangle', gain: 0.08, delay: 0.09 });
      tone({ from: 880, to: 660, seconds: 0.12, type: 'triangle', gain: 0.08, delay: 0.18 });
    },
    sabotage() {
      noise({ seconds: 0.45, gain: 0.13, lowpass: 3200 });
      tone({ from: 240, to: 520, seconds: 0.18, type: 'triangle', gain: 0.09 });
    },
    rescue() {
      [523, 784, 1047].forEach((note, index) => {
        tone({ from: note, to: note, seconds: 0.12, type: 'triangle', gain: 0.11, delay: index * 0.07 });
      });
    },
    relic() {
      tone({ from: 1175, to: 1568, seconds: 0.12, type: 'triangle', gain: 0.12 });
      tone({ from: 1568, to: 2093, seconds: 0.16, type: 'triangle', gain: 0.09, delay: 0.08 });
    },
    bossDown() {
      tone({ from: 220, to: 55, seconds: 0.5, type: 'sawtooth', gain: 0.14 });
      noise({ seconds: 0.3, gain: 0.12, lowpass: 600 });
    },
    pardon() {
      [659, 784, 988, 1319].forEach((note, index) => {
        tone({ from: note, to: note, seconds: 0.14, type: 'triangle', gain: 0.1, delay: index * 0.08 });
      });
    },
    caught() {
      tone({ from: 330, to: 110, seconds: 0.7, type: 'sawtooth', gain: 0.14 });
    },
    escaped() {
      [523, 659, 784, 1047].forEach((note, index) => {
        tone({ from: note, to: note, seconds: 0.18, type: 'triangle', gain: 0.12, delay: index * 0.11 });
      });
    },
    click() {
      tone({ from: 700, to: 700, seconds: 0.05, type: 'triangle', gain: 0.08 });
    },
  };
}
