// Helper function to clone objects (needed for readonly properties)
function clone(val: any): any {
  const type = typeof val;
  if (val === null) {
    return null;
  } else if (type === 'undefined' || type === 'number' || type === 'string' || type === 'boolean') {
    return val;
  } else if (type === 'object') {
    if (val instanceof Array) {
      return val.map(x => clone(x));
    } else if (val instanceof Uint8Array) {
      return new Uint8Array(val);
    } else {
      let o: any = {};
      for (const key in val) {
        o[key] = clone(val[key]);
      }
      return o;
    }
  }
  throw 'unknown';
}

// Variation configurations based on design principles
const variationConfigs = [
  {
    name: 'Bold Contrast',
    colorShift: { r: 0.1, g: 0.1, b: 0.15 },
    opacity: 1.0,
    fontSizeMultiplier: 1.15,
    fontWeightShift: 100,
    spacingMultiplier: 1.1,
    rotation: 0,
  },
  {
    name: 'Minimal Refined',
    colorShift: { r: -0.05, g: -0.05, b: -0.05 },
    opacity: 0.95,
    fontSizeMultiplier: 0.9,
    fontWeightShift: -50,
    spacingMultiplier: 0.85,
    rotation: 0,
  },
  {
    name: 'Editorial Bold',
    colorShift: { r: 0.15, g: 0.05, b: 0.05 },
    opacity: 1.0,
    fontSizeMultiplier: 1.25,
    fontWeightShift: 200,
    spacingMultiplier: 1.2,
    rotation: 0,
  },
  {
    name: 'Subtle Elegance',
    colorShift: { r: 0.05, g: 0.1, b: 0.1 },
    opacity: 0.9,
    fontSizeMultiplier: 0.95,
    fontWeightShift: 0,
    spacingMultiplier: 1.05,
    rotation: 0,
  },
  {
    name: 'High Energy',
    colorShift: { r: 0.2, g: 0.1, b: -0.1 },
    opacity: 1.0,
    fontSizeMultiplier: 1.3,
    fontWeightShift: 150,
    spacingMultiplier: 1.15,
    rotation: 0.5,
  },
  {
    name: 'Soft Focus',
    colorShift: { r: -0.1, g: -0.05, b: 0.05 },
    opacity: 0.85,
    fontSizeMultiplier: 0.88,
    fontWeightShift: -100,
    spacingMultiplier: 0.9,
    rotation: 0,
  },
  {
    name: 'Dramatic Shift',
    colorShift: { r: 0.1, g: -0.1, b: 0.2 },
    opacity: 1.0,
    fontSizeMultiplier: 1.2,
    fontWeightShift: 100,
    spacingMultiplier: 1.1,
    rotation: -0.3,
  },
  {
    name: 'Refined Minimal',
    colorShift: { r: 0.05, g: 0.05, b: 0.05 },
    opacity: 0.92,
    fontSizeMultiplier: 0.92,
    fontWeightShift: -25,
    spacingMultiplier: 0.95,
    rotation: 0,
  },
];

