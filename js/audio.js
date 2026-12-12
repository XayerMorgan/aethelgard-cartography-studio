/* ============================================================================
   Aethelgard Cartography Studio — Professor Charlie Voice & Atelier Soundscape
   Pre-rendered local-first ElevenLabs MP3s (zero ongoing API cost, works offline)
   ============================================================================ */

const VOICE_FILES = {
  welcome: "./audio/charlie_welcome.mp3",
  ai_start: "./audio/charlie_ai_start.mp3",
  realm_ready: "./audio/charlie_realm_ready.mp3",
  blank_slate: "./audio/charlie_blank_slate.mp3",
  export: "./audio/charlie_export.mp3",
  names: "./audio/charlie_names.mp3",
};

const SFX_FILES = {
  stamp: "./audio/sfx_stamp.mp3",
  parchment: "./audio/sfx_parchment.mp3",
  chime: "./audio/sfx_chime.mp3",
};

const MUSIC_FILE = "./audio/ambient_atelier.mp3";

export class AtelierAudio {
  constructor() {
    this.voiceEnabled = true;
    this.sfxEnabled = true;
    this.musicEnabled = false; // User-toggled cozy background lute/harp bed
    this.masterVolume = 0.85;

    this.currentVoice = null;
    this.musicAudio = null;
    this.lastSfxTime = {};
    this.unlocked = false;

    const unlock = () => {
      this.unlocked = true;
      if (this.musicEnabled && this.musicAudio && this.musicAudio.paused) {
        this.musicAudio.play().catch(() => {});
      }
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
  }

  playVoice(key) {
    if (!this.voiceEnabled) return;
    const src = VOICE_FILES[key];
    if (!src) return;
    try {
      if (this.currentVoice) {
        this.currentVoice.pause();
        this.currentVoice.currentTime = 0;
      }
      const a = new Audio(src);
      a.volume = Math.min(1, this.masterVolume);
      this.currentVoice = a;
      a.play().catch(() => {});
    } catch {
      // Ignore autoplay blocks gracefully
    }
  }

  playSfx(key, cooldownMs = 110) {
    if (!this.sfxEnabled) return;
    const src = SFX_FILES[key];
    if (!src) return;
    const now = performance.now();
    if (now - (this.lastSfxTime[key] || 0) < cooldownMs) return;
    this.lastSfxTime[key] = now;
    try {
      const a = new Audio(src);
      a.volume = Math.min(1, this.masterVolume * 0.55);
      a.play().catch(() => {});
    } catch {
      // Ignore autoplay blocks gracefully
    }
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    if (!this.musicAudio) {
      this.musicAudio = new Audio(MUSIC_FILE);
      this.musicAudio.loop = true;
      this.musicAudio.volume = Math.min(1, this.masterVolume * 0.28);
    }
    if (this.musicEnabled) {
      this.musicAudio.volume = Math.min(1, this.masterVolume * 0.28);
      this.musicAudio.play().catch(() => {});
    } else {
      this.musicAudio.pause();
    }
  }

  setMasterVolume(v) {
    this.masterVolume = Math.max(0, Math.min(1, Number(v)));
    if (this.musicAudio) this.musicAudio.volume = Math.min(1, this.masterVolume * 0.28);
    if (this.currentVoice) this.currentVoice.volume = Math.min(1, this.masterVolume);
  }
}
