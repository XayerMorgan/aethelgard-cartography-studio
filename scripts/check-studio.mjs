// Run with a current Node release. Exercise map generation without a display,
// a live provider, a network connection or canvas dependencies.
import assert from "node:assert/strict";
import fs from "node:fs";
import { CartographyEngine, MAP_THEMES } from "../js/engine.js";
import { getStampSprite, PAINTED_SPRITE_ASSETS, STAMP_BY_ID, STAMP_CATALOG } from "../js/stamps.js";
import { AICartographerClient } from "../js/ai_hook.js";
import { connection, chatPayload, request } from "../js/provider.js";
import { buildRelief } from "../js/relief.js";
import { exportUniversalVTT, exportBlenderScript, exportWavefrontOBJ, build3DVisualizationPrompt } from "../js/exporters.js";
import { swatchColors } from "../js/wizard.js";

const root = new URL("../",import.meta.url);
const html = fs.readFileSync(new URL("index.html",root),"utf8");
const options = id => [...html.split('id="'+id+'"')[1].split("</select>")[0].matchAll(/<option value="([^"]+)"/g)].map(m=>m[1]);
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(ids.length,new Set(ids).size);
for (const f of ["wizard", "provider", "app"]) {
  const source = fs.readFileSync(new URL("js/"+f+".js",root),"utf8");
  for (const [,id] of source.matchAll(/\b(?:get|el)\("([\w-]+)"\)/g)) assert(ids.includes(id),id);
}
const ctx = new Proxy({
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
  createRadialGradient:()=>ctx, createLinearGradient:()=>ctx, createPattern:()=>ctx,
  measureText:t=>({width:String(t).length*7}),
}, {get:(t,k)=>t[k]??(()=>{})});
globalThis.Image = class { complete=true; naturalWidth=200; naturalHeight=180 };
globalThis.document = {createElement:()=>({getContext:()=>ctx,toDataURL:()=>"data:image/png;base64,AAA", click(){}})};
let download;
URL.createObjectURL = blob => {download=blob; return "blob:test";};
const map = new CartographyEngine(document.createElement());
for (const asset of Object.values(PAINTED_SPRITE_ASSETS)) {
  assert(fs.statSync(new URL(asset.src,root)).size > 100,asset.src);
}
assert.equal(STAMP_CATALOG.length,Object.keys(STAMP_BY_ID).length);
for (const theme of options("themeSelect")) {
  assert.equal(MAP_THEMES[theme].id,theme);
  assert(swatchColors(MAP_THEMES[theme]).every(Boolean));
  for (const def of STAMP_CATALOG) assert(getStampSprite(def.id,MAP_THEMES[theme]),def.id);
}
assert.equal(options("themeSelect").length,Object.keys(MAP_THEMES).length);
console.log("Checked",STAMP_CATALOG.length,"stencils and",Object.keys(MAP_THEMES).length,"palettes");

