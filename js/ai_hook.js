/* ============================================================================
   Aethelgard Cartography Studio — Local-First AI Cartographer Hook v2.0
   Supports LM Studio LAN/Localhost SSE Streaming, Live Telemetry (tok/s,
   Process X of Y), Configurable Sampling Parameters & Chaos Injection.
   ============================================================================ */

import { STAMP_CATALOG } from "./stamps.js";
import { SeededRNG } from "./noise.js";
import { GazetteerForge } from "./namegen.js";

export const DEFAULT_LM_ENDPOINTS = [
  { label: "LAN LM Studio (192.168.4.152)", url: "http://192.168.4.152:1234/v1" },
  { label: "Localhost LM Studio (127.0.0.1)", url: "http://127.0.0.1:1234/v1" },
];

export const AI_PARAM_PRESETS = {
  structured: {
    label: "Structured & Faithful",
    temperature: 0.55,
    top_p: 0.85,
    repeat_penalty: 1.08,
    presence_penalty: 0.15,
    max_tokens: 1000,
    chaosLevel: 0.25,
  },
  balanced: {
    label: "Balanced Atlas",
    temperature: 0.90,
    top_p: 0.92,
    repeat_penalty: 1.16,
    presence_penalty: 0.40,
    max_tokens: 1100,
    chaosLevel: 0.65,
  },
  chaos: {
    label: "Maximum Chaos",
    temperature: 1.18,
    top_p: 0.96,
    repeat_penalty: 1.24,
    presence_penalty: 0.70,
    max_tokens: 1200,
    chaosLevel: 1.0,
  },
};

const CHAOS_GEO_TWISTS = [
  "a shattered basalt strait dividing two rival thalassocracies",
  "an ancient drowned caldera forming a circular inland sea",
  "a jagged glacier-carved fjord coast with beacon towers on every headland",
  "an immense salt-flat basin ringed by terraced bronze-age citadels",
  "a sunken trade canal threading through misty cypress marshes",
  "twin volcanic peninsulas linked by a fortified stone causeway",
  "a wind-scoured mesa plateau where aqueducts feed hanging oasis cities",
  "a labyrinthine coral archipelago plagued by whirlpools and lantern-ships",
  "a continental rift valley filled with geothermal rivers and obsidian spires",
  "a storm-wracked northern headland guarding a warm sheltered bay",
  "a fractured ring of atolls enclosing a bioluminescent abyssal trench",
  "a high alpine saddle where three empires meet at a fortified bridge-city",
];

const CHAOS_ERA_MOTIFS = [
  "Late Bronze Age maritime league",
  "High Medieval feudal succession crisis",
  "Classical antiquity senate & colonial provinces",
  "Age of Sail privateer republics and spice charts",
  "Post-cataclysmic sundered continents with arcane fallout",
  "Frostbound jarldoms and rune-carved watch-keeps",
  "Sun-bleached caravan sultanates and astronomers' observatories",
  "Twilight gothic baronies and plague-walled river ports",
];

const CHAOS_PHONETIC_SEEDS = [
  "Use crisp consonants and uncommon vowel pairings (e.g., Vael-, Korr-, Ostra-, Thyr-, Bel-, Cael-).",
  "Favor sibilant maritime syllables and classical endings (-ia, -os, -ara, -en, -um, -is).",
  "Favor harsh northern or mountain cadence (Skar-, Hjal-, Durn-, Keld-, Vorn-, Grath-).",
  "Favor melodic flowing syllables with soft liquids (Lyr-, Elen-, Syl-, Auri-, Thal-, Miri-).",
  "Favor arid sun-kingdom cadence (Qar-, Zahr-, Khar-, Mar-, Sab-, Al-).",
  "Favor somber gothic heraldic compounds (Morn-, Vesp-, Noct-, Ash-, Rav-, Dorn-).",
];

