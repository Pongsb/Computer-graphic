# Interactive WebGL Renderer

## Overview

This project implements an interactive browser-based WebGL renderer for experimenting with shading, lighting, geometric transformations, clipping, multiple 3D objects, textures, and simple animation effects.

The renderer is designed as a compact graphics programming demonstration. It exposes scene controls through HTML input elements and updates the WebGL scene in real time.

## Key Features

- Multiple 3D models in one scene.
- Flat, Gouraud, Phong, and cartoon-style shading modes.
- Two configurable point lights with adjustable positions and colors.
- Per-object translate, rotate, scale, and shear controls.
- Per-object 3D clipping controls.
- Texture selection and procedural checker-style option.
- Camera preset controls.
- Optional fog and auto-spin animation.

## Main Concepts

- WebGL graphics pipeline
- GLSL vertex and fragment shaders
- Multiple shading models
- Multi-light illumination
- Model-view-projection transformation
- Normal transformation
- 3D clipping
- Texture mapping
- Multi-object rendering
- Interactive UI-driven rendering

## Project Structure

```text
04-interactive-webgl-renderer/
├── README.md
├── assets/
│   ├── js/
│   ├── model/
│   └── textures/
└── src/
    ├── index.html
    └── script.js
```

## How to Run

Because this project loads JSON model files and texture files, run it through a local HTTP server instead of opening the HTML file directly.

From this project folder:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000/src/index.html
```

## Skills / Tags

`WebGL` `JavaScript` `GLSL` `Shader Programming` `Phong Shading` `Gouraud Shading` `Flat Shading` `Lighting` `3D Transformations` `Clipping` `Texture Mapping` `Interactive Rendering`
