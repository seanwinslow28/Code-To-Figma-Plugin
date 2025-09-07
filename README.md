# Stitch/Make → Figma Design (Importer)

This project converts **Google Stitch** HTML/CSS or **Figma Make** JSON into a normalized **Design Tree** JSON,
then imports that JSON into **Figma Design** as real, editable layers (Frames with Auto Layout, Rectangles, Text).  
A simple packaging script creates a single ZIP you can import into Cursor / Claude Code or share.

## What you get
- **Converter (Node CLI)**: Converts Stitch HTML or Make JSON → `converter/build/figma-design-tree.json`
- **Figma Plugin (plain JS)**: Imports the Design Tree to Figma as Auto Layout layers
- **Packaging tool**: Zips the repo into `stitch-make-to-figma.zip`

> Auto Layout mapping: `display:flex`, `flex-direction`, `gap`, `padding` → Figma layoutMode, itemSpacing, padding.  
> Styles: background hex colors → fills, `border-radius` → corner radius, `<img>` → rectangle placeholder.  
> Text: `<h1..h6>, <p>, <span>` → Text nodes (font size from tag where possible).

## Prereqs
- Node.js v18+ (or v20+ recommended)
- Figma Desktop (to run a local plugin)

## Quick Start
```bash
# 1) Install workspace deps
npm i
npm run install:all

# 2) Try a conversion (Stitch sample)
npm run convert:stitch

# Or the Make sample
npm run convert:make

# 3) Package the repo into a single zip
npm run package
# -> outputs stitch-make-to-figma.zip at the repo root
```

### Use with your real inputs
Put your files in `converter/my-inputs/` and run:
```bash
npm run convert:stitch:mine
# or
npm run convert:make:mine
```
The result is written to `converter/build/figma-design-tree.json`.

## Import the plugin in Figma
1. Open **Figma Desktop** → **Plugins** → **Development** → **Import plugin from manifest…**
2. Select `figma-plugin/manifest.json`
3. Run the plugin (Plugins → Development → Stitch/Make → Figma Layers)
4. In the UI, click **Load Sample** or paste JSON from `converter/build/figma-design-tree.json`
5. Click **Import** — the plugin will create a **FRAME** with **Auto Layout**, and each element is a separate layer (TEXT, RECTANGLE, FRAME containers where applicable).

## Design Tree (schema)
See `converter/src/designTree.js`. Minimal shape:
```json
{
  "type": "FRAME",
  "name": "Screen",
  "size": { "w": 390, "h": 844 },
  "fills": [{ "hex": "#FFFFFF" }],
  "layout": { "mode": "VERTICAL", "padding": 24, "spacing": 16, "mainAlign": "MIN", "crossAlign": "MIN" },
  "children": []
}
```

## Notes & Upgrades
- Image fills (using `figma.createImage`) — currently rectangles are placeholders
- Text styles & font mapping beyond size/family/style
- Strokes & shadows
- Components & instances
- Constraints/resizing modes

---

© 2025 — Starter kit generated for your workflow.