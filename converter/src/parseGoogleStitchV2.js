/**
 * Google Stitch Parser V2
 * Enhanced HTML parsing with Tailwind CSS support and semantic mapping
 */

import { parse } from 'node-html-parser';
import * as tw from './utils/twMap.js';

/**
 * Parses custom CSS blocks from <style type="text/tailwindcss"> tags
 * @param {string} html - HTML content
 * @returns {Object} CSS rules map
 */
function parseCustomCSS(html) {
  const rules = {};
  
  // Extract <style type="text/tailwindcss"> blocks
  const styleRegex = /<style[^>]*type=["']text\/tailwindcss["'][^>]*>([\s\S]*?)<\/style>/gi;
  let match;
  
  while ((match = styleRegex.exec(html)) !== null) {
    const cssContent = match[1];
    
    // Parse CSS rules with a simple regex approach
    const ruleRegex = /\.([a-zA-Z][\w-]*)\s*\{([^}]+)\}/g;
    let ruleMatch;
    
    while ((ruleMatch = ruleRegex.exec(cssContent)) !== null) {
      const className = ruleMatch[1];
      const declarations = ruleMatch[2];
      
      const rule = {};
      
      // Parse CSS declarations
      const declRegex = /([a-zA-Z-]+)\s*:\s*([^;]+);?/g;
      let declMatch;
      
      while ((declMatch = declRegex.exec(declarations)) !== null) {
        const property = declMatch[1].trim();
        const value = declMatch[2].trim();
        rule[property] = value;
      }
      
      rules[className] = rule;
    }
  }
  
  return rules;
}

/**
 * Converts CSS color to RGB object
 * @param {string} color - CSS color value
 * @returns {{r: number, g: number, b: number, a?: number}}
 */
function parseColor(color) {
  if (!color) return { r: 0, g: 0, b: 0 };
  
  // Handle hex colors
  if (color.startsWith('#')) {
    const hex = color.slice(1);
    if (hex.length === 3) {
      return {
        r: parseInt(hex[0] + hex[0], 16) / 255,
        g: parseInt(hex[1] + hex[1], 16) / 255,
        b: parseInt(hex[2] + hex[2], 16) / 255
      };
    } else if (hex.length === 6) {
      return {
        r: parseInt(hex.substr(0, 2), 16) / 255,
        g: parseInt(hex.substr(2, 2), 16) / 255,
        b: parseInt(hex.substr(4, 2), 16) / 255
      };
    }
  }
  
  // Handle rgb() and rgba()
  const rgbMatch = color.match(/rgba?\(([^)]+)\)/);
  if (rgbMatch) {
    const values = rgbMatch[1].split(',').map(v => parseFloat(v.trim()));
    const result = {
      r: values[0] / 255,
      g: values[1] / 255,
      b: values[2] / 255
    };
    if (values.length > 3) result.a = values[3];
    return result;
  }
  
  // Handle CSS variables (basic support)
  if (color.startsWith('var(--')) {
    // Map common variables from the stitch.html
    const varMap = {
      'var(--color-darkest)': '#0F380F',
      'var(--color-dark)': '#306230', 
      'var(--color-light)': '#8BAC0F',
      'var(--color-lightest)': '#9BBC0F'
    };
    return parseColor(varMap[color] || '#000000');
  }
  
  return { r: 0, g: 0, b: 0 };
}

/**
 * Parses CSS transform rotation
 * @param {string} transform - CSS transform value
 * @returns {number} Rotation in degrees
 */
function parseRotation(transform) {
  if (!transform) return 0;
  const match = transform.match(/rotate\((-?\d+(?:\.\d+)?)deg\)/);
  return match ? parseFloat(match[1]) : 0;
}

/**
 * Parses CSS box-shadow into Figma effects
 * @param {string} boxShadow - CSS box-shadow value
 * @returns {Array} Array of effect objects
 */
function parseBoxShadow(boxShadow) {
  if (!boxShadow || boxShadow === 'none') return [];
  
  const effects = [];
  
  // Split multiple shadows by comma (but not inside rgba())
  const shadows = boxShadow.split(/,(?![^()]*\))/);
  
  for (const shadow of shadows) {
    const trimmed = shadow.trim();
    
    // Parse shadow: [inset] <x> <y> <blur> [<spread>] <color>
    const match = trimmed.match(/(inset\s+)?(-?\d+(?:px)?)\s+(-?\d+(?:px)?)\s+(-?\d+(?:px)?)(?:\s+(-?\d+(?:px)?))?\s+(.+)/);
    if (!match) continue;
    
    const isInset = !!match[1];
    const x = parseInt(match[2], 10);
    const y = parseInt(match[3], 10);
    const blur = parseInt(match[4], 10);
    const spread = match[5] ? parseInt(match[5], 10) : 0;
    const colorStr = match[6];
    
    const color = parseColor(colorStr);
    
    effects.push({
      type: isInset ? 'INNER_SHADOW' : 'DROP_SHADOW',
      color: { ...color, a: color.a || 0.25 },
      offset: { x, y },
      radius: blur,
      spread
    });
  }
  
  return effects;
}

