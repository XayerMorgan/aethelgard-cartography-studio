/* ============================================================================
   Aethelgard Cartography Studio — Local-First AI Cartographer Hook
   Mirrors Neverwinter DM Tools (LM Studio LAN/Localhost + Transaction Log)
   ============================================================================ */

import { STAMP_CATALOG } from "./stamps.js";
import { SeededRNG } from "./noise.js";
import { GazetteerForge } from "./namegen.js";

export const DEFAULT_LM_ENDPOINTS = [
  { label: "LAN LM Studio (192.168.4.152)", url: "http://192.168.4.152:1234/v1" },
  { label: "Localhost LM Studio (127.0.0.1)", url: "http://127.0.0.1:1234/v1" },
];

const CARTOGRAPHER_SYSTEM_PROMPT = `You are a master fantasy cartographer and worldbuilder crafting hand-inked parchment atlases and painted imperial maps.
Given a user's map description, output ONLY a valid JSON object (no markdown fences, no commentary) matching this schema:
{
  "mapTitle": "ALL CAPS REALM TITLE",
  "mapSubtitle": "Short cartographer's inscription",
  "theme": "sovereign_atlas" | "world_of_wonder" | "chronicler_vellum" | "draftsman_ink" | "obsidian_folio",
  "culture": "mixed" | "medieval" | "roman" | "elven" | "dwarven" | "nordic" | "desert" | "gothic",
  "archetype": "crown_spine" | "sundered_continents" | "western_sea" | "shattered_isles" | "twin_realms" | "ring_sea",
  "seaLevel": 0.44,
  "oceanLabel": "THE SUNDERED SEA",
  "kingdomLabel": "THE NORTHERN MARCHES",
  "biomeBias": "temperate" | "frozen" | "desert" | "volcanic" | "swamp",
  "settlements": [
    { "name": "FROSTHOLD", "kind": "capital" | "castle" | "town" | "village" | "lighthouse" }
  ],
  "landmarks": [
    { "name": "WYRM'S CRAG", "category": "mountains" | "ruins" | "factions" | "nautical", "keyword": "volcano" | "dragon" | "dwarven" | "stonecircle" | "ship" | "serpent" }
  ],
  "lore": "2-sentence atmospheric gazetteer summary of the realm."
}`;

