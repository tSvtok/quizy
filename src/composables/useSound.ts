import { ref } from 'vue';

type SoundType = 'correct' | 'wrong' | 'levelComplete' | 'gameOver' | 'tick';

// Shared by every screen, so muting once mutes the whole game
const audioContext = ref<AudioContext | null>(null);
const soundEnabled = ref(localStorage.getItem('quiz_sound') !== 'off');

export function useSound() {

  function getContext(): AudioContext {
    if (!audioContext.value) {
      audioContext.value = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    return audioContext.value;
  }

  function playTone(frequency: number, duration: number, type: OscillatorType = 'sine', gainValue: number = 0.3): void {
    if (!soundEnabled.value) return;

    try {
      const ctx = getContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

      gainNode.gain.setValueAtTime(gainValue, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio playback failed:', e);
    }
  }

  function playCorrect(): void {
    if (!soundEnabled.value) return;

    [523.25, 659.25, 783.99].forEach((freq, i) => {
      setTimeout(() => {
        playTone(freq, 0.15, 'sine', 0.25);
      }, i * 80);
    });
  }

  function playWrong(): void {
    if (!soundEnabled.value) return;

    playTone(180, 0.3, 'sawtooth', 0.2);
    setTimeout(() => {
      playTone(140, 0.3, 'sawtooth', 0.15);
    }, 100);
  }

  function playLevelComplete(): void {
    if (!soundEnabled.value) return;

    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, i) => {
      setTimeout(() => {
        playTone(freq, 0.2, 'sine', 0.25);
      }, i * 120);
    });
  }

  function playGameOver(): void {
    if (!soundEnabled.value) return;

    const notes = [392, 349.23, 329.63, 293.66];
    notes.forEach((freq, i) => {
      setTimeout(() => {
        playTone(freq, 0.3, 'triangle', 0.2);
      }, i * 200);
    });
  }

  function playTick(): void {
    if (!soundEnabled.value) return;
    playTone(800, 0.05, 'square', 0.1);
  }

  function play(sound: SoundType): void {
    switch (sound) {
      case 'correct':
        playCorrect();
        break;
      case 'wrong':
        playWrong();
        break;
      case 'levelComplete':
        playLevelComplete();
        break;
      case 'gameOver':
        playGameOver();
        break;
      case 'tick':
        playTick();
        break;
    }
  }

  function toggleSound(): void {
    soundEnabled.value = !soundEnabled.value;
  }

  function setEnabled(enabled: boolean): void {
    soundEnabled.value = enabled;
    localStorage.setItem('quiz_sound', enabled ? 'on' : 'off');
  }

  return {
    soundEnabled,
    play,
    playCorrect,
    playWrong,
    playLevelComplete,
    playGameOver,
    playTick,
    toggleSound,
    setEnabled
  };
}
