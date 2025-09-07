/**
 * Figma Make Parser V2
 * 1:1 mapping from rich Make JSON to Design Tree V2
 */

/**
 * Converts hex string to RGB color object
 * @param {string} hex - Hex color like "#E5E7EB"
 * @returns {{r: number, g: number, b: number}}
 */
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { r: 0, g: 0, b: 0 };
  return {
    r: parseInt(result[1], 16) / 255,
    g: parseInt(result[2], 16) / 255,
    b: parseInt(result[3], 16) / 255
  };
}

/**
 * Converts Make.json color object to V2 format
 * @param {Object} color - Make color with r,g,b,a (0-1 values)
 * @returns {{r: number, g: number, b: number, a?: number}}
 */
function normalizeColor(color) {
  if (typeof color === 'string') {
    const rgb = hexToRgb(color);
    return { ...rgb, a: 1 };
  }
  return color;
}

/**
 * Converts Make fills to V2 paint format
 * @param {string|Object} backgroundColor - Hex string or paint object
 * @param {Array} [fills] - Existing fills array
 * @returns {Array} V2 fills array
 */
function convertFills(backgroundColor, fills) {
  const result = [];
  
  if (fills && Array.isArray(fills)) {
    // Already has fills array, use it
    return fills.map(fill => {
      if (fill.type === 'SOLID') {
        return {
          type: 'SOLID',
          color: normalizeColor(fill.color),
          opacity: fill.opacity || 1
        };
      }
      return fill;
    });
  }
  
  if (backgroundColor) {
    if (typeof backgroundColor === 'string') {
      const rgb = hexToRgb(backgroundColor);
      result.push({
        type: 'SOLID',
        color: rgb,
        opacity: 1
      });
    } else if (backgroundColor.r !== undefined) {
      result.push({
        type: 'SOLID', 
        color: backgroundColor,
        opacity: backgroundColor.a || 1
      });
    }
  }
  
  return result;
}

/**
 * Converts Make effects to V2 format
 * @param {Array} effects - Make effects array
 * @returns {Array} V2 effects array
 */
function convertEffects(effects) {
  if (!effects || !Array.isArray(effects)) return undefined;
  
  return effects.map(effect => ({
    type: effect.type, // 'DROP_SHADOW' | 'INNER_SHADOW'
    color: normalizeColor(effect.color),
    offset: effect.offset || { x: 0, y: 0 },
    radius: effect.radius || 0,
    spread: effect.spread // May be ignored by Figma
  }));
}

/**
 * Converts Make strokes to V2 format
 * @param {Array} strokes - Make strokes array
 * @returns {Array} V2 strokes array
 */
function convertStrokes(strokes) {
  if (!strokes || !Array.isArray(strokes)) return undefined;
  
  return strokes.map(stroke => ({
    type: stroke.type || 'SOLID',
    color: normalizeColor(stroke.color),
    strokeWeight: stroke.strokeWeight || 1,
    strokeAlign: stroke.strokeAlign || 'CENTER'
  }));
}

/**
 * Converts Make layout to V2 format
 * @param {Object} makeNode - Make node with layout properties
 * @returns {Object} V2 layout object
 */
function convertLayout(makeNode) {
  // Check for layoutMode (Make format) or layout.mode (V1 format)
  const layoutMode = makeNode.layoutMode || (makeNode.layout && makeNode.layout.mode);
  if (!layoutMode) return undefined;
  
  const layout = {
    mode: layoutMode === 'HORIZONTAL' ? 'HORIZONTAL' : 'VERTICAL'
  };
  
  // Handle spacing
  if (makeNode.itemSpacing !== undefined) {
    layout.spacing = makeNode.itemSpacing;
  } else if (makeNode.layout && makeNode.layout.spacing !== undefined) {
    layout.spacing = makeNode.layout.spacing;
  }
  
  // Handle padding
  if (makeNode.paddingTop !== undefined || makeNode.paddingLeft !== undefined) {
    layout.padding = {
      top: makeNode.paddingTop || 0,
      right: makeNode.paddingRight || 0, 
      bottom: makeNode.paddingBottom || 0,
      left: makeNode.paddingLeft || 0
    };
  } else if (makeNode.layout && makeNode.layout.padding !== undefined) {
    layout.padding = makeNode.layout.padding;
  }
  
  // Handle alignment (map Figma API values to V2 schema)
  const alignMapping = {
    'MIN': 'MIN',
    'CENTER': 'CENTER', 
    'MAX': 'MAX',
    'END': 'MAX',  // Map END to MAX
    'START': 'MIN', // Map START to MIN
    'SPACE_BETWEEN': 'SPACE_BETWEEN'
  };
  
  if (makeNode.primaryAxisAlignItems) {
    layout.mainAlign = alignMapping[makeNode.primaryAxisAlignItems] || makeNode.primaryAxisAlignItems;
  } else if (makeNode.layout && makeNode.layout.mainAlign) {
    layout.mainAlign = alignMapping[makeNode.layout.mainAlign] || makeNode.layout.mainAlign;
  }
  
  if (makeNode.counterAxisAlignItems) {
    layout.crossAlign = alignMapping[makeNode.counterAxisAlignItems] || makeNode.counterAxisAlignItems;
  } else if (makeNode.layout && makeNode.layout.crossAlign) {
    layout.crossAlign = alignMapping[makeNode.layout.crossAlign] || makeNode.layout.crossAlign;
  }
  
  return layout;
}