export class AICartographerClient {
  constructor() {
    this.baseUrl = DEFAULT_LM_ENDPOINTS[0].url;
    this.model = "";
    this.models = [];
    this.temperature = 0.65;
    this.transactions = [];
    this.useLocalProxy = window.location.protocol.startsWith("http") && window.location.hostname === "127.0.0.1";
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
      // Sweet spot for fast, creative JSON worldbuilding (12B–35B highest, 7B–11B second, 70B+ third, 1B–4B lowest)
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

  async autoConnectBest() {
    for (const ep of DEFAULT_LM_ENDPOINTS) {
      const res = await this.testConnection(ep.url);
      if (res.ok && res.models.length) {
        const best = AICartographerClient.pickBestModel(res.models);
        this.model = best;
        this.recordTransaction({
          action: "Auto-Select Model",
          status: "OK",
          model: best,
          durationSec: "0.00",
          detail: `Auto-connected to ${ep.label} and selected "${best}" as best cartography model.`,
        });
        return { ok: true, endpoint: ep.url, model: best, models: res.models };
      }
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
        this.model = this.models[0];
      }
      const dt = ((performance.now() - t0) / 1000).toFixed(2);
      this.recordTransaction({
        action: "Test Connection",
        status: "OK",
        model: this.models.slice(0, 2).join(", ") || "(none)",
        durationSec: dt,
        detail: `Connected to ${this.baseUrl} (${this.models.length} model(s)).`,
      });
      return { ok: true, models: this.models };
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

  async generateBlueprint(userPrompt) {
    const t0 = performance.now();
    const prompt = (userPrompt || "").trim();
    if (!prompt) return { source: "fallback", blueprint: this.deterministicFallback("A sovereign coastal kingdom") };

    // Try LM Studio if a model is selected or reachable
    try {
      const payload = {
        base_url: this.baseUrl,
        model: this.model || undefined,
        temperature: this.temperature,
        max_tokens: 900,
        messages: [
          { role: "system", content: CARTOGRAPHER_SYSTEM_PROMPT },
          { role: "user", content: prompt },
        ],
      };

      let content = "";
      let usage = {};

      if (this.useLocalProxy) {
        const resp = await fetch("/api/lm/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await resp.json();
        if (!data.ok) throw new Error(data.error || "LM proxy failed");
        content = data.content || "";
        usage = data.usage || {};
      } else {
        const resp = await fetch(`${this.baseUrl}/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer lm-studio",
          },
          body: JSON.stringify({
            model: this.model || "local-model",
            temperature: this.temperature,
            max_tokens: 900,
            messages: payload.messages,
          }),
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const raw = await resp.json();
        content = raw.choices?.[0]?.message?.content || "";
        usage = raw.usage || {};
      }

      const parsed = this.extractJSON(content);
      const dt = ((performance.now() - t0) / 1000).toFixed(2);
      const tps = usage.completion_tokens ? (usage.completion_tokens / Math.max(0.1, Number(dt))).toFixed(1) : "-";
      this.recordTransaction({
        action: "AI Cartography",
        status: "OK",
        model: this.model || "LM Studio",
        durationSec: dt,
        detail: `Generated "${parsed.mapTitle || "Realm"}" (${tps} tok/s).`,
      });
      return { source: "lm_studio", blueprint: parsed };
    } catch (err) {
      const dt = ((performance.now() - t0) / 1000).toFixed(2);
      const fb = this.deterministicFallback(prompt);
      this.recordTransaction({
        action: "Local Fallback",
        status: "FALLBACK",
        model: "Seeded Engine",
        durationSec: dt,
        detail: `LM Studio unavailable (${err.message}); crafted "${fb.mapTitle}" locally.`,
      });
      return { source: "fallback", blueprint: fb };
    }
  }

  extractJSON(text) {
    const cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start === -1 || end === -1) throw new Error("No JSON object in model reply");
    return JSON.parse(cleaned.slice(start, end + 1));
  }

  deterministicFallback(prompt) {
    const low = prompt.toLowerCase();
    const isWonder = /wonder|maelstrom|twin painted|high fantasy|mmo|sundered/.test(low);
    const isIsland = /island|archipelago|pirate|sea|strait|isles/.test(low);
    const isFrozen = /winter|north|ice|snow|frost|fjord|tundra|norse|viking|nordic/.test(low);
    const isDesert = /desert|dune|sand|sun|oasis|arid|sultan|spice|caravan/.test(low);
    const isVolcanic = /volcano|ash|fire|obsidian|ember|dragon|wyrm/.test(low);
    const isRoman = /roman|rome|latin|imperial|classical|antiquity|legion|mediterranean|senate/.test(low);
    const isElven = /elv|elf|sylvan|fae|fey|star|canopy|glade/.test(low);
    const isDwarven = /dwarf|dwarv|forge|rune|delve|mine|mountain hold|anvil/.test(low);
    const isGothic = /dark|folio|night|cursed|shadow|undead|gothic|vampire|crypt|barony/.test(low);
    const isVellum = /vellum|chronicler|parchment|ink|antique|chronicle/.test(low);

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
                : "medieval";

    const seed = Math.floor(Math.random() * 899999) + 10000;
    const forge = new GazetteerForge(seed, culture);

    return {
      mapTitle: forge.realmTitle(),
      mapSubtitle: forge.subtitle(),
      theme: isWonder ? "world_of_wonder" : isGothic ? "obsidian_folio" : isVellum || isElven ? "chronicler_vellum" : "sovereign_atlas",
      culture: isWonder ? "mixed" : culture,
      archetype: isWonder ? "sundered_continents" : isIsland ? "shattered_isles" : isRoman ? "ring_sea" : isElven ? "western_sea" : "crown_spine",
      seaLevel: isIsland ? 0.52 : 0.45,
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
      lore: `Generated using ${culture.toUpperCase()} gazetteer from brief: "${prompt.slice(0, 110)}".`,
    };
  }
}

export function applyBlueprintToEngine(engine, bp) {
  const seed = Math.floor(Math.random() * 89999) + 10000;
  const rng = new SeededRNG(seed);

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
      // Find valid land (or sea for nautical) spot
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
            opacity: 1,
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

  engine.pushHistory();
  engine.render();
}
