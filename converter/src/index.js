#!/usr/bin/env node
import fs from "fs";
import path from "path";
import yargs from "yargs";
import { hideBin } from "yargs/helpers";
import { fileURLToPath } from "url";
import { parseGoogleStitch } from "./parseGoogleStitch.js";
import { parseFigmaMake } from "./parseFigmaMake.js";

const argv = yargs(hideBin(process.argv))
  .option("input", { type: "string", demandOption: true, desc: "Path to input file (HTML or JSON)" })
  .option("source", { type: "string", choices: ["stitch","make"], demandOption: true, desc: "Input source format" })
  .option("out", { type: "string", default: "build/figma-design-tree.json" })
  .help().argv;

const raw = fs.readFileSync(argv.input, "utf8");
let tree;
if (argv.source === "stitch") {
  tree = parseGoogleStitch(raw);
} else {
  tree = parseFigmaMake(raw);
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outPath = path.resolve(__dirname, "..", argv.out);
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(tree, null, 2), "utf8");
console.log("Wrote:", outPath);