const CARTOGRAPHER_SYSTEM_PROMPT = `You are a master fantasy cartographer and worldbuilder crafting original hand-inked parchment atlases and painted imperial maps.
CRITICAL ORIGINALITY RULE: Never use copyrighted franchise names (no Tolkien, Westeros, Azeroth, Tamriel, Faerun, etc.). Invent 100% original, evocative, varied place names.
Given a user's map description and chaos entropy directives, output ONLY a valid JSON object (no markdown fences, no commentary) matching this schema:
{
  "mapTitle": "ALL CAPS REALM TITLE",
  "mapSubtitle": "Short cartographer's inscription",
  "theme": "sovereign_atlas" | "world_of_wonder" | "iron_crown" | "chronicler_vellum" | "draftsman_ink" | "obsidian_folio",
  "culture": "mixed" | "medieval" | "roman" | "elven" | "dwarven" | "nordic" | "desert" | "gothic" | "celtic",
  "archetype": "crown_spine" | "sundered_continents" | "western_sea" | "shattered_isles" | "twin_realms" | "ring_sea",
  "seaLevel": 0.44,
  "oceanLabel": "THE SUNDERED SEA",
  "kingdomLabel": "THE NORTHERN MARCHES",
  "biomeBias": "temperate" | "frozen" | "desert" | "volcanic" | "swamp",
  "settlements": [
    { "name": "VALEPORT", "kind": "capital" | "castle" | "town" | "village" | "lighthouse" }
  ],
  "landmarks": [
    { "name": "ASHEN CRAG", "category": "mountains" | "ruins" | "factions" | "nautical", "keyword": "volcano" | "dragon" | "dwarven" | "stonecircle" | "ship" | "serpent" }
  ],
  "lore": "2-sentence atmospheric gazetteer summary of the realm."
}`;

function cryptoUint32() {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0];
  }
  return Math.floor(Math.random() * 2147483647);
}

export class AICartographerClient {
  constructor() {
    this.baseUrl = DEFAULT_LM_ENDPOINTS[0].url;
    this.model = "";
    this.models = [];
    this.params = { ...AI_PARAM_PRESETS.balanced };
    this.transactions = [];
    this.recentNames = [];
    this.useLocalProxy = window.location.protocol.startsWith("http") && window.location.hostname === "127.0.0.1";
  }

  get temperature() {
    return this.params.temperature;
  }

  set temperature(v) {
    this.params.temperature = Number(v);
  }

  applyPreset(presetKey) {
    if (AI_PARAM_PRESETS[presetKey]) {
      this.params = { ...AI_PARAM_PRESETS[presetKey] };
    }
    return this.params;
  }

  rememberNames(bp) {
    if (!bp) return;
    const batch = [
      bp.mapTitle,
      bp.oceanLabel,
      bp.kingdomLabel,
      ...(Array.isArray(bp.settlements) ? bp.settlements.map((s) => s.name) : []),
      ...(Array.isArray(bp.landmarks) ? bp.landmarks.map((l) => l.name) : []),
    ].filter(Boolean);
    for (const n of batch) {
      const clean = String(n).trim().toUpperCase();
      if (clean && !this.recentNames.includes(clean)) {
        this.recentNames.unshift(clean);
      }
    }
    if (this.recentNames.length > 28) this.recentNames.length = 28;
  }

  buildChaosInjection() {
    const seed = (cryptoUint32() % 9000000) + 100000;
    const rng = new SeededRNG(seed);
    const chaos = Math.max(0, Math.min(1, Number(this.params.chaosLevel ?? 0.65)));

    const lines = [`[ENTROPY SEED: ${seed} | CHAOS LEVEL: ${Math.round(chaos * 100)}%]`];
    if (chaos >= 0.25) {
      lines.push(`PHONETIC GUIDANCE: ${rng.pick(CHAOS_PHONETIC_SEEDS)}`);
    }
    if (chaos >= 0.5) {
      lines.push(`GEOGRAPHIC TWIST TO WEAVE IN: ${rng.pick(CHAOS_GEO_TWISTS)}.`);
    }
    if (chaos >= 0.75) {
      lines.push(`HISTORICAL/CULTURAL ERA FLAVOR: ${rng.pick(CHAOS_ERA_MOTIFS)}.`);
      const bonusThemes = ["sovereign_atlas", "world_of_wonder", "iron_crown", "chronicler_vellum", "draftsman_ink", "obsidian_folio"];
      lines.push(`SURPRISE VARIATION: Surprise the user with fresh, non-cliche naming and consider "${rng.pick(bonusThemes)}" if the brief does not specify a visual style.`);
    }
    if (this.recentNames.length) {
      lines.push(`STRICT ANTI-REPEAT BANLIST (DO NOT REUSE ANY OF THESE): ${this.recentNames.slice(0, 18).join(", ")}.`);
    }
    return { seed, directive: lines.join("\n") };
  }