/**
 * Parses CSS border into stroke
 * @param {string} border - CSS border value
 * @returns {Object|null} Stroke object
 */
function parseBorder(border) {
  if (!border || border === 'none') return null;
  
  // Parse "2px solid #9ca3af" format
  const match = border.match(/(\d+)px\s+solid\s+(.+)/);
  if (!match) return null;
  
  const weight = parseInt(match[1], 10);
  const color = parseColor(match[2]);
  
  return {
    type: 'SOLID',
    color: { ...color, a: color.a || 1 },
    strokeWeight: weight,
    strokeAlign: 'CENTER'
  };
}

/**
 * Extracts styles from element classes and custom CSS rules
 * @param {Object} element - HTML element
 * @param {Object} customCSS - Custom CSS rules
 * @returns {Object} Computed styles
 */
function extractStyles(element, customCSS) {
  const classes = element.getAttribute('class')?.split(/\s+/) || [];
  const styles = {
    backgroundColor: null,
    color: null,
    borderRadius: 0,
    rotation: 0,
    effects: [],
    strokes: [],
    layout: null,
    fontSize: 16,
    fontFamily: 'Roboto',
    padding: 0,
    width: null,
    height: null
  };
  
  // Apply custom CSS rules first
  for (const className of classes) {
    if (customCSS[className]) {
      const rule = customCSS[className];
      
      if (rule['background-color']) {
        styles.backgroundColor = parseColor(rule['background-color']);
      }
      if (rule['color']) {
        styles.color = parseColor(rule['color']);
      }
      if (rule['border-radius']) {
        const radius = rule['border-radius'];
        if (radius.includes(' ')) {
          // Handle "20px 20px 80px 20px" format
          const values = radius.split(/\s+/).map(v => parseInt(v, 10));
          styles.borderRadius = values;
        } else {
          styles.borderRadius = parseInt(radius, 10);
        }
      }
      if (rule['transform']) {
        styles.rotation = parseRotation(rule['transform']);
      }
      if (rule['box-shadow']) {
        styles.effects = parseBoxShadow(rule['box-shadow']);
      }
      if (rule['border']) {
        const stroke = parseBorder(rule['border']);
        if (stroke) styles.strokes = [stroke];
      }
      if (rule['padding']) {
        styles.padding = parseInt(rule['padding'], 10);
      }
      if (rule['font-family']) {
        styles.fontFamily = rule['font-family'].replace(/['"]|, monospace/g, '');
      }
      if (rule['width']) {
        styles.width = parseInt(rule['width'], 10);
      }
      if (rule['height']) {
        styles.height = parseInt(rule['height'], 10);
      }
    }
  }
  
  // Apply Tailwind utilities
  for (const className of classes) {
    // Layout
    if (className === 'flex') {
      styles.layout = { mode: 'HORIZONTAL', spacing: 0, mainAlign: 'MIN', crossAlign: 'MIN' };
    }
    if (tw.flexDirection[className]) {
      if (!styles.layout) styles.layout = {};
      styles.layout.mode = tw.flexDirection[className];
    }
    if (tw.justifyContent[className]) {
      if (!styles.layout) styles.layout = {};
      styles.layout.mainAlign = tw.justifyContent[className];
    }
    if (tw.alignItems[className]) {
      if (!styles.layout) styles.layout = {};
      styles.layout.crossAlign = tw.alignItems[className];
    }
    
    // Spacing
    const spacing = tw.parseSpacing(className);
    if (spacing) {
      if (!styles.layout) styles.layout = {};
      styles.layout.spacing = spacing;
    }
    
    const padding = tw.parsePadding(className);
    if (padding) {
      styles.padding = padding;
    }
    
    // Colors
    if (tw.colors[className]) {
      if (className.startsWith('bg-')) {
        styles.backgroundColor = parseColor(tw.colors[className]);
      } else if (className.startsWith('text-')) {
        styles.color = parseColor(tw.colors[className]);
      }
    }
    
    // Text sizes
    if (tw.textSizes[className]) {
      styles.fontSize = tw.textSizes[className];
    }
    
    // Border radius
    if (tw.borderRadius[className]) {
      styles.borderRadius = tw.borderRadius[className];
    }
    
    // Dimensions
    const arbitraryWidth = tw.parseArbitraryValue(className.match(/^w-\[([^\]]+)\]$/)?.[0]);
    if (arbitraryWidth) {
      styles.width = arbitraryWidth;
    } else if (tw.widths[className] && typeof tw.widths[className] === 'number') {
      styles.width = tw.widths[className];
    }
    
    const arbitraryHeight = tw.parseArbitraryValue(className.match(/^h-\[([^\]]+)\]$/)?.[0]);
    if (arbitraryHeight) {
      styles.height = arbitraryHeight;
    } else if (tw.heights[className] && typeof tw.heights[className] === 'number') {
      styles.height = tw.heights[className];
    }
  }
  
  return styles;
}

