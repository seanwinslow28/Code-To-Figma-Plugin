export function emptyScreen({ w = 390, h = 844, name = "Screen" } = {}) {
  return {
    type: "FRAME",
    name,
    size: { w, h },
    fills: [{ hex: "#FFFFFF" }],
    layout: { mode: "VERTICAL", padding: 24, spacing: 16, mainAlign: "MIN", crossAlign: "MIN" },
    children: []
  };
}

export function asText({ name = "Text", text = "Text", size = 16, color = "#111111", font = {} } = {}) {
  return {
    type: "TEXT",
    name,
    text,
    font: { family: font.family || "Roboto", style: font.style || "Regular", size },
    color
  };
}

export function asRect({ name = "Rectangle", w = 100, h = 80, fill = "#F3F4F6", cornerRadius = 0 } = {}) {
  return {
    type: "RECTANGLE",
    name,
    size: { w, h },
    fills: [{ hex: fill }],
    cornerRadius
  };
}