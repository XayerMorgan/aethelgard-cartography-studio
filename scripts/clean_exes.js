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
  for (const file of fs.readdirSync(distDir)) {
    if (/^Aethelgard_Cartography_Studio.*\.exe$/i.test(file)) {
      try {
        fs.unlinkSync(path.join(distDir, file));
      } catch {}
    }
  }
}
