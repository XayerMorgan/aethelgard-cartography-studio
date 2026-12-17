import { applyBlueprintToEngine } from "./ai_hook.js";
import { CartographyEngine, MAP_THEMES } from "./engine.js";
import { GazetteerForge, cryptoSeed } from "./namegen.js";
import { onPaintedSpritesReady } from "./stamps.js";

const layouts = {
  procedural: "wgArchetype", city: "cityPlanSelect", village: "villagePlanSelect",
  dungeon: "dungeonPlanSelect", interior: "interiorPlanSelect", camp: "campPlanSelect",
};
const get = id => document.getElementById(id);
const show = (id, visible) => get(id).classList.toggle("hidden", !visible);
const copyOptions = (src, dest) => {
  const items = [...get(src).options].map(o => new Option(o.textContent.replace(/^[^\p{L}\p{N}]+/u, ""), o.value));
  get(dest).replaceChildren(...items);
};

export function swatchColors(theme) {
  return [theme.seaDeep, theme.seaShallow, theme.parchmentBase, theme.landHigh, theme.accent]
    .map(color => Array.isArray(color) ? "rgb(" + color.join(",") + ")" : color);
}

export function initWizard({engine, client, readProvider, commit}) {
  const modal = get("startupModal"), layout = get("wizLayout"), theme = get("wizTheme");
  const culture = get("wizCulture"), title = get("wizTitle"), subtitle = get("wizSub");
  let step, origin = "", kind = "", draft, seed, pending, revision = 0, hasEditor = false;
  const isBlank = () => origin.startsWith("blank_");
  const forge = () => new GazetteerForge(cryptoSeed(), culture.value);
  const nav = [...modal.querySelectorAll("[data-step]")];
  const tips = [
    "Choose a picture to preview a generated map. For a clean sheet, choose blank land or sea. Open project restores a saved .fmap.json file.",
    "Try a palette, change the plan or roll a new layout. Create map opens this preview in the editor. Continue lets you name it first.",
    "Edit the title and individual labels directly. AI suggestions are optional. For world maps, Redesign world can also suggest terrain, a palette and landmarks.",
  ];
  copyOptions("themeSelect", "wizTheme");
  copyOptions("dungeonWallStyleSelect", "wizDungeonStyle");
  for (const option of theme.options) {
    const button = document.createElement("button");
    button.title = option.textContent;
    button.setAttribute("aria-label", button.title);
    button.dataset.theme = option.value;
    const colors = swatchColors(MAP_THEMES[option.value]);
    button.style.background = "linear-gradient(115deg," + colors.map((c,i) => c + " " + i*20 + "% " + (i+1)*20 + "%").join(",") + ")";
    button.onclick = () => { theme.value = option.value; theme.onchange(); };
    get("wizSwatches").append(button);
  }

  function syncPalette() {
    for (const b of get("wizSwatches").children) b.setAttribute("aria-pressed", String(b.dataset.theme === theme.value));
  }

  function describePreview() {
    get("previewMeta").textContent = isBlank() ? "Empty canvas" : draft.stamps.length + " objects · " + draft.labels.length + " labels";
    get("previewStatus").textContent = origin === "dungeon" ? draft.labels.length + " rooms" :
      origin === "procedural" ? Math.round(100 * draft.heightmap.reduce((sum, h) => sum + Number(h >= draft.seaLevel), 0) / draft.heightmap.length) + "% land" : "";
  }

  function decorate() {
    const checked = get("wizDecor").checked;
    Object.assign(draft.settings, {showFrame: checked, showCompass: checked, showScaleBar: checked,
      showRhumbLines: checked && draft.studioMode === "world" && !isBlank()});
  }

  function displayNames() {
    title.value = draft.mapTitle;
    subtitle.value = draft.mapSubtitle;
    show("labelEditor", draft.labels.length);
    get("placeNames").replaceChildren(...draft.labels.map((label, i) => {
      const row = document.createElement("div"), input = document.createElement("input"), roll = document.createElement("button");
      row.className = "field-row";
      input.type = "text";
      input.setAttribute("aria-label", "Label " + (i + 1) + " · " + label.style);
      input.value = label.text.replace(/\n/g, " ");
      input.oninput = () => { label.text = input.value; revision++; draft.render(); };
      roll.className = "btn";
      roll.title = "Suggest another name";
      roll.textContent = "⟳";
      roll.onclick = () => {
        label.text = newName(forge(), label, i);
        input.value = label.text.replace(/\n/g, " ");
        revision++;
        draft.render();
      };
      row.append(input, roll);
      return row;
    }));
  }

  function newName(f, label, i) {
    if (origin === "dungeon") return draft.wrapMapLabel((i+1) + ". " + f.dungeonRoomName(i), 17);
    if (origin === "city") return i < 4 ? f.cityWardName(i) : f.cityEstablishmentName(i);
    if (label.style === "ocean") return f.oceanLabel();
    if (label.style === "kingdom") return f.kingdomLabel();
    if (label.style === "region") return i % 2 ? f.mountainRangeLabel() : f.forestLabel();
    return f.settlementName();
  }

  function newTitle(f) {
    if (origin === "dungeon") return f.dungeonTitle();
    if (origin === "city") return f.cityTitle();
    if (origin === "village") return "Village of " + f.settlementName();
    if (origin === "camp") return f.settlementName() + " Camp";
    if (origin === "interior") return f.cityEstablishmentName();
    return f.realmTitle();
  }

  function generate() {
    clearTimeout(pending);
    pending = null;
    get("wizardError").textContent = "";
    try {
      // Each preview is a working map. Creating it promotes the very same
      // layers and entities, including any edits made on the naming page.
      if (!draft) {
        const canvas = get("previewMap").cloneNode(false);
        get("previewMap").replaceWith(canvas);
        draft = new CartographyEngine(canvas);
        draft.camera.zoom = canvas.width / draft.mapW;
      }
      draft.themeId = theme.value;
      draft.dirtyParchment = true;
      draft.history = [];
      draft.historyIndex = -1;
      const opts = {seed, culture: culture.value, plan: layout.value};
      if (isBlank()) {
        draft.createBlankSlate({mode: origin === "blank_sea" ? "sea" : "land", title:"Untitled map", subtitle:""});
      } else if (origin === "dungeon") {
        draft.generateDungeon({...opts, wallStyle:get("wizDungeonStyle").value, roomCount:+get("wizDungeonRooms").value,
          publicSpaces:+get("wizDungeonPublic").value});
      } else if (origin === "city") draft.generateCity(opts);
      else if (origin === "village") draft.generateVillage(opts);
      else if (origin === "interior") draft.generateInterior(opts);
      else if (origin === "camp") draft.generateWildernessCamp(opts);
      else {
        const gaz = forge().generatePreviewBatch(10);
        draft.mapTitle = origin === "sample" ? "THE REALMS OF VALDREN" : gaz.title;
        draft.mapSubtitle = origin === "sample" ? "Charted by the Royal Cartographers’ Guild" : gaz.subtitle;
        draft.generateWorld({...opts, archetype:layout.value, seaLevel:+get("wizSea").value, customGazetteer:gaz});
      }
      decorate();
      draft.render();
      describePreview();
      displayNames();
    } catch (error) {
      draft = null;
      console.error(error);
      get("wizardError").textContent = "This layout could not be drawn. Try another layout or return to map types.";
      get("previewStatus").textContent = "Preview unavailable";
    }
    for (const id of ["btnWizEngage","btnWizNext"]) get(id).disabled = !draft;
    nav[2].disabled = !draft;
  }

  function queuePreview(delay = 70) {
    revision++;
    clearTimeout(pending);
    get("previewStatus").textContent = "Drawing…";
    for (const id of ["btnWizEngage","btnWizNext"]) get(id).disabled = true;
    nav[2].disabled = true;
    pending = setTimeout(generate, delay);
  }

  function go(next) {
    step = next;
    revision++;
    if (step === 1) clearTimeout(pending);
    get("wizardTitle").textContent = ["What will you map?", "Design your " + kind, "Name your map"][step - 1];
    get("wizardSubtitle").textContent = [
      "Choose a starting point. Build entirely offline or add AI later.",
      isBlank() ? "Choose a palette for the canvas. Turn on the frame to display your title."
        : "Adjust the preview, then create your map or continue to edit names.",
      "Keep the suggested names or make them your own. You can edit them again in the studio.",
    ][step - 1];
    get("wizCharlieText").textContent = tips[step-1];
    get("wizardError").textContent = "";
    get("nameResult").textContent = "";
    get("suggestNames").disabled = get("suggestWorld").disabled = false;
    show("suggestWorld", origin === "procedural");
    for (const b of nav) {
      b.disabled = +b.dataset.step > 1 && (step === 1 || (+b.dataset.step === 3 && (!draft || pending != null)));
      if (+b.dataset.step === step) b.setAttribute("aria-current","step");
      else b.removeAttribute("aria-current");
    }
    show("mapTypes", step === 1);
    show("designDesk", step !== 1);
    show("wizardActions", step !== 1);
    show("layoutFields", step === 2);
    show("nameFields", step === 3);
    show("btnWizNext", step === 2);
    show("shuffleMap", step === 2 && !isBlank() && origin !== "sample");
    get(step === 3 ? "providerSlot" : "providerHome").append(get("providerForm"));
    modal.querySelector(".wizard-body").scrollTop = 0;
    modal.querySelector(".design-controls").scrollTop = 0;
    get("wizardTitle").focus({preventScroll:true});
  }

  modal.querySelectorAll("[data-origin]").forEach(button => {
    button.onclick = () => {
      origin = button.dataset.origin;
      kind = (button.querySelector("strong") || button).textContent.trim().toLowerCase();
      if (origin === "camp") kind = "wilderness camp";
      const src = layouts[origin] || "wgArchetype";
      copyOptions(src, "wizLayout");
      seed = origin === "sample" ? 4207 : cryptoSeed();
      draft = null;
      get("labelEditor").open = get("aiOptions").open = false;
      get("wizDecor").checked = !isBlank();
      show("layoutField", layouts[origin]);
      show("seaField", origin === "procedural");
      show("dungeonFields", origin === "dungeon");
      show("paletteField", origin !== "dungeon");
      show("cultureField", !isBlank());
      if (origin === "sample") get("wizSea").value = 0.46;
      get("valWizSea").textContent = Math.round(100 * get("wizSea").value) + "%";
      go(2);
      syncPalette();
      queuePreview(0);
    };
  });
  for (const b of nav) b.onclick = () => go(+b.dataset.step);
  for (const id of ["wizSea","wizDungeonRooms","wizDungeonPublic"]) {
    get(id).oninput = e => {
      get("valW" + id.slice(1)).textContent = id === "wizSea" ? Math.round(100 * e.target.value) + "%" : e.target.value;
      queuePreview(140);
    };
  }
  layout.onchange = get("wizDungeonStyle").onchange = () => queuePreview();
  theme.onchange = () => { syncPalette(); draft?.setTheme(theme.value); };
  get("wizDecor").onchange = () => { if (draft) { decorate(); draft.render(); } };
  get("shuffleMap").onclick = () => { seed = cryptoSeed(); queuePreview(); };
  title.oninput = subtitle.oninput = () => {
    revision++;
    draft.mapTitle = title.value;
    draft.mapSubtitle = subtitle.value;
    draft.render();
  };
  culture.onchange = () => {
    revision++;
    const f = forge();
    draft.culture = culture.value;
    draft.mapTitle = newTitle(f);
    draft.mapSubtitle = f.subtitle();
    draft.labels.forEach((l,i) => { l.text = newName(f,l,i); });
    displayNames();
    draft.render();
  };
  get("btnWizRollTitle").onclick = () => { title.value = newTitle(forge()); title.oninput(); };
  get("suggestWorld").onclick = async () => {
    const token = ++revision, msg = get("nameResult");
    get("suggestWorld").disabled = get("suggestNames").disabled = true;
    try {
      const config = readProvider();
      const result = await client.generateBlueprint(config, get("wizPrompt").value, progress => {
        if (token === revision) msg.textContent = progress.stage;
      });
      if (token !== revision) return;
      if (result.source !== "provider") {
        msg.textContent = "Could not generate a world with this model. Your preview is unchanged. Check the connection or continue offline.";
        return;
      }
      const bp = result.blueprint;
      if (![...layout.options].some(o => o.value === bp.archetype)) bp.archetype = layout.value;
      if (![...culture.options].some(o => o.value === bp.culture)) bp.culture = culture.value;
      applyBlueprintToEngine(draft, bp);
      theme.value = draft.themeId;
      seed = draft.seed;
      layout.value = draft.archetype;
      culture.value = draft.culture;
      get("wizSea").value = draft.seaLevel;
      get("valWizSea").textContent = Math.round(100 * draft.seaLevel) + "%";
      syncPalette();
      displayNames();
      describePreview();
      msg.textContent = "World updated. Review the map before creating it.";
    } catch (err) {
      if (token === revision) msg.textContent = err.message;
    } finally {
      get("suggestWorld").disabled = get("suggestNames").disabled = false;
    }
  };
  get("suggestNames").onclick = async () => {
    const token = ++revision, msg = get("nameResult"), btn = get("suggestNames");
    get("suggestWorld").disabled = btn.disabled = true;
    msg.textContent = "Requesting names…";
    try {
      const labels = draft.labels.slice(0, 40);
      const suggestion = await client.suggestNames(readProvider(), kind, culture.value,
        labels.map(l => origin === "dungeon" ? "room" : l.style), get("wizPrompt").value);
      if (token !== revision) return;
      draft.mapTitle = suggestion.title.slice(0,90);
      if (typeof suggestion.subtitle === "string") draft.mapSubtitle = suggestion.subtitle.slice(0,160);
      labels.forEach((l,i) => {
        const name = suggestion.names[i];
        if (typeof name !== "string" || !name.trim()) return;
        l.text = origin === "dungeon" ? draft.wrapMapLabel((i+1) + ". " + name.slice(0,40),17) : name.slice(0,60);
      });
      displayNames();
      draft.render();
      msg.textContent = "Suggestions applied to the preview.";
    } catch (err) {
      if (token === revision) msg.textContent = err.message + " You can still create the map offline.";
    } finally {
      get("suggestWorld").disabled = btn.disabled = false;
      if (token !== revision && msg.textContent === "Requesting names…") msg.textContent = "";
    }
  };

  function close() {
    revision++;
    clearTimeout(pending);
    get("providerHome").append(get("providerForm"));
    modal.close();
    draft = null;
    hasEditor = true;
  }
  function open() {
    theme.value = engine.themeId;
    culture.value = engine.culture;
    show("wizCharlieBanner",false);
    get("btnCloseStartup").firstChild.textContent = hasEditor ? "Return to editor " : "Go to editor ";
    if (modal.open) modal.close();
    modal.showModal();
    go(1);
  }
  onPaintedSpritesReady(() => { if (draft && step !== 1) draft.render(); });
  modal.oncancel = e => { e.preventDefault(); close(); };
  get("btnWizBack").onclick = () => go(step - 1);
  get("btnWizNext").onclick = () => go(3);
  get("btnCloseStartup").onclick = close;
  get("btnNewRealm").onclick = open;
  get("btnOpenFolio").onclick = () => get("fileLoadJson").click();
  get("btnWizCharlie").onclick = () => get("wizCharlieBanner").classList.toggle("hidden");
  get("btnWizEngage").onclick = () => {
    if (!draft) return;
    const ready = draft;
    const newTab = hasEditor;
    close();
    commit(ready, origin, newTab);
  };
  open();
  return {close, needsTab: () => hasEditor};
}
