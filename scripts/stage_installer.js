const fs = require("fs");
const path = require("path");

const rootDir = path.join(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, "package.json"), "utf8"));
const setupName = `Aethelgard_Cartography_Studio_Setup_${pkg.version}.exe`;
const setupPath = path.join(distDir, setupName);

// Remove unpacked/intermediate electron-builder artifacts so dist/ holds ONLY the installer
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

const mb = (fs.statSync(setupPath).size / (1024 * 1024)).toFixed(1);
console.log(`Installer ready: ${setupPath} (${mb} MB)`);