let count = 0;
for (const [id,method] of Object.entries({wgArchetype:"generateWorld",cityPlanSelect:"generateCity",
  villagePlanSelect:"generateVillage",dungeonPlanSelect:"generateDungeon",interiorPlanSelect:"generateInterior",
  campPlanSelect:"generateWildernessCamp"})) {
  for (const plan of options(id).filter(k=>k!=="random")) {
    map[method]({plan,seed:4207,archetype:plan,wallStyle:"auto",roomCount:12,publicSpaces:2});
    assert(buildRelief(map).every(Number.isFinite),plan);
    assert(map.stamps.length,plan);
    for (const s of map.stamps) assert(STAMP_BY_ID[s.stampId] && Number.isFinite(s.x+s.y+s.scale),s.stampId);
    for (const l of map.labels) assert(typeof l.text==="string" && Number.isFinite(l.x+l.y),plan);
    if (method === "generateDungeon") assert.equal(map.dungeonMeta.reachable,map.dungeonMeta.rooms.length,plan);
    if (method !== "generateWorld") assert.equal(map[map.studioMode+"Plan"],plan);
    if (plan==="woodland_clearing") assert(map.stamps.some(st=>st.stampId==="fx_stone_campfire"));
    count++;
  }
}
console.log("Generated",count,"named layouts");
for (const plan of options("dungeonPlanSelect").filter(k=>k!=="random")) {
  map.generateDungeon({seed:44,roomCount:36,plan,wallStyle:"auto"});
  assert.equal(map.dungeonMeta.rooms.length,36,plan);
  assert.equal(map.dungeonMeta.reachable,36,plan);
}
console.log("Checked all 36 dungeon plans at maximum room count");
map.plots.push({id:"old"});
map.settings.waterTint="#ffeedd";
map.settings.weatherType="rain";
map.createBlankSlate({mode:"land"});
assert(!map.settings.waterTint && map.settings.weatherType==="none");
assert(!map.dungeonMeta && !map.plots.length && !map.labels.length && !map.stamps.length);
assert(map.heightmap.every(h=>h>map.seaLevel));
assert.equal(map.settings.showGrid,"none");
assert(!map.settings.showFrame && !map.settings.showCompass && !map.settings.showScaleBar);
assert(map.undo() && map.dungeonMeta);
assert(map.redo() && !map.dungeonMeta);
map.createBlankSlate({mode:"sea"});
assert(map.heightmap.every(h=>h<map.seaLevel));
map.generateWorld({seed:21});
assert(map.settings.showFrame && map.settings.showCompass);
let raster;
ctx.putImageData = image => { if (image.data?.length===800*500*4) raster = image.data; };
map.rebuildTerrainLayer();
const untinted = raster;
map.settings.waterTint="#ff0088";
map.render();
assert.notEqual(raster,untinted);
for (let i=0; i<raster.length; i+=4*61) {
  if (untinted[i+3] === 178) assert.deepEqual(untinted.slice(i,i+4),raster.slice(i,i+4));
}
map.settings.waterTint="";

// Check actual RGBA values from the terrain rasterizer, independently of
// the mocked compositing and vector operations.
const signatures = new Set();
ctx.putImageData = image => {
  const data = image.data;
  if (data?.length !== 800*500*4) return;
  const samples = [];
  for (let i=0; i<data.length; i+=4*503) {
    assert(data[i+3]>0);
    samples.push((data[i]<<16)+(data[i+1]<<8)+data[i+2]);
  }
  assert(new Set(samples).size>10, map.themeId);
  signatures.add(samples.join(","));
};
for (const id of Object.keys(MAP_THEMES)) map.setTheme(id);
assert.equal(signatures.size,24);
delete ctx.putImageData;
console.log("Checked 24 distinct terrain rasters");

map.globalObjectScale=1.4;
map.compass.x=340;
map.loadProjectJSON(map.toProjectJSON());
assert.equal(map.globalObjectScale,1.4);
assert.equal(map.compass.x,340);
map.stamps=[{stampId:"nb_mountain_alpine",x:800,y:500,scale:1,rotation:90,flipX:true,id:"peak"}];
map.selectedEntity={id:"peak",kind:"stamp"};
const peak = STAMP_BY_ID.nb_mountain_alpine;
assert.equal(map.hitTestResizeHandle(800-peak.baseHeight*1.4*.28,500-peak.baseWidth*1.4*.5)?.id,"peak");
map.settings.showStamps=false;
assert.deepEqual(buildRelief(map),buildRelief(map,false));
assert(!build3DVisualizationPrompt(map).includes(peak.name));
map.settings.showStamps=true;
map.settings.cropPreset="square_vtt";
map.settings.gridSize=32;
exportUniversalVTT(map,{viewMode:"player"});
const vtt=JSON.parse(await download.text());
assert.equal(vtt.resolution.pixels_per_grid,32);
assert.equal(vtt.resolution.map_size.x,Math.round(map.getCropRect().w)/32);
assert.equal(map.viewMode,"dm");
exportBlenderScript(map);
assert(!(await download.text()).includes("NaN"));
exportWavefrontOBJ(map);
assert(!(await download.text()).includes("NaN"));
console.log("Checked blank canvases, undo, selection, save/load, VTT, Blender and OBJ");

