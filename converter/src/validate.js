#!/usr/bin/env node
import fs from "fs";
import { NodeTypes, PaintTypes, EffectTypes } from "./schemaV2.js";

/**
 * Validates a Design Tree V2 specification
 * @param {Object} spec - The design tree to validate
 * @returns {{valid: boolean, errors: string[]}}
 */
export function validateV2(spec) {
  const errors = [];

  function validateNode(node, path = 'root') {
    if (!node || typeof node !== 'object') {
      errors.push(`${path}: Node must be an object`);
      return;
    }

    // Check required type
    if (!node.type || !Object.values(NodeTypes).includes(node.type)) {
      errors.push(`${path}: Invalid or missing type. Expected one of: ${Object.values(NodeTypes).join(', ')}`);
      return;
    }

    // Validate common properties
    if (node.name && typeof node.name !== 'string') {
      errors.push(`${path}: name must be a string`);
    }
    
    if (node.rotation && typeof node.rotation !== 'number') {
      errors.push(`${path}: rotation must be a number`);
    }

    // Validate fills
    if (node.fills) {
      if (!Array.isArray(node.fills)) {
        errors.push(`${path}: fills must be an array`);
      } else {
        node.fills.forEach((fill, i) => {
          if (!fill.type || !Object.values(PaintTypes).includes(fill.type)) {
            errors.push(`${path}.fills[${i}]: Invalid fill type`);
          }
          if (fill.type === 'SOLID' && !fill.color) {
            errors.push(`${path}.fills[${i}]: SOLID fill must have color`);
          }
          if (fill.type === 'IMAGE' && !fill.imageRef) {
            errors.push(`${path}.fills[${i}]: IMAGE fill must have imageRef`);
          }
        });
      }
    }

    // Validate effects
    if (node.effects) {
      if (!Array.isArray(node.effects)) {
        errors.push(`${path}: effects must be an array`);
      } else {
        node.effects.forEach((effect, i) => {
          if (!effect.type || !Object.values(EffectTypes).includes(effect.type)) {
            errors.push(`${path}.effects[${i}]: Invalid effect type`);
          }
          if (!effect.color || !effect.offset || typeof effect.radius !== 'number') {
            errors.push(`${path}.effects[${i}]: Effect must have color, offset, and radius`);
          }
        });
      }
    }

    // Validate strokes
    if (node.strokes && !Array.isArray(node.strokes)) {
      errors.push(`${path}: strokes must be an array`);
    }

    // Type-specific validation
    switch (node.type) {
      case 'FRAME':
      case 'COMPONENT':
        if (node.layout) {
          validateLayout(node.layout, `${path}.layout`);
        }
        if (node.children) {
          if (!Array.isArray(node.children)) {
            errors.push(`${path}: children must be an array`);
          } else {
            node.children.forEach((child, i) => {
              validateNode(child, `${path}.children[${i}]`);
            });
          }
        }
        break;
      
      case 'RECTANGLE':
      case 'ELLIPSE':
        if (!node.size || !node.size.w || !node.size.h) {
          errors.push(`${path}: ${node.type} must have size with w and h`);
        }
        break;
      
      case 'TEXT':
        if (!node.text || typeof node.text !== 'string') {
          errors.push(`${path}: TEXT node must have text string`);
        }
        break;
      
      case 'GROUP':
        if (node.children && !Array.isArray(node.children)) {
          errors.push(`${path}: GROUP children must be an array`);
        }
        break;
    }

    function validateLayout(layout, layoutPath) {
      const validModes = ['HORIZONTAL', 'VERTICAL'];
      const validMainAligns = ['MIN', 'CENTER', 'MAX', 'SPACE_BETWEEN'];
      const validCrossAligns = ['MIN', 'CENTER', 'MAX'];
      
      if (layout.mode && !validModes.includes(layout.mode)) {
        errors.push(`${layoutPath}: Invalid layout mode: ${layout.mode}`);
      }
      if (layout.mainAlign && !validMainAligns.includes(layout.mainAlign)) {
        errors.push(`${layoutPath}: Invalid mainAlign: ${layout.mainAlign}`);  
      }
      if (layout.crossAlign && !validCrossAligns.includes(layout.crossAlign)) {
        errors.push(`${layoutPath}: Invalid crossAlign: ${layout.crossAlign}`);
      }
    }
  }

  validateNode(spec);
  return { valid: errors.length === 0, errors };
}

// CLI usage
if (import.meta.url === `file://${process.argv[1]}`) {
  const filePath = process.argv[2];
  if (filePath) {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const spec = JSON.parse(content);
      const result = validateV2(spec);
      
      if (result.valid) {
        console.log('✅ Valid Design Tree V2');
      } else {
        console.log('❌ Validation failed:');
        result.errors.forEach(error => console.log(`  - ${error}`));
        process.exit(1);
      }
    } catch (e) {
      console.error('❌ Failed to validate:', e.message);
      process.exit(1);
    }
  }
}