/**
 * Figma Plugin Code V2
 * Comprehensive support for Design Tree V2 with all node types and properties
 */

figma.showUI(__html__, { width: 520, height: 340 });

/**
 * Converts hex string to Paint object
 * @param {string} hex - Hex color
 * @param {number} opacity - Opacity 0-1
 * @returns {Object} Figma paint object
 */
function hexToPaint(hex, opacity = 1) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || "");
  if (!m) return { type: 'SOLID', color: { r: 1, g: 1, b: 1 }, opacity };
  const r = parseInt(m[1], 16) / 255;
  const g = parseInt(m[2], 16) / 255;
  const b = parseInt(m[3], 16) / 255;
  return { type: 'SOLID', color: { r, g, b }, opacity };
}

/**
 * Converts RGB string to Paint object
 * @param {string} rgb - RGB string like "rgb(255, 0, 0)"
 * @param {number} opacity - Opacity 0-1
 * @returns {Object} Figma paint object
 */
function rgbToPaint(rgb, opacity = 1) {
  const match = rgb.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  if (!match) return hexToPaint('#000000', opacity);
  
  return {
    type: 'SOLID',
    color: {
      r: parseInt(match[1], 10) / 255,
      g: parseInt(match[2], 10) / 255,
      b: parseInt(match[3], 10) / 255
    },
    opacity
  };
}

/**
 * Converts V2 color specification to Paint object
 * @param {string|Object} color - Color specification
 * @param {number} opacity - Default opacity
 * @returns {Object} Figma paint object
 */
function colorToPaint(color, opacity = 1) {
  if (typeof color === 'string') {
    if (color.startsWith('#')) {
      return hexToPaint(color, opacity);
    } else if (color.startsWith('rgb')) {
      return rgbToPaint(color, opacity);
    }
  } else if (color && typeof color === 'object' && color.r !== undefined) {
    return {
      type: 'SOLID',
      color: { r: color.r, g: color.g, b: color.b },
      opacity: color.a !== undefined ? color.a : opacity
    };
  }
  
  return hexToPaint('#000000', opacity);
}

/**
 * Converts V2 paint specification to Figma paint
 * @param {Object} paint - V2 paint specification
 * @param {Object} images - Images map for IMAGE paints
 * @returns {Object} Figma paint object
 */
