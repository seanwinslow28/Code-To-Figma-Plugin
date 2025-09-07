import { parse } from "node-html-parser";
import { emptyScreen, asText, asRect } from "./designTree.js";
import { parseColor, parseCornerRadius, parseSize, toAutoLayout } from "./utils/cssMini.js";

function guessName(node, fallback) {
  return node.getAttribute?.("data-name") || node.getAttribute?.("id") || fallback;
}

function textSpec(node, tag) {
  const style = node.getAttribute?.("style") || "";
  const text = node.text?.trim() || "Text";
  const sizeMap = { h1:32, h2:28, h3:24, h4:20, h5:18, h6:16 };
  const size = sizeMap[tag] || (Number(/font-size:\s*(\d+)/i.exec(style)?.[1]) || 16);
  const color = parseColor(style) || "#111111";
  return {
    type: "TEXT",
    name: guessName(node, tag.toUpperCase()),
    text,
    font: { family: "Roboto", style: "Regular", size },
    color
  };
}

function rectSpecFromBox(node, fallbackName) {
  const style = node.getAttribute?.("style") || "";
  const bg = parseColor(style) || "#F3F4F6";
  const cornerRadius = parseCornerRadius(style) ?? 12;
  const size = parseSize(style);
  const w = size.w || 342;
  const h = size.h || 120;
  return asRect({ name: guessName(node, fallbackName), w, h, fill: bg, cornerRadius });
}

function frameSpecFromContainer(node, fallbackName) {
  const layout = toAutoLayout(node) || { mode: "VERTICAL", spacing: 8, padding: 0, mainAlign: "MIN", crossAlign: "MIN" };
  const style = node.getAttribute?.("style") || "";
  const fills = [];
  const bg = parseColor(style);
  if (bg) fills.push({ hex: bg });
  const cornerRadius = parseCornerRadius(style) ?? 0;
  const size = parseSize(style);
  const spec = {
    type: "FRAME",
    name: guessName(node, fallbackName),
    size: { w: size.w || 342, h: size.h || 120 },
    fills: fills.length ? fills : [{ hex: "#FFFFFF" }],
    layout,
    cornerRadius,
    children: []
  };
  // Recursively map children
  for (const child of node.childNodes || []) {
    if (!child.tagName) continue;
    const ctag = child.tagName.toLowerCase();
    spec.children.push(elementToSpec(child, ctag));
  }
  return spec;
}

function elementToSpec(node, tag) {
  if (["h1","h2","h3","h4","h5","h6","p","span"].includes(tag)) {
    return textSpec(node, tag);
  }
  if (tag === "img") {
    const w = Number(node.getAttribute?.("width") || 240);
    const h = Number(node.getAttribute?.("height") || 160);
    return asRect({ name: guessName(node, "Image"), w, h, fill:"#E5E7EB", cornerRadius:8 });
  }
  if (["div","section","article","main","header","footer"].includes(tag)) {
    // If container is flex or has children, use a FRAME container; otherwise rectangle
    const layout = toAutoLayout(node);
    const hasElementChildren = (node.childNodes || []).some(n => n.tagName);
    if (layout || hasElementChildren) {
      return frameSpecFromContainer(node, tag.toUpperCase());
    }
    return rectSpecFromBox(node, tag.toUpperCase());
  }
  // Fallback: rectangle
  return rectSpecFromBox(node, (tag || "BOX").toUpperCase());
}

export function htmlToDesignTree(html) {
  const root = parse(html);
  const screen = emptyScreen();
  const body = root.querySelector("body") || root;

  const layout = toAutoLayout(body);
  if (layout) screen.layout = { ...screen.layout, ...layout };

  for (const node of body.childNodes) {
    if (!node.tagName) continue;
    const tag = node.tagName.toLowerCase();
    screen.children.push(elementToSpec(node, tag));
  }

  return screen;
}