  recordTransaction(entry) {
    const now = new Date();
    const ts = now.toTimeString().slice(0, 8);
    this.transactions.unshift({ timestamp: ts, ...entry });
    if (this.transactions.length > 40) this.transactions.pop();
  }

  static pickBestModel(models = []) {
    const chatModels = models.filter((id) => {
      const low = id.toLowerCase();
      return !/(embed|rerank|whisper|tts|clip|vision-only|bge-|e5-)/.test(low);
    });
    const pool = chatModels.length ? chatModels : models;
    if (!pool.length) return "";

    const scoreModel = (id) => {
      const low = id.toLowerCase();
      let score = 0;
      if (/qwen3|qwen2\.5|gemma-4|gemma-3|llama-3\.3|llama-3\.2|llama-3\.1|mistral-small|mistral-large|deepseek-r1|deepseek-v3|phi-4|command-r|nemotron/.test(low)) score += 35;
      if (/instruct|chat|-it\b/.test(low)) score += 15;
      const sizeMatch = low.match(/(\d+(?:\.\d+)?)\s*b\b/);
      if (sizeMatch) {
        const b = parseFloat(sizeMatch[1]);
        if (b >= 12 && b <= 35) score += 25;
        else if (b >= 7 && b < 12) score += 18;
        else if (b > 35 && b <= 75) score += 14;
        else if (b >= 3 && b < 7) score += 8;
        else score += 4;
      }
      if (/coder|code/.test(low)) score -= 6;
      return score;
    };

    return [...pool].sort((a, b) => scoreModel(b) - scoreModel(a))[0];
  }

