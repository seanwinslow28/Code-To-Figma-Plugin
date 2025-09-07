#!/usr/bin/env node
import fs from "fs";
import path from "path";
import yargs from "yargs";
import { hideBin } from "yargs/helpers";
import { fileURLToPath } from "url";
import { parseGoogleStitchV2 } from "./parseGoogleStitchV2.js";
import { parseFigmaMakeV2 } from "./parseFigmaMakeV2.js";
import { validateV2 } from "./validate.js";

const argv = yargs(hideBin(process.argv))
  .option("input", { type: "string", demandOption: true, desc: "Path to input file (HTML or JSON)" })
  .option("source", { type: "string", choices: ["stitch","make"], demandOption: true, desc: "Input source format" })
  .option("out", { type: "string", default: "build/figma-design-tree.json" })
  .option("validate", { type: "boolean", default: true, desc: "Validate output against V2 schema" })
  .help().argv;

console.log(`🔄 Converting ${argv.source} input: ${argv.input}`);

const raw = fs.readFileSync(argv.input, "utf8");
let tree;
if (argv.source === "stitch") {
  console.log("📄 Parsing Google Stitch HTML with V2 parser...");
  tree = parseGoogleStitchV2(raw);
} else {
  console.log("📊 Parsing Figma Make JSON with V2 parser...");
  tree = parseFigmaMakeV2(raw);
}

console.log(`✅ Parsed successfully. Generated ${tree.children?.length || 0} children.`);

// Validate if requested
if (argv.validate) {
  console.log("🔍 Validating V2 schema compliance...");
  const validation = validateV2(tree);
  if (!validation.valid) {
    console.error("❌ Validation failed:");
    validation.errors.forEach(error => console.error(`  - ${error}`));
    process.exit(1);
  }
  console.log("✅ Schema validation passed.");
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outPath = path.resolve(__dirname, "..", argv.out);
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(tree, null, 2), "utf8");

console.log(`💾 Wrote Design Tree V2 to: ${outPath}`);
console.log(`📊 Tree stats:`);
console.log(`  - Root type: ${tree.type}`);
console.log(`  - Root size: ${tree.size?.w}x${tree.size?.h}`);
console.log(`  - Has layout: ${!!tree.layout}`);
console.log(`  - Children: ${tree.children?.length || 0}`);
if (tree.images) {
  console.log(`  - Images: ${Object.keys(tree.images).length}`);
}
if (tree.effects?.length) {
  console.log(`  - Effects: ${tree.effects.length}`);
}
if (tree.strokes?.length) {
  console.log(`  - Strokes: ${tree.strokes.length}`);
}