/**
 * Determines the appropriate node type based on element and styles
 * @param {Object} element - HTML element
 * @param {Object} styles - Computed styles
 * @param {boolean} hasText - Whether element has text content
 * @returns {string} Node type
 */
function determineNodeType(element, styles, hasText) {
  const tagName = element.tagName?.toLowerCase();
  const classes = element.getAttribute('class')?.split(/\s+/) || [];
  
  // Text elements
  if (hasText && (tagName === 'div' || tagName === 'span') && 
      (classes.includes('pixel-text') || classes.includes('text-center'))) {
    return 'TEXT';
  }
  
  // Ellipse/circular elements
  if (classes.includes('button-ab') || classes.includes('rounded-full') || 
      styles.borderRadius === 9999) {
    return 'ELLIPSE';
  }
  
  // Rectangles for specific UI elements
  if (classes.includes('start-select-button') || classes.includes('speaker-slit') ||
      classes.includes('d-pad') || tagName === 'hr') {
    return 'RECTANGLE';
  }
  
  // Frames for containers
  if (element.childNodes?.length > 0 || styles.layout || 
      classes.includes('gameboy-shell') || classes.includes('screen-bezel') ||
      classes.includes('screen-lcd')) {
    return 'FRAME';
  }
  
  // Default to rectangle
  return 'RECTANGLE';
}

/**
 * Converts HTML element to V2 node specification
 * @param {Object} element - HTML element
 * @param {Object} customCSS - Custom CSS rules
 * @returns {Object} V2 node specification
 */
function convertElement(element, customCSS) {
  if (element.nodeType !== 1) return null; // Only element nodes
  
  const styles = extractStyles(element, customCSS);
  const textContent = element.text?.trim();
  const hasText = !!textContent;
  
  const nodeType = determineNodeType(element, styles, hasText);
  const classes = element.getAttribute('class')?.split(/\s+/) || [];
  
  // Generate meaningful name
  let name = element.tagName?.toLowerCase();
  if (classes.length > 0) {
    const meaningfulClass = classes.find(c => 
      c.includes('gameboy') || c.includes('screen') || c.includes('button') || 
      c.includes('speaker') || c.includes('select') || c.includes('d-pad')
    );
    if (meaningfulClass) {
      name = meaningfulClass.split('-').map(w => 
        w.charAt(0).toUpperCase() + w.slice(1)
      ).join(' ');
    }
  }
  
  const baseSpec = { type: nodeType, name };
  
  // Add common properties
  if (styles.rotation) baseSpec.rotation = styles.rotation;
  if (styles.effects?.length) baseSpec.effects = styles.effects;
  if (styles.strokes?.length) baseSpec.strokes = styles.strokes;
  
  // Add fills
  if (styles.backgroundColor) {
    baseSpec.fills = [{
      type: 'SOLID',
      color: styles.backgroundColor,
      opacity: styles.backgroundColor.a || 1
    }];
  }
  
  // Type-specific properties
  switch (nodeType) {
    case 'TEXT': {
      baseSpec.text = textContent || 'Text';
      
      if (styles.fontSize || styles.fontFamily) {
        baseSpec.font = {};
        if (styles.fontFamily) {
          baseSpec.font.fontName = {
            family: styles.fontFamily === 'VT323' ? 'VT323' : 'Roboto',
            style: 'Regular'
          };
        }
        if (styles.fontSize) {
          baseSpec.font.size = styles.fontSize;
        }
        
        // Check for text-transform uppercase
        if (classes.includes('pixel-text')) {
          baseSpec.font.case = 'UPPER';
        }
      }
      
      if (styles.color) {
        const color = styles.color;
        baseSpec.color = `rgb(${Math.round(color.r*255)}, ${Math.round(color.g*255)}, ${Math.round(color.b*255)})`;
      }
      
      // Text alignment
      if (classes.includes('text-center')) {
        baseSpec.textAlignHorizontal = 'CENTER';
      }
      
      break;
    }
    
    case 'ELLIPSE': {
      // Size from styles or classes
      let size = { w: 50, h: 50 };
      if (classes.includes('button-ab')) {
        size = { w: 50, h: 50 };
      }
      if (styles.width) size.w = styles.width;
      if (styles.height) size.h = styles.height;
      baseSpec.size = size;
      break;
    }
    
    case 'RECTANGLE': {
      let size = { w: 100, h: 20 };
      
      // Specific sizes for known elements
      if (classes.includes('start-select-button')) {
        size = { w: 40, h: 10 };
      } else if (classes.includes('speaker-slit')) {
        size = { w: 4, h: 10 };
      } else if (classes.includes('d-pad')) {
        size = { w: 80, h: 80 };
      }
      
      if (styles.width) size.w = styles.width;
      if (styles.height) size.h = styles.height;
      baseSpec.size = size;
      
      if (styles.borderRadius) {
        baseSpec.cornerRadius = styles.borderRadius;
      }
      break;
    }
    
    case 'FRAME': {
      // Size from styles
      let size = { w: 200, h: 100 };
      if (classes.includes('gameboy-shell')) {
        size = { w: 430, h: 750 };
      } else if (classes.includes('screen-lcd')) {
        size = { w: 320, h: 400 };
      }
      
      if (styles.width) size.w = styles.width;
      if (styles.height) size.h = styles.height;
      baseSpec.size = size;
      
      // Auto Layout
      if (styles.layout) {
        baseSpec.layout = { ...styles.layout };
        if (typeof styles.padding === 'number') {
          baseSpec.layout.padding = styles.padding;
        } else if (typeof styles.padding === 'object') {
          baseSpec.layout.padding = styles.padding;
        }
      }
      
      if (styles.borderRadius) {
        baseSpec.cornerRadius = styles.borderRadius;
      }
      
      // Convert children
      const children = [];
      for (const child of element.childNodes) {
        const childSpec = convertElement(child, customCSS);
        if (childSpec) children.push(childSpec);
      }
      
      // Special handling for D-pad (create pseudo-elements)
      if (classes.includes('d-pad')) {
        children.push(
          {
            type: 'RECTANGLE',
            name: 'D-pad Horizontal',
            size: { w: 80, h: 26 },
            fills: [{ type: 'SOLID', color: { r: 0.22, g: 0.26, b: 0.32 }, opacity: 1 }],
            cornerRadius: 5
          },
          {
            type: 'RECTANGLE', 
            name: 'D-pad Vertical',
            size: { w: 26, h: 80 },
            fills: [{ type: 'SOLID', color: { r: 0.22, g: 0.26, b: 0.32 }, opacity: 1 }],
            cornerRadius: 5
          }
        );
      }
      
      baseSpec.children = children;
      break;
    }
  }
  
  return baseSpec;
}

