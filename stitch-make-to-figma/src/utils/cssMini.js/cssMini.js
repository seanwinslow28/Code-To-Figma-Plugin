// Tiny helpers to pull a few inline styles & class hints.
export function parseColor(val) {
  if (!val) return null;
  // Find first hex color in the string
  const m = String(val).match(/#([0-9a-f]{3,8})/i);
  return m ? `#${m[1]}` : null;
}

export function parseCornerRadius(style = "") {
  const m = String(style).match(/border-radius:\s*(\d+(?:\.\d+)?)px?/i);
  return m ? Number(m[1]) : null;
}

export function parseSize(style = "") {
  const w = (String(style).match(/width:\s*(\d+(?:\.\d+)?)px?/i)?.[1]) || null;
  const h = (String(style).match(/height:\s*(\d+(?:\.\d+)?)px?/i)?.[1]) || null;
  return {
    w: w ? Number(w) : null,
    h: h ? Number(h) : null
  };
}

function parsePaddingShorthand(raw) {
  // padding: 8px | 8px 12px | 8px 12px 16px | 8px 12px 16px 20px
  const parts = raw.trim().split(/\s+/).map(s => Number(s.replace(/px$/, ""))).filter(n => !Number.isNaN(n));
  if (parts.length === 0) return 0;
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) {
    const [v, h] = parts;
    return { top: v, bottom: v, left: h, right: h };
  }
  if (parts.length === 3) {
    const [t, h, b] = parts;
    return { top: t, bottom: b, left: h, right: h };
  }
  if (parts.length >= 4) {
    const [t, r, b, l] = parts;
    return { top: t, right: r, bottom: b, left: l };
  }
  return 0;
}

export function toAutoLayout(node) {
  // crude detection: style/class/data attributes
  const style = node.getAttribute?.("style") || "";
  const classes = (node.getAttribute?.("class") || "").toLowerCase();
  const isFlex = /display:\s*flex/i.test(style) || classes.includes("flex") || node.getAttribute?.("data-flex");
  if (!isFlex) return null;

  const vertical = /flex-direction:\s*column/i.test(style) || classes.includes("flex-col") || node.getAttribute?.("data-direction")==="column";
  const gapMatch = /gap:\s*(\d+(?:\.\d+)?)px?/i.exec(style);
  const padRaw = /padding:\s*([^;]+)/i.exec(style)?.[1];

  const gap = gapMatch ? Number(gapMatch[1]) : 8;
  const padding = padRaw ? parsePaddingShorthand(padRaw) : 16;

  return { mode: vertical ? "VERTICAL" : "HORIZONTAL", spacing: gap, padding, mainAlign: "MIN", crossAlign: "MIN" };
}