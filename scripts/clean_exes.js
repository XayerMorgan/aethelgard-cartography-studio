const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

for (const img of ["Aethelgard_Cartography_Studio.exe", "Aethelgard Cartography Studio.exe"]) {
  try {
    execSync(`taskkill /F /IM "${img}" /T`, { stdio: "ignore" });
  } catch {}
}

const distDir = path.join(__dirname, "..", "dist");
if (fs.existsSync(distDir)) {
  for (const entry of fs.readdirSync(distDir)) {
    const full = path.join(distDir, entry);
    if (/^Aethelgard_Cartography_Studio.*\.(exe|blockmap)$/i.test(entry) || /^builder-.*\.ya?ml$/i.test(entry)) {
      try { fs.unlinkSync(full); } catch {}
    } else if (entry === "win-unpacked" || /^review-/i.test(entry)) {
      try { fs.rmSync(full, { recursive: true, force: true }); } catch {}
    }
  }
}