  async probeOne(url, timeoutMs = 750) {
    const clean = String(url || "").replace(/\/+$/, "");
    if (!clean) return null;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeoutMs);
    try {
      let models = [];
      if (this.useLocalProxy) {
        const resp = await fetch(`/api/lm/models?base_url=${encodeURIComponent(clean)}`, { signal: ctl.signal });
        const data = await resp.json();
        if (data.ok && Array.isArray(data.models)) models = data.models;
      } else {
        const resp = await fetch(`${clean}/models`, {
          signal: ctl.signal,
          headers: { Authorization: "Bearer lm-studio" },
        });
        if (resp.ok) {
          const raw = await resp.json();
          models = (raw.data || []).map((m) => m.id).filter(Boolean);
        }
      }
      return models.length ? { url: clean, models } : null;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  async autoConnectBest() {
    // P0-4 & P0-5: Probe cached endpoint + localhost in parallel with 750ms AbortController; LAN scan opt-in/saved!
    let saved = "";
    let lanOptIn = false;
    try {
      saved = localStorage.getItem("aethelgard_lm_endpoint") || "";
      lanOptIn = localStorage.getItem("aethelgard_lm_scan_lan") === "1";
    } catch { /* ignore */ }
    const candidates = [
      saved,
      "http://127.0.0.1:1234/v1",
      ...(lanOptIn ? ["http://192.168.4.152:1234/v1"] : []),
    ].filter(Boolean);
    const unique = [...new Set(candidates)];
    const settled = await Promise.allSettled(unique.map((u) => this.probeOne(u, 750)));
    const hit = settled.find((r) => r.status === "fulfilled" && r.value)?.value || null;
    if (hit) {
      const best = AICartographerClient.pickBestModel(hit.models);
      this.baseUrl = hit.url;
      this.model = best;
      this.models = hit.models;
      try { localStorage.setItem("aethelgard_lm_endpoint", hit.url); } catch { /* ignore */ }
      this.recordTransaction({
        action: "Auto-Select Model",
        status: "OK",
        model: best,
        durationSec: "0.00",
        detail: `Auto-connected to ${hit.url} and selected "${best}" as best cartography model.`,
      });
      return { ok: true, endpoint: hit.url, model: best, models: hit.models };
    }
    return { ok: false, endpoint: this.baseUrl, model: "", models: [] };
  }

  async testConnection(baseUrl = this.baseUrl) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    const t0 = performance.now();
    try {
      let data;
      if (this.useLocalProxy) {
        const resp = await fetch(`/api/lm/models?base_url=${encodeURIComponent(this.baseUrl)}`);
        data = await resp.json();
        if (!data.ok) throw new Error(data.error || "Proxy error");
        this.models = data.models || [];
      } else {
        const resp = await fetch(`${this.baseUrl}/models`, {
          headers: { Authorization: "Bearer lm-studio" },
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const raw = await resp.json();
        this.models = (raw.data || []).map((m) => m.id).filter(Boolean);
      }

      if (this.models.length && !this.models.includes(this.model)) {
        this.model = AICartographerClient.pickBestModel(this.models) || this.models[0];
      }
      const dt = ((performance.now() - t0) / 1000).toFixed(2);
      this.recordTransaction({
        action: "Test Connection",
        status: "OK",
        model: this.model || this.models[0] || "(none)",
        durationSec: dt,
        detail: `Connected to ${this.baseUrl} (${this.models.length} model(s)).`,
      });
      return { ok: true, models: this.models, selected: this.model };
    } catch (err) {
      const dt = ((performance.now() - t0) / 1000).toFixed(2);
      this.recordTransaction({
        action: "Test Connection",
        status: "OFFLINE",
        model: "-",
        durationSec: dt,
        detail: `${err.message}. Local deterministic cartographer fallback remains ready.`,
      });
      return { ok: false, models: [], error: err.message };
    }
  }

  async generateBlueprint(userPrompt, onProgress = null) {
    const t0 = performance.now();
    const totalSteps = 5;
    const emit = (patch) => {
      if (typeof onProgress === "function") {
        onProgress({
          totalSteps,
          model: this.model || "Seeded Engine",
          elapsedSec: (performance.now() - t0) / 1000,
          ...patch,
        });
      }
    };

    const prompt = (userPrompt || "").trim() || "A sovereign coastal kingdom with ancient fortresses";
    const chaos = this.buildChaosInjection();

    emit({
      status: "RUNNING",
      step: 1,
      stage: `Preparing chaos seed #${chaos.seed} & verifying AI model...`,
      tokens: 0,
      tokPerSec: 0,
      chaosSeed: chaos.seed,
    });

    if (!this.model) {
      await this.autoConnectBest();
    }

    const messages = [
      { role: "system", content: CARTOGRAPHER_SYSTEM_PROMPT },
      { role: "user", content: `${prompt}\n\n${chaos.directive}` },
    ];

    try {
      const reqPayload = {
        base_url: this.baseUrl,
        model: this.model || "local-model",
        temperature: Number(this.params.temperature ?? 0.9),
        top_p: Number(this.params.top_p ?? 0.92),
        repeat_penalty: Number(this.params.repeat_penalty ?? 1.16),
        presence_penalty: Number(this.params.presence_penalty ?? 0.4),
        max_tokens: Number(this.params.max_tokens ?? 1100),
        seed: chaos.seed,
        stream: true,
        messages,
      };

      emit({
        status: "STREAMING",
        step: 2,
        stage: `Streaming cartographic blueprint from ${this.model || "LM Studio"}...`,
        tokens: 0,
        tokPerSec: 0,
        chaosSeed: chaos.seed,
      });

      const url = this.useLocalProxy ? "/api/lm/chat" : `${this.baseUrl}/chat/completions`;
      const headers = { "Content-Type": "application/json" };
      if (!this.useLocalProxy) headers.Authorization = "Bearer lm-studio";

      const resp = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(this.useLocalProxy ? reqPayload : { ...reqPayload, base_url: undefined }),
      });

      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

      const contentType = resp.headers.get("content-type") || "";
      let content = "";
      let tokenCount = 0;

      if (contentType.includes("text/event-stream") && resp.body) {
        const reader = resp.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";
        let lastUiTick = 0;
        const streamStart = performance.now();

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() || "";

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line.startsWith("data:")) continue;
            const dataStr = line.slice(5).trim();
            if (!dataStr || dataStr === "[DONE]") continue;
            try {
              const chunk = JSON.parse(dataStr);
              const delta = chunk.choices?.[0]?.delta?.content || "";
              if (delta) {
                content += delta;
                tokenCount += 1;
                const now = performance.now();
                if (now - lastUiTick > 90) {
                  lastUiTick = now;
                  const elapsed = Math.max(0.05, (now - streamStart) / 1000);
                  emit({
                    status: "STREAMING",
                    step: 2,
                    stage: `Receiving blueprint tokens (${tokenCount} tok)...`,
                    tokens: tokenCount,
                    tokPerSec: tokenCount / elapsed,
                    chaosSeed: chaos.seed,
                  });
                }
              }
            } catch {
              // ignore partial SSE comment/keepalive frames
            }
          }
        }
      } else {
        const data = await resp.json();
        if (data.ok === false) throw new Error(data.error || "LM proxy failed");
        content = data.content || data.choices?.[0]?.message?.content || "";
        tokenCount = data.usage?.completion_tokens || Math.max(1, Math.round(content.length / 4));
      }

      emit({
        status: "RUNNING",
        step: 3,
        stage: "Validating cartographic JSON & gazetteer...",
        tokens: tokenCount,
        tokPerSec: tokenCount / Math.max(0.1, (performance.now() - t0) / 1000),
        chaosSeed: chaos.seed,
      });

      const parsed = this.extractJSON(content);
      this.rememberNames(parsed);
      const dt = (performance.now() - t0) / 1000;
      const tps = tokenCount / Math.max(0.1, dt);

      this.recordTransaction({
        action: "AI Cartography",
        status: "OK",
        model: this.model || "LM Studio",
        durationSec: dt.toFixed(2),
        detail: `Generated "${parsed.mapTitle || "Realm"}" (${tokenCount} tok @ ${tps.toFixed(1)} tok/s, seed #${chaos.seed}).`,
      });

      return {
        source: "lm_studio",
        blueprint: parsed,
        metrics: { tokens: tokenCount, tokPerSec: tps, durationSec: dt, chaosSeed: chaos.seed },
      };
    } catch (err) {
      const dt = (performance.now() - t0) / 1000;
      const fb = this.deterministicFallback(prompt, chaos.seed);
      this.rememberNames(fb);

      emit({
        status: "FALLBACK",
        step: 3,
        stage: `LM Studio unavailable (${err.message.slice(0, 38)}); synthesizing locally...`,
        tokens: 0,
        tokPerSec: 0,
        model: "Seeded Engine",
        chaosSeed: chaos.seed,
      });

      this.recordTransaction({
        action: "Local Fallback",
        status: "FALLBACK",
        model: "Seeded Engine",
        durationSec: dt.toFixed(2),
        detail: `LM Studio unavailable (${err.message}); crafted "${fb.mapTitle}" locally (seed #${chaos.seed}).`,
      });
      return {
        source: "fallback",
        blueprint: fb,
        metrics: { tokens: 0, tokPerSec: 0, durationSec: dt, chaosSeed: chaos.seed },
      };
    }
  }

  extractJSON(text) {
    const cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start === -1 || end === -1) throw new Error("No JSON object in model reply");
    return JSON.parse(cleaned.slice(start, end + 1));
  }

  deterministicFallback(prompt, forcedSeed = null) {
    const low = prompt.toLowerCase();
    const isWonder = /wonder|maelstrom|twin painted|high fantasy|mmo|sundered/.test(low);
    const isIron = /iron crown|dark sea|black sea|high contrast|pale gold|crownlands|throne/.test(low);
    const isIsland = /island|archipelago|pirate|sea|strait|isles/.test(low);
    const isFrozen = /winter|north|ice|snow|frost|fjord|tundra|norse|viking|nordic/.test(low);
    const isDesert = /desert|dune|sand|sun|oasis|arid|sultan|spice|caravan/.test(low);
    const isVolcanic = /volcano|ash|fire|obsidian|ember|dragon|wyrm/.test(low);
    const isRoman = /roman|rome|latin|imperial|classical|antiquity|legion|mediterranean|senate/.test(low);
    const isElven = /elv|elf|sylvan|fae|fey|star|canopy|glade/.test(low);
    const isDwarven = /dwarf|dwarv|forge|rune|delve|mine|mountain hold|anvil/.test(low);
    const isGothic = /dark|folio|night|cursed|shadow|undead|gothic|vampire|crypt|barony/.test(low);
    const isVellum = /vellum|chronicler|parchment|ink|antique|chronicle/.test(low);

    const seed = forcedSeed || (cryptoUint32() % 899999) + 10000;
    const rng = new SeededRNG(seed);
    const chaos = Number(this.params.chaosLevel ?? 0.65);

    const allCultures = ["medieval", "roman", "elven", "dwarven", "nordic", "celtic", "desert", "gothic"];
    const culture = isRoman
      ? "roman"
      : isElven
        ? "elven"
        : isDwarven
          ? "dwarven"
          : isFrozen
            ? "nordic"
            : isDesert
              ? "desert"
              : isGothic
                ? "gothic"
                : chaos > 0.7
                  ? rng.pick(allCultures)
                  : "medieval";

    const forge = new GazetteerForge(seed, culture);
    const allThemes = ["sovereign_atlas", "world_of_wonder", "iron_crown", "chronicler_vellum", "draftsman_ink", "obsidian_folio"];
    const allArch = ["crown_spine", "sundered_continents", "western_sea", "shattered_isles", "twin_realms", "ring_sea"];

    return {
      mapTitle: forge.realmTitle(),
      mapSubtitle: forge.subtitle(),
      theme: isWonder
        ? "world_of_wonder"
        : isIron
          ? "iron_crown"
          : isGothic
            ? "obsidian_folio"
            : isVellum || isElven
              ? "chronicler_vellum"
              : chaos > 0.75
                ? rng.pick(allThemes)
                : "sovereign_atlas",
      culture: isWonder ? "mixed" : culture,
      archetype: isWonder
        ? "sundered_continents"
        : isIsland
          ? "shattered_isles"
          : isRoman
            ? "ring_sea"
            : isElven
              ? "western_sea"
              : chaos > 0.6
                ? rng.pick(allArch)
                : "crown_spine",
      seaLevel: isIsland ? 0.52 : 0.42 + rng.next() * 0.08,
      oceanLabel: forge.oceanLabel(0.4),
      kingdomLabel: forge.kingdomLabel(0.3),
      biomeBias: isFrozen ? "frozen" : isDesert ? "desert" : isVolcanic ? "volcanic" : isGothic ? "swamp" : "temperate",
      settlements: [
        { name: forge.settlementName({ yNorm: 0.25 }), kind: "capital" },
        { name: forge.settlementName({ yNorm: 0.40 }), kind: "castle" },
        { name: forge.settlementName({ yNorm: 0.55 }), kind: "town" },
        { name: forge.settlementName({ yNorm: 0.65 }), kind: "village" },
        { name: forge.settlementName({ yNorm: 0.78 }), kind: "lighthouse" },
      ],
      landmarks: [
        { name: forge.mountainRangeLabel(0.35), category: "mountains", keyword: isVolcanic ? "volcano" : "alpine" },
        { name: forge.settlementName({ yNorm: 0.5 }) + " RUINS", category: "ruins", keyword: "stonecircle" },
        { name: forge.settlementName({ yNorm: 0.4 }) + " GATE", category: "factions", keyword: isDwarven ? "dwarven" : "spire" },
      ],
      lore: `Crafted with ${culture.toUpperCase()} gazetteer (seed #${seed}) from brief: "${prompt.slice(0, 110)}".`,
    };
  }
}

