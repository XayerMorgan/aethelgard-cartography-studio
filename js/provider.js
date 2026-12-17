// Credentials stay in the password field until an explicit request. Capture the
// destination and credential together before any asynchronous operation.
const providers = {
  local: ["http://127.0.0.1:1234/v1", "Start your server, then find models or enter a model ID."],
  openai: ["https://api.openai.com/v1", "Use an OpenAI API key and a Chat Completions model."],
  custom: ["", "Enter the full API base, including /v1 if required. Model discovery is optional."],
};

export function connection({provider, baseUrl, apiKey = "", model = ""}, requireModel = true) {
  let url;
  try { url = new URL(baseUrl.trim()); } catch { throw new Error("Enter an API base URL."); }
  if (url.username || url.password || url.search || url.hash || !["http:", "https:"].includes(url.protocol)) {
    throw new Error("Use an HTTP or HTTPS base URL without credentials, a query or a fragment.");
  }
  if (provider === "openai" && (url.origin !== "https://api.openai.com" || !apiKey.trim())) {
    throw new Error("Enter an OpenAI API key.");
  }
  if (apiKey.trim() && url.protocol !== "https:" && !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
    throw new Error("Use HTTPS when sending a key outside this computer.");
  }
  if (requireModel && !model.trim()) throw new Error("Choose a chat model or enter a model ID.");
  return {provider, baseUrl: url.href.replace(/\/+$/, ""), apiKey: apiKey.trim(), model: model.trim()};
}

export function chatPayload(config, messages, params, seed, stream) {
  const payload = { model: config.model, messages, stream };
  if (config.provider === "local") {
    const { temperature, top_p, repeat_penalty, presence_penalty, max_tokens } = params;
    Object.assign(payload, { temperature, top_p, repeat_penalty, presence_penalty, max_tokens, seed });
  }
  return payload;
}

let proxyAvailable;
async function useProxy() {
  if (!["localhost", "127.0.0.1"].includes(location.hostname)) return false;
  // Static servers do not implement the desktop / Python relay.
  proxyAvailable ??= fetch("/api/health", {signal: AbortSignal.timeout(2000)})
    .then(r => r.ok ? r.json() : null).then(data => data?.mapmakerProxy === true).catch(() => false);
  return proxyAvailable;
}

export async function request(config, payload = null) {
  const proxy = await useProxy();
  const url = proxy ? "/api/lm/" + (payload ? "chat" : "models")
    : config.baseUrl + (payload ? "/chat/completions" : "/models");
  const headers = {};
  if (config.apiKey) headers.Authorization = "Bearer " + config.apiKey;
  if (payload) headers["Content-Type"] = "application/json";
  if (proxy) headers["X-Mapmaker-Endpoint"] = config.baseUrl;
  const response = await fetch(url, {
    method: payload ? "POST" : "GET", headers, redirect: "error", credentials: "omit",
    body: payload ? JSON.stringify(payload) : undefined,
    signal: AbortSignal.timeout(payload ? 90000 : 10000),
  });
  if (!response.ok) {
    const reasons = {401: "Check your API key.", 403: "Access denied.", 404: "Check the base URL and model ID.",
      429: "Check rate limits or available credit.", 502: "Check that your server is running."};
    throw new Error("HTTP " + response.status + ". " + (reasons[response.status] || "Check the provider and chat model."));
  }
  return response;
}

export function initProvider(client) {
  const get = id => document.getElementById(id);
  const provider = get("lmEndpointPreset"), endpoint = get("lmBaseUrl"), key = get("lmKey");
  const model = get("lmModelSelect"), list = get("lmResults"), status = get("aiStatusPill");
  let revision = 0;
  function resetModels() {
    revision++;
    list.classList.add("hidden");
    list.replaceChildren();
    get("lmOptions").replaceChildren();
    client.model = model.value = "";
    status.textContent = providers[provider.value][1];
  }
  function reset() {
    key.value = "";
    endpoint.value = providers[provider.value][0];
    endpoint.readOnly = provider.value === "openai";
    get("lmKeyLabel").textContent = endpoint.readOnly ? "OpenAI API key" : "API key (optional)";
    document.querySelector(".local-sampling").classList.toggle("hidden", provider.value !== "local");
    resetModels();
  }
  function read(requireModel = true) {
    const config = connection({provider:provider.value, baseUrl:endpoint.value, apiKey:key.value, model:model.value}, requireModel);
    client.model = config.model;
    return config;
  }
  provider.onchange = reset;
  endpoint.oninput = () => { key.value = ""; resetModels(); };
  key.oninput = () => { revision++; status.textContent = "Key held for this session only."; };
  get("forgetAI").onclick = () => { provider.value = "local"; reset(); status.textContent = "Connection cleared."; };
  model.oninput = () => { client.model = model.value.trim(); list.value = client.model; };
  list.onchange = () => { model.value = list.value; model.oninput(); };
  get("btnTestLm").onclick = async () => {
    const id = ++revision;
    status.textContent = "Looking for models…";
    try {
      const config = read(false);
      const data = await (await request(config)).json();
      if (id !== revision) return;
      const models = (data.data || []).map(m => m.id).filter(m => typeof m === "string" && m);
      if (!models.length) throw new Error("No models listed.");
      for (const target of [list, get("lmOptions")]) {
        target.replaceChildren(...models.map(m => new Option(m, m)));
      }
      if (!model.value) model.value = client.constructor.pickBestModel(models);
      model.oninput();
      list.classList.remove("hidden");
      status.textContent = models.length + " models found. Choose a chat model.";
    } catch (err) {
      if (id === revision) status.textContent = err.message + " You can enter a model ID manually.";
    }
  };
  reset();
  return read;
}