// Recursively traverse and modify nodes
async function applyVariationToNode(
  node: SceneNode,
  config: typeof variationConfigs[0],
  iterationIndex: number
): Promise<void> {
  // Handle text nodes - load fonts first
  if (node.type === 'TEXT') {
    try {
      const fontName = node.fontName;
      if (typeof fontName !== 'symbol') {
        await figma.loadFontAsync(fontName);
        
        // Modify font size
        if (typeof node.fontSize === 'number') {
          const newSize = Math.max(8, Math.min(200, node.fontSize * config.fontSizeMultiplier));
          if (newSize !== node.fontSize) {
            node.fontSize = newSize;
          }
        }

        // Modify font weight if possible
        if (typeof node.fontWeight === 'number') {
          const newWeight = Math.max(100, Math.min(900, node.fontWeight + config.fontWeightShift));
          if (newWeight !== node.fontWeight) {
            try {
              await figma.loadFontAsync({
                family: fontName.family,
                style: fontName.style,
              });
              // Note: fontWeight is read-only, so we'd need to use setRangeFontWeight
              // For now, we'll modify other properties
            } catch (e) {
              // Font weight modification may not always work
            }
          }
        }
      }

      // Modify text fills
      if (node.fills && Array.isArray(node.fills) && node.fills.length > 0) {
        const fills = clone(node.fills);
        fills.forEach((fill: any) => {
          if (fill.type === 'SOLID' && fill.color) {
            fill.color.r = Math.max(0, Math.min(1, fill.color.r + config.colorShift.r));
            fill.color.g = Math.max(0, Math.min(1, fill.color.g + config.colorShift.g));
            fill.color.b = Math.max(0, Math.min(1, fill.color.b + config.colorShift.b));
            fill.opacity = fill.opacity ? fill.opacity * config.opacity : config.opacity;
          }
        });
        node.fills = fills;
      }
    } catch (e) {
      // Font loading failed, skip text modifications
      console.log('Font loading failed for node:', node.name);
    }
  }

  // Handle nodes with fills (rectangles, frames, etc.)
  if ('fills' in node && node.fills && Array.isArray(node.fills) && node.fills.length > 0) {
    const fills = clone(node.fills);
    fills.forEach((fill: any) => {
      if (fill.type === 'SOLID' && fill.color) {
        fill.color.r = Math.max(0, Math.min(1, fill.color.r + config.colorShift.r));
        fill.color.g = Math.max(0, Math.min(1, fill.color.g + config.colorShift.g));
        fill.color.b = Math.max(0, Math.min(1, fill.color.b + config.colorShift.b));
        if (fill.opacity !== undefined) {
          fill.opacity = Math.max(0, Math.min(1, fill.opacity * config.opacity));
        }
      }
    });
    node.fills = fills;
  }

  // Handle strokes
  if ('strokes' in node && node.strokes && Array.isArray(node.strokes) && node.strokes.length > 0) {
    const strokes = clone(node.strokes);
    strokes.forEach((stroke: any) => {
      if (stroke.type === 'SOLID' && stroke.color) {
        stroke.color.r = Math.max(0, Math.min(1, stroke.color.r + config.colorShift.r));
        stroke.color.g = Math.max(0, Math.min(1, stroke.color.g + config.colorShift.g));
        stroke.color.b = Math.max(0, Math.min(1, stroke.color.b + config.colorShift.b));
        if (stroke.opacity !== undefined) {
          stroke.opacity = Math.max(0, Math.min(1, stroke.opacity * config.opacity));
        }
      }
    });
    node.strokes = strokes;
  }

  // Modify opacity
  if ('opacity' in node && typeof node.opacity === 'number') {
    node.opacity = Math.max(0, Math.min(1, node.opacity * config.opacity));
  }

  // Apply subtle rotation for some variations
  if (config.rotation !== 0 && 'rotation' in node) {
    node.rotation = (node.rotation || 0) + config.rotation;
  }

  // Modify spacing for auto-layout frames
  if (node.type === 'FRAME' || node.type === 'COMPONENT' || node.type === 'INSTANCE') {
    const frame = node as FrameNode;
    
    // Modify padding
    if (frame.paddingLeft !== undefined) {
      frame.paddingLeft = frame.paddingLeft * config.spacingMultiplier;
    }
    if (frame.paddingRight !== undefined) {
      frame.paddingRight = frame.paddingRight * config.spacingMultiplier;
    }
    if (frame.paddingTop !== undefined) {
      frame.paddingTop = frame.paddingTop * config.spacingMultiplier;
    }
    if (frame.paddingBottom !== undefined) {
      frame.paddingBottom = frame.paddingBottom * config.spacingMultiplier;
    }

    // Modify item spacing
    if (frame.itemSpacing !== undefined) {
      frame.itemSpacing = frame.itemSpacing * config.spacingMultiplier;
    }

    // Modify gaps for grid layouts
    if (frame.counterAxisSpacing !== undefined && frame.counterAxisSpacing !== null) {
      frame.counterAxisSpacing = frame.counterAxisSpacing * config.spacingMultiplier;
    }
  }

  // Recursively process children
  if ('children' in node && node.children) {
    for (const child of node.children) {
      await applyVariationToNode(child, config, iterationIndex);
    }
  }
}

// Handle the command
if (figma.command === 'generate-iterations') {
  // Show the UI
  figma.showUI(__html__, {
    width: 300,
    height: 200,
    themeColors: true
  });
}

// Handle messages from the UI
figma.ui.onmessage = async (message: { type: string; iterations: number; spacing: number }) => {
  if (message.type === 'generate') {
    const { iterations, spacing } = message;

    // Check if there's a selection
    const selection = figma.currentPage.selection;

    if (selection.length === 0) {
      figma.notify('Please select a frame');
      return;
    }

    // Check if the selection is a Frame
    const selectedNode = selection[0];
    
    if (selectedNode.type !== 'FRAME') {
      figma.notify('Please select a frame');
      return;
    }

    const selectedFrame = selectedNode as FrameNode;
    const originalName = selectedFrame.name;
    const clones: FrameNode[] = [];

    // Create iterations with distinct variations
    for (let i = 0; i < iterations; i++) {
      // Clone the frame
      const clone = selectedFrame.clone();

      // Get variation config (cycle through available configs)
      const configIndex = i % variationConfigs.length;
      const config = variationConfigs[configIndex];

      // Apply variation to the cloned frame and all its children
      await applyVariationToNode(clone, config, i);

      // Calculate new X position
      const newX = selectedFrame.x + (selectedFrame.width + spacing) * (i + 1);
      clone.x = newX;
      clone.y = selectedFrame.y;

      // Rename the clone with variation name
      clone.name = `${originalName} - ${config.name}`;

      // Add to clones array
      clones.push(clone);
    }

    // Scroll and zoom into view
    figma.viewport.scrollAndZoomIntoView([selectedFrame, ...clones]);

    // Notify success
    figma.notify(`Created ${iterations} distinct variation${iterations !== 1 ? 's' : ''}`);
  }
};
