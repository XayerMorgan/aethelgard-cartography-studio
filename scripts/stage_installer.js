const fs = require("fs");
const path = require("path");

const rootDir = path.join(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, "package.json"), "utf8"));
const setupName = `Aethelgard_Cartography_Studio_Setup_${pkg.version}.exe`;
const setupPath = path.join(distDir, setupName);

// Remove unpacked/intermediate electron-builder artifacts so dist/ stays clean
for (const entry of fs.readdirSync(distDir)) {
  if (entry === setupName) continue;
  const full = path.join(distDir, entry);
  if (entry === "win-unpacked" || /^review-/i.test(entry)) {
    try { fs.rmSync(full, { recursive: true, force: true }); } catch {}
  } else if (/\.(blockmap|yml|yaml)$/i.test(entry)) {
    try { fs.unlinkSync(full); } catch {}
  }
}

if (!fs.existsSync(setupPath)) {
  console.error(`Expected installer not found: ${setupPath}`);
  process.exit(1);
}

// Stage latest installer in the shared top-level Installers/ folder
const sharedInstallers = path.join(rootDir, "..", "Installers");
fs.mkdirSync(sharedInstallers, { recursive: true });
for (const old of fs.readdirSync(sharedInstallers)) {
  if (/^Aethelgard_Cartography_Studio_Setup_.*\.exe$/i.test(old) && old !== setupName) {
    try { fs.unlinkSync(path.join(sharedInstallers, old)); } catch {}
  }
}
const staged = path.join(sharedInstallers, setupName);
fs.copyFileSync(setupPath, staged);
const mb = (fs.statSync(setupPath).size / (1024 * 1024)).toFixed(1);
console.log(`Installer ready: ${setupPath} (${mb} MB)`);
console.log(`Staged copy:     ${staged}`);