/**
 * Converts Make corner radius to V2 format
 * @param {number|Array} cornerRadius - Make corner radius
 * @returns {number|Array} V2 corner radius
 */
function convertCornerRadius(cornerRadius) {
  if (cornerRadius === undefined) return undefined;
  if (Array.isArray(cornerRadius)) return cornerRadius;
  return cornerRadius;
}

/**
 * Converts a Make node to V2 specification
 * @param {Object} makeNode - Make node specification
 * @returns {Object} V2 node specification
 */
function convertMakeNode(makeNode) {
  if (!makeNode || typeof makeNode !== 'object') {
    return {
      type: 'RECTANGLE',
      name: 'Unknown',
      size: { w: 100, h: 100 }
    };
  }
  
  const baseSpec = {
    name: makeNode.name
  };
  
  // Add common properties
  if (makeNode.rotation) baseSpec.rotation = makeNode.rotation;
  
  const fills = convertFills(makeNode.backgroundColor, makeNode.fills);
  if (fills && fills.length > 0) baseSpec.fills = fills;
  
  const effects = convertEffects(makeNode.effects);
  if (effects) baseSpec.effects = effects;
  
  const strokes = convertStrokes(makeNode.strokes);
  if (strokes) baseSpec.strokes = strokes;
  
  // Convert based on type
  switch (makeNode.type) {
    case 'FRAME':
    case 'COMPONENT': {
      const spec = {
        ...baseSpec,
        type: makeNode.type,
        size: {
          w: makeNode.width || makeNode.w || 100,
          h: makeNode.height || makeNode.h || 100
        }
      };
      
      const layout = convertLayout(makeNode);
      if (layout) spec.layout = layout;
      
      const cornerRadius = convertCornerRadius(makeNode.cornerRadius);
      if (cornerRadius !== undefined) spec.cornerRadius = cornerRadius;
      
      if (makeNode.children && Array.isArray(makeNode.children)) {
        spec.children = makeNode.children.map(child => convertMakeNode(child));
      }
      
      return spec;
    }
    
    case 'RECTANGLE': {
      const spec = {
        ...baseSpec,
        type: 'RECTANGLE',
        size: {
          w: makeNode.width || makeNode.w || 100,
          h: makeNode.height || makeNode.h || 100
        }
      };
      
      const cornerRadius = convertCornerRadius(makeNode.cornerRadius);
      if (cornerRadius !== undefined) spec.cornerRadius = cornerRadius;
      
      return spec;
    }
    
    case 'ELLIPSE': {
      return {
        ...baseSpec,
        type: 'ELLIPSE',
        size: {
          w: makeNode.width || makeNode.w || 50,
          h: makeNode.height || makeNode.h || 50
        }
      };
    }
    
    case 'TEXT': {
      const spec = {
        ...baseSpec,
        type: 'TEXT',
        text: makeNode.characters || makeNode.text || 'Text'
      };
      
      if (makeNode.fontName || makeNode.fontSize) {
        spec.font = {};
        if (makeNode.fontName) {
          spec.font.fontName = {
            family: makeNode.fontName.family || 'Roboto',
            style: makeNode.fontName.style || 'Regular'
          };
        }
        if (makeNode.fontSize) spec.font.size = makeNode.fontSize;
        if (makeNode.textCase) spec.font.case = makeNode.textCase;
      }
      
      if (makeNode.textAlignHorizontal) {
        spec.textAlignHorizontal = makeNode.textAlignHorizontal;
      }
      
      // Text color from fills or color property
      if (makeNode.fills && makeNode.fills.length > 0) {
        const textFill = makeNode.fills[0];
        if (textFill.type === 'SOLID') {
          const color = textFill.color;
          spec.color = `rgb(${Math.round(color.r*255)}, ${Math.round(color.g*255)}, ${Math.round(color.b*255)})`;
        }
      } else if (makeNode.color) {
        spec.color = makeNode.color;
      }
      
      return spec;
    }
    
    case 'GROUP':
    default: {
      const spec = {
        ...baseSpec,
        type: makeNode.type || 'GROUP'
      };
      
      if (makeNode.children && Array.isArray(makeNode.children)) {
        spec.children = makeNode.children.map(child => convertMakeNode(child));
      }
      
      return spec;
    }
  }
}

/**
 * Main parser function for Figma Make V2
 * @param {string} jsonString - Make JSON string
 * @returns {Object} V2 design tree root
 */
export function parseFigmaMakeV2(jsonString) {
  try {
    const makeData = JSON.parse(jsonString);
    const rootSpec = convertMakeNode(makeData);
    
    // Ensure root is a FRAME
    if (rootSpec.type !== 'FRAME') {
      return {
        type: 'FRAME',
        name: 'Make Import Root',
        size: { w: 430, h: 750 },
        layout: { mode: 'VERTICAL', padding: 20, spacing: 16 },
        children: [rootSpec]
      };
    }
    
    // Add images map if present
    if (makeData.images) {
      rootSpec.images = makeData.images;
    }
    
    // Add metadata if present
    if (makeData.metadata) {
      rootSpec.metadata = makeData.metadata;
    }
    
    return rootSpec;
  } catch (error) {
    console.error('Failed to parse Make JSON:', error);
    return {
      type: 'FRAME',
      name: 'Make Parse Error',
      size: { w: 400, h: 300 },
      fills: [{ type: 'SOLID', color: { r: 1, g: 0.9, b: 0.9 }, opacity: 1 }],
      children: []
    };
  }
}