// Tiny synthesized sounds (WebAudio oscillators, no audio files):
// a soft blip for picking things up, a chime for solving a puzzle,
// a low buzz for a mistake. Silent when audio is unavailable.
export function createAudio() {
  let context = null;

  function ensure() {
    if (context) return context;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      context = new AC();
    } catch {
      return null;
    }
    return context;
  }

  function tone(freq, delay, length, type = 'sine', gain = 0.08) {
    const ac = ensure();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const amp = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      amp.gain.setValueAtTime(gain, ac.currentTime + delay);
      amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + delay + length);
      osc.connect(amp);
      amp.connect(ac.destination);
      osc.start(ac.currentTime + delay);
      osc.stop(ac.currentTime + delay + length);
    } catch {
      // Sound is garnish: never let it break the game.
    }
  }

  return {
    pickup() {
      tone(660, 0, 0.12);
      tone(880, 0.08, 0.14);
    },
    solve() {
      tone(523, 0, 0.14);
      tone(659, 0.1, 0.14);
      tone(784, 0.2, 0.22);
    },
    error() {
      tone(160, 0, 0.22, 'sawtooth', 0.05);
    },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.3));
    },
  };
}