function convertPaint(paint, images = {}) {
  if (paint.type === 'SOLID') {
    return {
      type: 'SOLID',
      color: paint.color,
      opacity: paint.opacity || 1
    };
  } else if (paint.type === 'IMAGE' && paint.imageRef && images[paint.imageRef]) {
    try {
      // Convert base64 to Uint8Array
      const base64Data = images[paint.imageRef].replace(/^data:image\/[^;]+;base64,/, '');
      const binaryString = atob(base64Data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      const image = figma.createImage(bytes);
      return {
        type: 'IMAGE',
        imageHash: image.hash,
        scaleMode: paint.scaleMode || 'FIT'
      };
    } catch (e) {
      console.warn('Failed to load image:', e);
      return colorToPaint('#CCCCCC');
    }
  }
  
  return colorToPaint('#CCCCCC');
}

/**
 * Ensures a font is loaded, with fallback to Roboto
 * @param {Object} fontName - Font specification
 * @returns {Promise<Object>} Loaded font
 */
async function ensureFont(fontName) {
  const family = (fontName && fontName.family) || 'Roboto';
  const style = (fontName && fontName.style) || 'Regular';
  
  // Try the requested font first
  try {
    await figma.loadFontAsync({ family, style });
    return { family, style };
  } catch (e) {
    console.warn(`Failed to load font ${family} ${style}, trying VT323...`);
  }
  
  // Try VT323 for pixel fonts
  if (family === 'VT323') {
    try {
      await figma.loadFontAsync({ family: 'VT323', style: 'Regular' });
      return { family: 'VT323', style: 'Regular' };
    } catch (e) {
      console.warn('VT323 not available, falling back to Roboto');
    }
  }
  
  // Fallback to Roboto
  await figma.loadFontAsync({ family: 'Roboto', style: 'Regular' });
  return { family: 'Roboto', style: 'Regular' };
}

/**
 * Sets up Auto Layout on a frame node
 * @param {Object} node - Figma frame node
 * @param {Object} layout - V2 layout specification
 */
function setAutoLayout(node, layout) {
  if (!layout) return;
  
  // Set layout mode
  node.layoutMode = layout.mode === 'HORIZONTAL' ? 'HORIZONTAL' : 'VERTICAL';
  
  // Set spacing
  node.itemSpacing = layout.spacing !== undefined ? layout.spacing : 8;
  
  // Set padding
  const padding = layout.padding || 0;
  if (typeof padding === 'number') {
    node.paddingLeft = node.paddingRight = node.paddingTop = node.paddingBottom = padding;
  } else if (typeof padding === 'object') {
    node.paddingLeft = padding.left || 0;
    node.paddingRight = padding.right || 0;
    node.paddingTop = padding.top || 0;
    node.paddingBottom = padding.bottom || 0;
  }
  
  // Set alignment
  const mainAlignMap = {
    'MIN': 'MIN',
    'CENTER': 'CENTER', 
    'MAX': 'MAX',
    'SPACE_BETWEEN': 'SPACE_BETWEEN'
  };
  const crossAlignMap = {
    'MIN': 'MIN',
    'CENTER': 'CENTER',
    'MAX': 'MAX'
  };
  
  node.primaryAxisAlignItems = mainAlignMap[layout.mainAlign] || 'MIN';
  node.counterAxisAlignItems = crossAlignMap[layout.crossAlign] || 'MIN';
}

/**
 * Applies fills to a node
 * @param {Object} node - Figma node
 * @param {Array} fills - V2 fills array
 * @param {string} backgroundColor - Legacy background color
 * @param {Object} images - Images map
 */
function applyFills(node, fills, backgroundColor, images = {}) {
  const paints = [];
  
  if (fills && Array.isArray(fills)) {
    for (const fill of fills) {
      paints.push(convertPaint(fill, images));
    }
  } else if (backgroundColor) {
    paints.push(colorToPaint(backgroundColor));
  }
  
  if (paints.length > 0) {
    try {
      node.fills = paints;
    } catch (e) {
      console.warn('Failed to apply fills:', e);
    }
  }
}

/**
 * Applies strokes to a node
 * @param {Object} node - Figma node
 * @param {Array} strokes - V2 strokes array
 */
function applyStrokes(node, strokes) {
  if (!strokes || !Array.isArray(strokes) || strokes.length === 0) return;
  
  try {
    const strokePaints = strokes.map(stroke => ({
      type: 'SOLID',
      color: stroke.color,
      opacity: stroke.color.a || 1
    }));
    
    node.strokes = strokePaints;
    node.strokeWeight = strokes[0].strokeWeight || 1;
    
    if (strokes[0].strokeAlign) {
      node.strokeAlign = strokes[0].strokeAlign;
    }
  } catch (e) {
    console.warn('Failed to apply strokes:', e);
  }
}

/**
 * Applies effects to a node
 * @param {Object} node - Figma node
 * @param {Array} effects - V2 effects array
 */
function applyEffects(node, effects) {
  if (!effects || !Array.isArray(effects) || effects.length === 0) return;
  
  try {
    const figmaEffects = effects.map(effect => ({
      type: effect.type,
      color: { ...effect.color, a: effect.color.a || 0.25 },
      offset: effect.offset,
      radius: effect.radius,
      visible: true
      // Note: spread is not supported in Figma API
    }));
    
    node.effects = figmaEffects;
  } catch (e) {
    console.warn('Failed to apply effects:', e);
  }
}

/**
 * Applies corner radius to a node
 * @param {Object} node - Figma node  
 * @param {number|Array} cornerRadius - V2 corner radius specification
 */
function applyCornerRadius(node, cornerRadius) {
  if (cornerRadius === undefined) return;
  
  try {
    if (Array.isArray(cornerRadius)) {
      // Apply per-corner radius [tl, tr, br, bl]
      node.topLeftRadius = cornerRadius[0] || 0;
      node.topRightRadius = cornerRadius[1] || 0;
      node.bottomRightRadius = cornerRadius[2] || 0;
      node.bottomLeftRadius = cornerRadius[3] || 0;
    } else {
      node.cornerRadius = cornerRadius;
    }
  } catch (e) {
    console.warn('Failed to apply corner radius:', e);
  }
}

/**
 * Builds a Figma node from V2 specification
 * @param {Object} spec - V2 node specification
 * @param {Object} images - Images map from root
 * @returns {Promise<Object>} Figma node
 */
async function buildV2Node(spec, images = {}) {
  let node;
  
  switch (spec.type) {
    case 'FRAME': 
    case 'COMPONENT': {
      node = spec.type === 'COMPONENT' ? figma.createComponent() : figma.createFrame();
      node.name = spec.name || 'Frame';
      
      // Set size
      if (spec.size) {
        node.resize(spec.size.w || 100, spec.size.h || 100);
      }
      
      // Set auto layout
      setAutoLayout(node, spec.layout);
      
      // Apply styling
      applyFills(node, spec.fills, spec.backgroundColor, images);
      applyStrokes(node, spec.strokes);
      applyEffects(node, spec.effects);
      applyCornerRadius(node, spec.cornerRadius);
      
      // Apply rotation
      if (spec.rotation) {
        node.rotation = spec.rotation * (Math.PI / 180); // Convert degrees to radians
      }
      
      // Build children
      if (spec.children && Array.isArray(spec.children)) {
        for (const childSpec of spec.children) {
          const childNode = await buildV2Node(childSpec, images);
          if (childNode) {
            node.appendChild(childNode);
          }
        }
      }
      
      break;
    }
    
    case 'RECTANGLE': {
      node = figma.createRectangle();
      node.name = spec.name || 'Rectangle';
      
      // Set size
      if (spec.size) {
        node.resize(spec.size.w || 100, spec.size.h || 100);
      }
      
      // Apply styling
      applyFills(node, spec.fills, spec.backgroundColor, images);
      applyStrokes(node, spec.strokes);
      applyEffects(node, spec.effects);
      applyCornerRadius(node, spec.cornerRadius);
      
      // Apply rotation
      if (spec.rotation) {
        node.rotation = spec.rotation * (Math.PI / 180);
      }
      
      break;
    }
    
    case 'ELLIPSE': {
      node = figma.createEllipse();
      node.name = spec.name || 'Ellipse';
      
      // Set size
      if (spec.size) {
        node.resize(spec.size.w || 50, spec.size.h || 50);
      }
      
      // Apply styling
      applyFills(node, spec.fills, spec.backgroundColor, images);
      applyStrokes(node, spec.strokes);
      applyEffects(node, spec.effects);
      
      // Apply rotation
      if (spec.rotation) {
        node.rotation = spec.rotation * (Math.PI / 180);
      }
      
      break;
    }
    
    case 'TEXT': {
      node = figma.createText();
      node.name = spec.name || 'Text';
      
      // Load font
      const fontName = spec.font && spec.font.fontName ? spec.font.fontName : null;
      const loadedFont = await ensureFont(fontName);
      node.fontName = loadedFont;
      
      // Set text properties
      node.fontSize = (spec.font && spec.font.size) || 16;
      node.characters = spec.text || 'Text';
      
      // Set text case
      if (spec.font && spec.font.case) {
        node.textCase = spec.font.case;
      }
      
      // Set text alignment
      if (spec.textAlignHorizontal) {
        node.textAlignHorizontal = spec.textAlignHorizontal;
      }
      
      // Set text color
      if (spec.color) {
        node.fills = [colorToPaint(spec.color)];
      } else if (spec.fills) {
        applyFills(node, spec.fills, null, images);
      }
      
      // Apply effects
      applyEffects(node, spec.effects);
      
      // Apply rotation
      if (spec.rotation) {
        node.rotation = spec.rotation * (Math.PI / 180);
      }
      
      break;
    }
    
    case 'GROUP':
    default: {
      // Create a frame as group container
      node = figma.createFrame();
      node.name = spec.name || 'Group';
      
      // Groups should not have auto layout by default
      node.layoutMode = 'NONE';
      
      // Apply basic styling
      applyFills(node, spec.fills, spec.backgroundColor, images);
      applyStrokes(node, spec.strokes);
      applyEffects(node, spec.effects);
      
      // Apply rotation
      if (spec.rotation) {
        node.rotation = spec.rotation * (Math.PI / 180);
      }
      
      // Build children
      if (spec.children && Array.isArray(spec.children)) {
        for (const childSpec of spec.children) {
          const childNode = await buildV2Node(childSpec, images);
          if (childNode) {
            node.appendChild(childNode);
          }
        }
      }
      
      break;
    }
  }
  
  return node;
}

// Handle messages from UI
figma.ui.onmessage = async (msg) => {
  if (msg.type === 'import-json') {
    try {
      const spec = JSON.parse(msg.text);
      
      // Extract images map from root
      const images = spec.images || {};
      
      // Build the design tree
      const root = await buildV2Node(spec, images);
      
      // Add to current page
      figma.currentPage.appendChild(root);
      figma.viewport.scrollAndZoomIntoView([root]);
      
      // Success message with additional info
      let message = '✅ V2 Design Tree imported successfully';
      if (Object.keys(images).length > 0) {
        message += ` (${Object.keys(images).length} images)`;
      }
      
      figma.notify(message);
    } catch (e) {
      console.error('Import failed:', e);
      figma.notify('❌ Import failed: ' + e.message);
    }
  }
};