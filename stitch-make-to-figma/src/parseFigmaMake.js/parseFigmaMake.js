import { emptyScreen, asText, asRect } from "./designTree.js";

function blockToSpec(b) {
  if (!b || typeof b !== "object") return asRect({ name: "Block" });
  if (b.type === "text") {
    return {
      type: "TEXT",
      name: b.name || "Text",
      text: b.text || "Text",
      font: { family: (b.font && b.font.family) || "Roboto", style: (b.font && b.font.style) || "Regular", size: b.size || 16 },
      color: b.color || "#111111"
    };
  }
  if (b.type === "container" || b.type === "frame") {
    const spec = {
      type: "FRAME",
      name: b.name || "Container",
      size: { w: b.w || 342, h: b.h || 120 },
      fills: [{ hex: (b.fill && (b.fill.hex || b.fill)) || "#FFFFFF" }],
      layout: {
        mode: (b.layout && b.layout.mode) || "VERTICAL",
        padding: (b.layout && b.layout.padding) ?? 16,
        spacing: (b.layout && b.layout.spacing) ?? 8,
        mainAlign: (b.layout && b.layout.mainAlign) || "MIN",
        crossAlign: (b.layout && b.layout.crossAlign) || "MIN"
      },
      cornerRadius: b.cornerRadius || 0,
      children: []
    };
    const kids = b.children || [];
    for (const k of kids) spec.children.push(blockToSpec(k));
    return spec;
  }
  // default box
  return asRect({
    name: b.name || "Block",
    w: b.w || 320,
    h: b.h || 120,
    fill: (b.fill && (b.fill.hex || b.fill)) || "#F3F4F6",
    cornerRadius: b.cornerRadius || 12
  });
}

export function parseFigmaMake(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    const screen = emptyScreen({ name: data.name || "Screen (Make)" });

    const blocks = data.blocks || data.children || [];
    for (const b of blocks) {
      screen.children.push(blockToSpec(b));
    }
    return screen;
  } catch {
    return emptyScreen({ name: "Screen (Make Fallback)" });
  }
}