export function applyBlueprintToEngine(engine, bp, onStage = null) {
  const seed = (cryptoUint32() % 899999) + 10000;
  const rng = new SeededRNG(seed);

  if (typeof onStage === "function") onStage(4, "Sculpting continents, biomes & settlements...");

  if (bp.theme) engine.setTheme(bp.theme);
  engine.mapTitle = (bp.mapTitle || "UNTITLED REALM").toUpperCase();
  engine.mapSubtitle = bp.mapSubtitle || "Royal Cartographic Survey";

  engine.generateWorld({
    seed,
    archetype: bp.archetype || "crown_spine",
    culture: bp.culture || "mixed",
    seaLevel: typeof bp.seaLevel === "number" ? Math.max(0.32, Math.min(0.62, bp.seaLevel)) : 0.46,
    autoPopulate: true,
  });

  // Apply biome tint bias if requested
  if (bp.biomeBias && bp.biomeBias !== "temperate") {
    const colorMap = {
      frozen: "rgba(232, 242, 248, 0.34)",
      desert: "rgba(222, 186, 118, 0.34)",
      volcanic: "rgba(72, 60, 56, 0.36)",
      swamp: "rgba(86, 110, 74, 0.34)",
    };
    const tint = colorMap[bp.biomeBias];
    if (tint) {
      engine.biomeCtx.save();
      engine.biomeCtx.fillStyle = tint;
      engine.biomeCtx.fillRect(0, 0, engine.mapW, engine.mapH);
      engine.biomeCtx.restore();
    }
  }

  // Override ocean & kingdom labels with AI names
  const oceanLb = engine.labels.find((l) => l.style === "ocean");
  if (oceanLb && bp.oceanLabel) oceanLb.text = bp.oceanLabel.toUpperCase();
  const kingLb = engine.labels.find((l) => l.style === "kingdom");
  if (kingLb && bp.kingdomLabel) kingLb.text = bp.kingdomLabel.toUpperCase();

  // Rename generated cities from AI blueprint
  if (Array.isArray(bp.settlements) && bp.settlements.length) {
    const cityLabels = engine.labels.filter((l) => l.style === "city");
    bp.settlements.forEach((s, i) => {
      if (cityLabels[i] && s.name) {
        cityLabels[i].text = s.name.toUpperCase();
      }
    });
  }

  // Place extra AI landmarks
  if (Array.isArray(bp.landmarks)) {
    for (const lm of bp.landmarks) {
      const kw = (lm.keyword || "").toLowerCase();
      const match =
        STAMP_CATALOG.find((s) => s.tags.includes(kw)) ||
        STAMP_CATALOG.find((s) => s.category === lm.category);
      if (!match) continue;
      for (let tries = 0; tries < 80; tries++) {
        const x = rng.range(180, engine.mapW - 180);
        const y = rng.range(180, engine.mapH - 180);
        const h = engine.sampleHeight(x, y);
        const ok = match.category === "nautical" ? h < engine.seaLevel - 0.1 : h > engine.seaLevel + 0.06;
        if (ok) {
          engine.stamps.push({
            id: `ai_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            stampId: match.id,
            x,
            y,
            scale: 0.86,
            rotation: 0,
            flipX: false,
            opacity: match.category === "nautical" ? 0.76 : 1,
          });
          if (lm.name) {
            engine.labels.push({
              id: `ailb_${Math.random().toString(36).slice(2, 6)}`,
              text: lm.name.toUpperCase(),
              x,
              y: y + 36,
              style: "region",
              size: 13,
              curve: 0,
              rotation: 0,
            });
          }
          break;
        }
      }
    }
  }

  if (typeof onStage === "function") onStage(5, "Rendering illuminated atlas & committing history...");
  engine.pushHistory();
  engine.render();
}
