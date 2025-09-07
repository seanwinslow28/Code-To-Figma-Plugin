/**
 * Design Tree V2 Schema
 * Comprehensive type definitions for rich Figma node conversion
 */

/**
 * @typedef {Object} PaintSolid
 * @property {'SOLID'} type
 * @property {{r: number, g: number, b: number}} color - RGB values 0-1
 * @property {number} [opacity] - Optional opacity 0-1
 */

/**
 * @typedef {Object} PaintImage
 * @property {'IMAGE'} type
 * @property {string} imageRef - Key to lookup in root.images
 * @property {'FILL'|'FIT'|'TILE'|'STRETCH'} [scaleMode] - Image scaling mode
 */

/**
 * @typedef {PaintSolid | PaintImage} Paint
 */

/**
 * @typedef {Object} Effect
 * @property {'DROP_SHADOW'|'INNER_SHADOW'} type
 * @property {{r: number, g: number, b: number, a: number}} color - RGBA 0-1
 * @property {{x: number, y: number}} offset - Shadow offset
 * @property {number} radius - Blur radius
 * @property {number} [spread] - Spread (may be ignored if unsupported)
 */

/**
 * @typedef {Object} Stroke
 * @property {'SOLID'} type
 * @property {{r: number, g: number, b: number, a: number}} color - RGBA 0-1
 * @property {number} strokeWeight - Stroke thickness
 * @property {'INSIDE'|'OUTSIDE'|'CENTER'} [strokeAlign] - Stroke alignment
 */

/**
 * @typedef {Object} Layout
 * @property {'HORIZONTAL'|'VERTICAL'} [mode] - Auto Layout direction
 * @property {number | {top?: number, right?: number, bottom?: number, left?: number}} [padding] - Padding
 * @property {number} [spacing] - Item spacing
 * @property {'MIN'|'CENTER'|'MAX'|'SPACE_BETWEEN'} [mainAlign] - Primary axis alignment
 * @property {'MIN'|'CENTER'|'MAX'} [crossAlign] - Cross axis alignment
 */

/**
 * @typedef {Object} FontName
 * @property {string} family - Font family name
 * @property {string} style - Font style (Regular, Bold, etc.)
 */

/**
 * @typedef {Object} NodeBase
 * @property {string} [name] - Node name in Figma
 * @property {number} [rotation] - Rotation in degrees
 * @property {Stroke[]} [strokes] - Stroke styles
 * @property {Effect[]} [effects] - Shadow/glow effects
 * @property {Paint[]} [fills] - Fill paints (preferred over backgroundColor)
 * @property {string} [backgroundColor] - Hex color (converted to fills)
 */

/**
 * @typedef {NodeBase & {
 *   type: 'FRAME' | 'COMPONENT',
 *   size?: {w: number, h: number},
 *   layout?: Layout,
 *   cornerRadius?: number | [number, number, number, number],
 *   children?: NodeSpec[]
 * }} FrameNodeSpec
 */

/**
 * @typedef {NodeBase & {
 *   type: 'RECTANGLE',
 *   size: {w: number, h: number},
 *   cornerRadius?: number | [number, number, number, number]
 * }} RectSpec
 */

/**
 * @typedef {NodeBase & {
 *   type: 'ELLIPSE',
 *   size: {w: number, h: number}
 * }} EllipseSpec
 */

/**
 * @typedef {NodeBase & {
 *   type: 'TEXT',
 *   text: string,
 *   font?: {
 *     fontName?: FontName,
 *     size?: number,
 *     case?: 'UPPER' | 'LOWER' | 'TITLE' | 'ORIGINAL'
 *   },
 *   color?: string,
 *   textAlignHorizontal?: 'LEFT' | 'CENTER' | 'RIGHT'
 * }} TextSpec
 */

/**
 * @typedef {Object} GroupSpec
 * @property {'GROUP'} type
 * @property {string} [name]
 * @property {NodeSpec[]} [children]
 */

/**
 * @typedef {FrameNodeSpec | RectSpec | EllipseSpec | TextSpec | GroupSpec} NodeSpec
 */

/**
 * @typedef {FrameNodeSpec & {
 *   images?: Record<string, string>,
 *   metadata?: {
 *     components?: Record<string, any>
 *   }
 * }} RootSpec
 */

// Export default schema validation helpers
export const NodeTypes = {
  FRAME: 'FRAME',
  COMPONENT: 'COMPONENT', 
  RECTANGLE: 'RECTANGLE',
  ELLIPSE: 'ELLIPSE',
  TEXT: 'TEXT',
  GROUP: 'GROUP'
};

export const LayoutModes = {
  HORIZONTAL: 'HORIZONTAL',
  VERTICAL: 'VERTICAL'
};

export const AlignItems = {
  MIN: 'MIN',
  CENTER: 'CENTER', 
  MAX: 'MAX',
  SPACE_BETWEEN: 'SPACE_BETWEEN'
};

export const TextCase = {
  UPPER: 'UPPER',
  LOWER: 'LOWER',
  TITLE: 'TITLE',
  ORIGINAL: 'ORIGINAL'
};

export const PaintTypes = {
  SOLID: 'SOLID',
  IMAGE: 'IMAGE'
};

export const EffectTypes = {
  DROP_SHADOW: 'DROP_SHADOW',
  INNER_SHADOW: 'INNER_SHADOW'
};