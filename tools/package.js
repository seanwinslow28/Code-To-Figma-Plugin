import fs from "fs";
import path from "path";
import AdmZip from "adm-zip";

const root = process.cwd();
const zip = new AdmZip();

const shouldSkip = (p) => /node_modules|\.DS_Store|\.git/.test(p);

const addDir = (p, base = "") => {
  if (shouldSkip(p)) return;
  const entries = fs.readdirSync(p);
  for (const name of entries) {
    const full = path.join(p, name);
    const rel = path.join(base, name);
    const stat = fs.statSync(full);
    if (shouldSkip(full)) continue;
    if (stat.isDirectory()) addDir(full, rel);
    else zip.addLocalFile(full, rel);
  }
};

addDir(path.join(root, "converter"));
addDir(path.join(root, "figma-plugin"));
// Add root files explicitly
zip.addLocalFile(path.join(root, "README.md"));
zip.addLocalFile(path.join(root, "package.json"));

const out = path.join(root, "stitch-make-to-figma.zip");
zip.writeZip(out);
console.log("Packaged:", out);