// Walk the actual wizard handlers with a small display-free DOM. Fail if
// startup, map choice, preview, naming or creation contacts a provider.
let calls = 0;
globalThis.fetch = () => { calls++; throw new Error("Offline"); };
globalThis.Option = class { constructor(textContent,value) { Object.assign(this,{textContent,value}); } };
function element() {
  return {
    children: [], dataset: {}, style: {setProperty(){},removeProperty(){}}, firstChild:{}, textContent:"", value:"",
    classList:{add(){},remove(){},toggle(){},contains(){return false}},
    parentElement:{getBoundingClientRect:()=>({width:810,height:680})},
    addEventListener(){},removeEventListener(){},setPointerCapture(){},add(node){this.append(node);},appendChild(node){this.append(node);},
    getBoundingClientRect:()=>({width:810,height:680}),focus(){},blur(){},
    querySelectorAll:()=>[],getAttribute:()=>null, closest:()=>null,contains:()=>false,
    toDataURL:()=>"data:image/png;base64,AAA", setAttribute(){},removeAttribute(){},
    showModal(){this.open=true;}, close(){this.open=false;},
    get options(){return this.children;},
    append(...items){this.children.push(...items);},
    replaceChildren(...items){this.children=items;this.value=items[0]?.value ?? "";},
    getContext:()=>ctx, cloneNode:()=>({...element(),width:1120,height:700}),
    replaceWith(node){dom.previewMap=node;}, querySelector:()=>null,
  };
}
const dom = Object.fromEntries(ids.map(id=>[id,element()]));
for (const m of html.matchAll(/<select[^>]* id="([^"]+)"[^>]*>/g)) {
  dom[m[1]].replaceChildren(...options(m[1]).map(v=>new Option(v,v)));
}
for (const m of html.matchAll(/<input[^>]* id="([^"]+)"[^>]* value="([^"]+)"/g)) dom[m[1]].value=m[2];
const choices = [...html.matchAll(/data-origin="(\w+)"/g)].map(([,origin])=>({...element(),dataset:{origin},textContent:origin}));
const steps = [1,2,3].map(step=>({...element(),dataset:{step}}));
dom.startupModal.querySelectorAll = selector=>selector==="[data-step]" ? steps : choices;
dom.startupModal.querySelector = element;
Object.assign(document,{getElementById:id=>dom[id],createElement:element,querySelector:element});

