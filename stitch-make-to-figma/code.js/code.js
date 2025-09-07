figma.showUI(__html__, { width: 520, height: 340 });

function hexToPaint(hex, opacity = 1) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || "");
  if (!m) return { type: 'SOLID', color: { r: 1, g: 1, b: 1 }, opacity };
  const r = parseInt(m[1], 16) / 255;
  const g = parseInt(m[2], 16) / 255;
  const b = parseInt(m[3], 16) / 255;
  return { type: 'SOLID', color: { r, g, b }, opacity };
}

async function ensureFont(font) {
  const fam = (font && font.family) || 'Roboto';
  const sty = (font && font.style) || 'Regular';
  try { await figma.loadFontAsync({ family: fam, style: sty }); return { family: fam, style: sty }; }
  catch (e) {
    await figma.loadFontAsync({ family: 'Roboto', style: 'Regular' });
    return { family: 'Roboto', style: 'Regular' };
  }
}

function setAutoLayout(node, spec) {
  if (!spec.layout) return;
  node.layoutMode = spec.layout.mode || 'VERTICAL';
  node.itemSpacing = spec.layout.spacing ?? 8;
  const p = spec.layout.padding ?? 0;
  if (typeof p === 'number') {
    node.paddingLeft = node.paddingRight = node.paddingTop = node.paddingBottom = p;
  } else {
    node.paddingLeft = p.left ?? 0; node.paddingRight = p.right ?? 0;
    node.paddingTop = p.top ?? 0; node.paddingBottom = p.bottom ?? 0;
  }
  node.primaryAxisAlignItems = spec.layout.mainAlign || 'MIN';
  node.counterAxisAlignItems = spec.layout.crossAlign || 'MIN';
}

function applyFills(node, fills) {
  if (!fills || !Array.isArray(fills)) return;
  try { node.fills = fills.map((f) => typeof f === 'string' ? hexToPaint(f) : hexToPaint(f.hex, f.opacity ?? 1)); }
  catch {}
}

async function build(spec) {
  let node;
  if (spec.type === 'FRAME') {
    node = figma.createFrame();
    node.name = spec.name || 'Frame';
    if (spec.size) node.resize(spec.size.w || 390, spec.size.h || 844);
    setAutoLayout(node, spec);
    applyFills(node, spec.fills);
    if (typeof spec.cornerRadius === 'number') node.cornerRadius = spec.cornerRadius;
    if (Array.isArray(spec.children)) {
      for (const c of spec.children) node.appendChild(await build(c));
    }
  } else if (spec.type === 'RECTANGLE') {
    node = figma.createRectangle();
    node.name = spec.name || 'Rectangle';
    if (spec.size) node.resize(spec.size.w || 100, spec.size.h || 80);
    applyFills(node, spec.fills);
    if (typeof spec.cornerRadius === 'number') node.cornerRadius = spec.cornerRadius;
  } else if (spec.type === 'TEXT') {
    node = figma.createText();
    node.name = spec.name || 'Text';
    const font = await ensureFont(spec.font);
    node.fontName = font;
    node.fontSize = spec.font?.size ?? 16;
    node.characters = spec.text ?? 'Text';
    if (spec.color) node.fills = [hexToPaint(spec.color, spec.opacity ?? 1)];
  } else {
    node = figma.createFrame(); node.name = spec.name || 'Group';
  }
  return node;
}

figma.ui.onmessage = async (msg) => {
  if (msg.type === 'import-json') {
    try {
      const spec = JSON.parse(msg.text);
      const root = await build(spec);
      figma.currentPage.appendChild(root);
      figma.viewport.scrollAndZoomIntoView([root]);
      figma.notify('✅ Imported');
    } catch (e) {
      figma.notify('⚠️ Failed: ' + e.message);
    }
  }
};