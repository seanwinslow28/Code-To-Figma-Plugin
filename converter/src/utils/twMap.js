/**
 * Tailwind CSS Utility Mappings for Stitch HTML Parser
 * Maps common Tailwind classes to pixel/design values
 */

// Spacing scale (used for padding, margin, gap, etc.)
export const spacing = {
  '0': 0,
  '0.5': 2,
  '1': 4,
  '2': 8, 
  '3': 12,
  '4': 16,
  '5': 20,
  '6': 24,
  '7': 28,
  '8': 32,
  '9': 36,
  '10': 40,
  '11': 44,
  '12': 48,
  '14': 56,
  '16': 64,
  '20': 80,
  '24': 96,
  '28': 112,
  '32': 128,
  '36': 144,
  '40': 160,
  '44': 176,
  '48': 192,
  '52': 208,
  '56': 224,
  '60': 240,
  '64': 256,
  '72': 288,
  '80': 320,
  '96': 384
};

// Text sizes
export const textSizes = {
  'text-xs': 12,
  'text-sm': 14,
  'text-base': 16,
  'text-lg': 18,
  'text-xl': 20,
  'text-2xl': 24,
  'text-3xl': 30,
  'text-4xl': 36,
  'text-5xl': 48,
  'text-6xl': 60,
  'text-7xl': 72,
  'text-8xl': 96,
  'text-9xl': 128
};

// Border radius
export const borderRadius = {
  'rounded-none': 0,
  'rounded-sm': 2,
  'rounded': 4,
  'rounded-md': 6,
  'rounded-lg': 8,
  'rounded-xl': 12,
  'rounded-2xl': 16,
  'rounded-3xl': 24,
  'rounded-full': 9999
};

// Width utilities (common fixed sizes)
export const widths = {
  'w-0': 0,
  'w-1': 4, 'w-2': 8, 'w-3': 12, 'w-4': 16, 'w-5': 20, 'w-6': 24, 'w-8': 32,
  'w-10': 40, 'w-12': 48, 'w-16': 64, 'w-20': 80, 'w-24': 96, 'w-32': 128,
  'w-40': 160, 'w-48': 192, 'w-56': 224, 'w-64': 256,
  'w-1/2': '50%', 'w-1/3': '33.333333%', 'w-2/3': '66.666667%',
  'w-1/4': '25%', 'w-3/4': '75%', 'w-full': '100%'
};

// Height utilities  
export const heights = {
  'h-0': 0,
  'h-1': 4, 'h-2': 8, 'h-3': 12, 'h-4': 16, 'h-5': 20, 'h-6': 24, 'h-8': 32,
  'h-10': 40, 'h-12': 48, 'h-16': 64, 'h-20': 80, 'h-24': 96, 'h-32': 128,
  'h-40': 160, 'h-48': 192, 'h-56': 224, 'h-64': 256,
  'h-1/2': '50%', 'h-1/3': '33.333333%', 'h-2/3': '66.666667%', 
  'h-1/4': '25%', 'h-3/4': '75%', 'h-full': '100%', 'h-screen': '100vh'
};

// Colors (basic palette - expand as needed)
export const colors = {
  'bg-white': '#ffffff',
  'bg-black': '#000000',
  'bg-gray-50': '#f9fafb',
  'bg-gray-100': '#f3f4f6', 
  'bg-gray-200': '#e5e7eb',
  'bg-gray-300': '#d1d5db',
  'bg-gray-400': '#9ca3af',
  'bg-gray-500': '#6b7280',
  'bg-gray-600': '#4b5563',
  'bg-gray-700': '#374151',
  'bg-gray-800': '#1f2937',
  'bg-gray-900': '#111827',
  'text-white': '#ffffff',
  'text-black': '#000000',
  'text-gray-50': '#f9fafb',
  'text-gray-100': '#f3f4f6',
  'text-gray-900': '#111827'
};

// Flex direction mapping
export const flexDirection = {
  'flex-row': 'HORIZONTAL',
  'flex-col': 'VERTICAL'
};

// Justify content mapping (main axis)
export const justifyContent = {
  'justify-start': 'MIN',
  'justify-center': 'CENTER', 
  'justify-end': 'MAX',
  'justify-between': 'SPACE_BETWEEN'
};

// Align items mapping (cross axis)  
export const alignItems = {
  'items-start': 'MIN',
  'items-center': 'CENTER',
  'items-end': 'MAX'
};

/**
 * Extracts numeric value from arbitrary value classes like w-[430px], h-[750px]
 * @param {string} className - Class name to parse
 * @returns {number|null} Numeric value or null
 */
export function parseArbitraryValue(className) {
  if (!className || typeof className !== 'string') return null;
  const match = className.match(/\[(\d+)(?:px)?\]/);
  return match ? parseInt(match[1], 10) : null;
}

/**
 * Parses spacing classes like space-y-4, space-x-12, gap-8
 * @param {string} className - Spacing class
 * @returns {number|null} Spacing value or null
 */
export function parseSpacing(className) {
  // Handle space-y-N, space-x-N
  let match = className.match(/space-[xy]-(\d+)/);
  if (match) {
    const key = match[1];
    return spacing[key] || parseInt(key, 10) * 4; // fallback formula
  }
  
  // Handle gap-N
  match = className.match(/gap-(\d+)/);
  if (match) {
    const key = match[1];
    return spacing[key] || parseInt(key, 10) * 4;
  }
  
  return null;
}

/**
 * Parses padding/margin classes like p-4, px-6, py-2, pt-3, etc.
 * @param {string} className - Padding/margin class
 * @returns {Object|number|null} Padding object or single value
 */
export function parsePadding(className) {
  let match = className.match(/p-(\d+)/);
  if (match) {
    const value = spacing[match[1]] || parseInt(match[1], 10) * 4;
    return value; // single value for all sides
  }
  
  match = className.match(/px-(\d+)/);
  if (match) {
    const value = spacing[match[1]] || parseInt(match[1], 10) * 4;
    return { left: value, right: value, top: 0, bottom: 0 };
  }
  
  match = className.match(/py-(\d+)/);
  if (match) {
    const value = spacing[match[1]] || parseInt(match[1], 10) * 4;
    return { top: value, bottom: value, left: 0, right: 0 };
  }
  
  // Individual sides
  const sides = { pt: 'top', pr: 'right', pb: 'bottom', pl: 'left' };
  for (const [prefix, side] of Object.entries(sides)) {
    match = className.match(new RegExp(`${prefix}-(\\d+)`));
    if (match) {
      const value = spacing[match[1]] || parseInt(match[1], 10) * 4;
      return { [side]: value };
    }
  }
  
  return null;
}