/**
 * Main parser function for Google Stitch V2
 * @param {string} htmlString - HTML content
 * @returns {Object} V2 design tree root
 */
export function parseGoogleStitchV2(htmlString) {
  try {
    // This is Google Doc exported HTML with encoded content in paragraph spans
    // We need to extract and decode the actual HTML from the encoded text
    
    let actualHtml = '';
    
    // If this looks like a Google Doc export (has class="c0" spans), extract the HTML
    if (htmlString.includes('class="c0"')) {
      // Extract all the spans with c0 class content and combine them
      const spanRegex = /<span class="c0">([^<]*)<\/span>/g;
      let match;
      while ((match = spanRegex.exec(htmlString)) !== null) {
        actualHtml += match[1];
      }
      
      // Decode HTML entities
      actualHtml = actualHtml
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, '&')
        .replace(/&#39;/g, "'");
    } else {
      actualHtml = htmlString;
    }
    
    console.log('Extracted HTML length:', actualHtml.length);
    
    // Parse custom CSS from the extracted HTML
    const customCSS = parseCustomCSS(actualHtml);
    
    // Parse the actual HTML
    const root = parse(actualHtml);
    
    // Look for the body element in the decoded HTML
    const bodyElement = root.querySelector('body');
    
    if (!bodyElement) {
      throw new Error('No body element found in decoded HTML');
    }
    
    // Find the main gameboy shell element
    const gameboyShell = bodyElement.querySelector('.gameboy-shell');
    
    if (!gameboyShell) {
      throw new Error('No .gameboy-shell element found');
    }
    
    const rootSpec = convertElement(gameboyShell, customCSS);
    
    // Ensure it's a frame
    if (rootSpec.type !== 'FRAME') {
      return {
        type: 'FRAME',
        name: 'Stitch Import Root',
        size: { w: 430, h: 750 },
        layout: { mode: 'VERTICAL', padding: 20, spacing: 16 },
        children: [rootSpec]
      };
    }
    
    return rootSpec;
  } catch (error) {
    console.error('Failed to parse Stitch HTML:', error);
    return {
      type: 'FRAME',
      name: 'Stitch Parse Error',
      size: { w: 400, h: 300 },
      fills: [{ type: 'SOLID', color: { r: 1, g: 0.9, b: 0.9 }, opacity: 1 }],
      children: []
    };
  }
}