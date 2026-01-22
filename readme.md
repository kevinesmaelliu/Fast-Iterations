# Fast Iterations

> A Figma plugin that generates distinct visual variations of selected frames with unique styling, colors, typography, and spacing.

![Fast Iterations Plugin](https://github.com/yourusername/fast-iterations/assets/placeholder.png)

## Features

- **8 Distinct Visual Variations**: Each iteration applies a unique design style
  - Bold Contrast
  - Minimal Refined
  - Editorial Bold
  - Subtle Elegance
  - High Energy
  - Soft Focus
  - Dramatic Shift
  - Refined Minimal

- **Smart Property Modification**:
  - Color shifts (RGB adjustments)
  - Typography scaling (font sizes)
  - Spacing variations (padding, gaps, item spacing)
  - Opacity adjustments
  - Subtle rotations

- **Recursive Processing**: Automatically processes all nested layers within frames

- **Async Font Loading**: Safely handles font loading to prevent crashes

- **Design System Integration**: UI built with glassmorphism dark mode design system

## Installation

1. Clone this repository
2. Install dependencies: `npm install`
3. Build the plugin: `npm run build`
4. In Figma, go to `Plugins` → `Development` → `Import plugin from manifest…`
5. Select the `manifest.json` file from this repository

## Development

```bash
# Development mode (watches for changes)
npm run dev

# Build for production
npm run build

# Lint code
npm run lint
```

## Usage

1. Select a frame in Figma
2. Run the plugin: `Plugins` → `Development` → `Fast Iterations` → `Generate Iterations`
3. Choose the number of iterations (1-50)
4. Adjust spacing between iterations
5. Click "Generate"

The plugin will create distinct visual variations of your frame, each with unique styling applied recursively to all nested layers.

## Project Structure

```
fast-iterations/
├─ plugin/
│  ├─ code.ts          # Main plugin logic with variation system
│  ├─ esbuild.mjs      # Build configuration
│  └─ tsconfig.json
├─ ui/
│  ├─ ui.html          # Plugin UI with design system styling
│  ├─ src/             # React components (if needed)
│  └─ ...
├─ manifest.json       # Figma plugin manifest
└─ package.json
```

## Technical Details

- **Recursive Node Traversal**: Processes all children recursively
- **Async Font Loading**: Prevents crashes from missing fonts
- **Readonly Property Handling**: Uses cloning to modify readonly properties
- **Design System**: Dark mode glassmorphism UI

## References

- [Figma Plugin API Documentation](https://www.figma.com/plugin-docs/)
- [Editing Properties Guide](https://developers.figma.com/docs/plugins/editing-properties/)

## License

MIT
