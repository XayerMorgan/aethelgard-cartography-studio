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
  tut_01: "./audio/tut_01.mp3",
  tut_02: "./audio/tut_02.mp3",
  tut_03: "./audio/tut_03.mp3",
  tut_04: "./audio/tut_04.mp3",
  tut_05: "./audio/tut_05.mp3",
  tut_06: "./audio/tut_06.mp3",
  tut_07: "./audio/tut_07.mp3",
  tut_08: "./audio/tut_08.mp3",
  tut_09: "./audio/tut_09.mp3",
  tut_10: "./audio/tut_10.mp3",
  wiz_01: "./audio/wiz_01.mp3",
  wiz_02: "./audio/wiz_02.mp3",
  wiz_03: "./audio/wiz_03.mp3",
  wiz_04: "./audio/wiz_04.mp3",
  wiz_05: "./audio/wiz_05.mp3",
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
    this.musicEnabled = false;
    this.masterVolume = 0.85;

    this.currentVoice = null;
    this.musicAudio = null;
    this.lastSfxTime = {};
    this.onSpeakingChange = null;

    const unlock = () => {
      if (this.musicEnabled && this.musicAudio && this.musicAudio.paused) {
        this.musicAudio.play().catch(() => {});
      }
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
  }

  _emitSpeaking(active) {
    if (typeof this.onSpeakingChange === "function") this.onSpeakingChange(active);
  }

  stopVoice() {
    if (this.currentVoice) {
      this.currentVoice.pause();
      this.currentVoice.currentTime = 0;
      this.currentVoice = null;
    }
    this._emitSpeaking(false);
  }

  playVoice(key) {
    if (!this.voiceEnabled) return;
    const src = VOICE_FILES[key];
    if (!src) return;
    try {
      this.stopVoice();
      const a = new Audio(src);
      a.volume = Math.min(1, this.masterVolume);
      a.onended = () => this._emitSpeaking(false);
      a.onerror = () => this._emitSpeaking(false);
      this.currentVoice = a;
      this._emitSpeaking(true);
      a.play().catch(() => this._emitSpeaking(false));
    } catch {
      this._emitSpeaking(false);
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

  setVoiceEnabled(enabled) {
    this.voiceEnabled = Boolean(enabled);
    if (!this.voiceEnabled) this.stopVoice();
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
