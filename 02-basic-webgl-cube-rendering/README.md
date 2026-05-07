# Basic WebGL Cube Rendering

## Overview

This project implements a raw WebGL application that renders a red 3D cube in the browser. It demonstrates the core WebGL rendering pipeline without high-level graphics frameworks.

The implementation focuses on setting up a WebGL context, defining cube geometry, compiling vertex and fragment shaders, applying model-view-projection transformations, enabling depth testing, and rendering the cube with smooth lighting.

## Key Features

- Native WebGL rendering using HTML and JavaScript.
- Red cube with side length 1.0 unit.
- Camera placed along the Z-axis.
- Blue background.
- Smooth lighting using shader-based calculations.
- Time-based translation and rotation behavior.

## Main Concepts

- WebGLRenderingContext
- Vertex shader and fragment shader
- Vertex buffers and index buffers
- Model-view-projection matrices
- Depth testing
- Basic Phong-style lighting
- 3D coordinate systems

## Project Structure

```text
02-basic-webgl-cube-rendering/
├── README.md
└── src/
    ├── index.html
    └── script.js
```

## How to Run

From this project folder:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000/src/index.html
```

## Skills / Tags

`WebGL` `JavaScript` `HTML` `GLSL` `3D Rendering` `Shaders` `Transformation Matrix` `Lighting`
