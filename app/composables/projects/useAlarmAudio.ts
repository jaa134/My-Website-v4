import { onBeforeUnmount, ref } from "vue";

export function useAlarmAudio() {
  const sound = ref(false);
  const noSound = ref(false);
  let audio: AudioContext | undefined;

  function toggleSound() {
    if (sound.value) {
      sound.value = false;
      return;
    }

    try {
      audio ??= new AudioContext();
      sound.value = true;
      void audio.resume().catch(unavailable);
    } catch {
      unavailable();
    }
  }

  function unavailable() {
    sound.value = false;
    noSound.value = true;
  }

  function beep(frequency: number) {
    if (!sound.value || !audio) return;

    const at = audio.currentTime;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(0.085, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.19);

    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(at);
    oscillator.stop(at + 0.2);
  }

  onBeforeUnmount(() => {
    void audio?.close();
  });

  return { sound, noSound, toggleSound, beep };
}