globalThis.window = globalThis;
globalThis.addEventListener=()=>{};
globalThis.removeEventListener=()=>{};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.requestAnimationFrame=()=>1;
globalThis.cancelAnimationFrame=()=>{};
globalThis.MutationObserver=globalThis.IntersectionObserver=globalThis.ResizeObserver=class{observe(){}disconnect(){}unobserve(){}};
globalThis.localStorage={getItem:()=>null,setItem(){}};
globalThis.Audio=class{play(){return Promise.resolve()}};
Object.assign(document,{body:element(),documentElement:element(),addEventListener(){},createTextNode:element,createElementNS:element,createDocumentFragment:element,querySelectorAll:()=>[]});
await import("../js/app.js");
assert.equal(dom.wizardTitle.textContent,"What will you map?");
const client = new AICartographerClient();
assert.equal(choices.length,9);
assert.equal(dom.wizSwatches.children.length,24);
for (const [i,choice] of choices.entries()) {
  if (i) dom.btnNewRealm.onclick();
  assert(dom.startupModal.open);
  choice.onclick();
  await new Promise(resolve=>setTimeout(resolve,10));
  assert(!dom.btnWizNext.disabled, choice.dataset.origin);
  dom.btnWizNext.onclick();
  if (dom.placeNames.children.length) dom.placeNames.children[0].children[1].onclick();
  dom.wizTitle.value="The North "+i;
  dom.wizTitle.oninput();
  dom.btnWizEngage.onclick();
  assert(!dom.startupModal.open);
  assert.equal(dom.inpMapTitle.value,"The North "+i);
  if (choice.dataset.origin.startsWith("blank_")) assert(!dom.lyrFrame.checked);
}
assert.equal(calls,0);
dom.lmKey.value="discard";
dom.lmEndpointPreset.value="openai";
dom.lmEndpointPreset.onchange();
assert.equal(dom.lmKey.value,"");
assert.equal(dom.lmBaseUrl.value,"https://api.openai.com/v1");
console.log("Walked all nine offline wizard paths with no requests");
const config=connection({baseUrl:"https://api.openai.com/v1",provider:"openai",apiKey:"fake-test-token",model:"test-chat"});
assert.throws(()=>connection({...config,apiKey:""}));
assert.throws(()=>connection({...config,provider:"custom",baseUrl:"http://remote.example/v1"}));
assert.throws(()=>connection({...config,provider:"custom",baseUrl:"https://example.com/?key=test"}));
const standard=chatPayload(config,[],client.params,1,true);
assert.deepEqual(Object.keys(standard),["model","messages","stream"]);
const local=connection({baseUrl:"http://127.0.0.1:1234/v1/",model:"local",provider:"local"});
assert(chatPayload(local,[],client.params,1,true).repeat_penalty);
globalThis.location={hostname:"localhost"};
const sent=[];
globalThis.fetch=async(url,opts)=>{
  if (url==="/api/health") return Response.json({mapmakerProxy:true});
  sent.push({url,opts});
  if (!opts.body) return Response.json({data:[{id:"test-chat"}]});
  const content=JSON.stringify({mapTitle:"Arcadia",title:"Arcadia",names:["Port"]});
  if (JSON.parse(opts.body).stream) return new Response("data: "+JSON.stringify({choices:[{delta:{content}}]})+"\n\ndata: [DONE]\n\n",{headers:{"content-type":"text/event-stream"}});
  return Response.json({choices:[{message:{content}}]});
};
dom.lmKey.value=config.apiKey;
await dom.btnTestLm.onclick();
assert.equal(dom.lmModelSelect.value,"test-chat");
dom.btnNewRealm.onclick();
choices[0].onclick();
await new Promise(resolve=>setTimeout(resolve,10));
dom.btnWizNext.onclick();
await dom.suggestNames.onclick();
assert.equal(dom.wizTitle.value,"Arcadia");
dom.wizTitle.value="Old name";
dom.wizTitle.oninput();
await dom.suggestWorld.onclick();
assert.equal(dom.wizTitle.value,"ARCADIA");
dom.btnWizEngage.onclick();
assert.equal(dom.inpMapTitle.value,"ARCADIA");
await request(config);
assert.equal((await client.suggestNames(config,"city","mixed",["ward"],"coast")).title,"Arcadia");
assert.equal((await client.generateBlueprint(config,"coast")).blueprint.mapTitle,"Arcadia");
for (const {url,opts} of sent) {
  assert.equal(opts.headers.Authorization,"Bearer fake-test-token");
  assert.equal(opts.headers["X-Mapmaker-Endpoint"],config.baseUrl);
  assert(!url.includes(config.apiKey) && !opts.body?.includes(config.apiKey));
}
assert(!JSON.stringify(client).includes(config.apiKey));
globalThis.fetch=async()=>new Response("",{status:401});
assert.equal((await client.generateBlueprint(config,"coast")).source,"fallback");
console.log("Checked mocked provider discovery, JSON, streamed output and offline fallback");
