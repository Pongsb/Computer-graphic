# Interactive Computer Graphics

## Overview

This repository contains a collection of Interactive Computer Graphics projects focused on foundational graphics programming, WebGL rendering, shader-based visualization, animation control, 3D transformations, lighting models, clipping, and interactive scene rendering.

Each project demonstrates a specific graphics programming concept, starting from algorithmic warm-up tasks and progressing toward interactive WebGL-based 3D rendering.

## Technical Focus

Interactive Computer Graphics combines programming, mathematics, rendering algorithms, and GPU-oriented thinking to create visual applications. The projects in this repository demonstrate practical understanding of:

- algorithmic problem solving with Python
- raw WebGL programming without high-level graphics frameworks
- vertex and fragment shader development
- 3D object rendering
- time-based animation
- keyboard interaction
- lighting and shading models
- geometric transformations
- clipping and multi-object scene rendering

## Skills & Technologies

![Python](https://img.shields.io/badge/Python-Algorithm%20Design-blue)
![JavaScript](https://img.shields.io/badge/JavaScript-WebGL%20Programming-yellow)
![WebGL](https://img.shields.io/badge/WebGL-3D%20Rendering-orange)
![GLSL](https://img.shields.io/badge/GLSL-Shader%20Programming-purple)
![Computer Graphics](https://img.shields.io/badge/Computer%20Graphics-Rendering-green)
![3D Math](https://img.shields.io/badge/3D%20Math-Transformations-lightgrey)
![Animation](https://img.shields.io/badge/Animation-Time--Based%20Motion-red)
![Lighting](https://img.shields.io/badge/Lighting-Phong%20%2F%20Gouraud-blueviolet)

**Core skills:** `Python`, `JavaScript`, `WebGL`, `GLSL`, `Shader Programming`, `3D Rendering`, `Animation Loop`, `Keyboard Interaction`, `Lighting`, `Shading`, `Transformation`, `Clipping`, `Scene Rendering`, `Graphics Pipeline`

## Project Directory

| No. | Project | Topic | Purpose | Main Concepts | Skills / Tags |
|---:|---|---|---|---|---|
| 01 | [`01-prime-sequence-generator`](./01-prime-sequence-generator/) | Prime Sequence Generation | Practice clean algorithmic logic and Python environment setup | prime checking, list generation, output formatting, PEP 8 style | `Python`, `Algorithm Design`, `PEP 8`, `Problem Solving` |
| 02 | [`02-basic-webgl-cube-rendering`](./02-basic-webgl-cube-rendering/) | Basic WebGL Cube Rendering | Render a basic 3D cube using raw WebGL and custom shaders | canvas setup, WebGL context, vertex shader, fragment shader, cube geometry, camera setup | `WebGL`, `JavaScript`, `GLSL`, `3D Rendering`, `Graphics Pipeline` |
| 03 | [`03-webgl-animation-toggle`](./03-webgl-animation-toggle/) | WebGL Animation and Keyboard Toggle | Add time-based animation and user interaction to a WebGL scene | `requestAnimationFrame`, elapsed time, frame-rate independent motion, keyboard event handling, pause/resume state | `WebGL`, `Animation`, `Keyboard Input`, `Interactive Graphics` |
| 04 | [`04-interactive-webgl-renderer`](./04-interactive-webgl-renderer/) | Interactive WebGL Renderer | Build a more complete interactive graphics scene with multiple rendering features | flat shading, Gouraud shading, Phong shading, multiple lights, translate, rotate, scale, shear, clipping, multiple objects | `WebGL`, `GLSL`, `Lighting`, `Shading`, `Transformations`, `Clipping`, `Scene Rendering` |

## Skill Coverage Map

| Skill Area | 01 Prime Sequence | 02 WebGL Cube | 03 Animation Toggle | 04 Interactive Renderer |
|---|:---:|:---:|:---:|:---:|
| Python programming | ✓ |  |  |  |
| Algorithm design | ✓ |  |  |  |
| WebGL context setup |  | ✓ | ✓ | ✓ |
| JavaScript graphics programming |  | ✓ | ✓ | ✓ |
| Vertex and fragment shaders |  | ✓ | ✓ | ✓ |
| 3D cube/object rendering |  | ✓ | ✓ | ✓ |
| Time-based animation |  | ✓ | ✓ | ✓ |
| Keyboard interaction |  |  | ✓ | ✓ |
| Camera and projection setup |  | ✓ | ✓ | ✓ |
| Lighting and shading |  | ✓ | ✓ | ✓ |
| Flat / Gouraud / Phong shading |  |  |  | ✓ |
| Multiple lights |  |  |  | ✓ |
| Geometric transformations |  | ✓ | ✓ | ✓ |
| Clipping |  |  |  | ✓ |
| Multiple object rendering |  |  |  | ✓ |
| Interactive scene development |  |  | ✓ | ✓ |

## Repository Structure

```text
interactive-computer-graphics/
├── README.md
├── .gitignore
├── 01-prime-sequence-generator/
│   ├── README.md
│   └── src/
├── 02-basic-webgl-cube-rendering/
│   ├── README.md
│   └── src/
├── 03-webgl-animation-toggle/
│   ├── README.md
│   └── src/
└── 04-interactive-webgl-renderer/
    ├── README.md
    ├── src/
    └── assets/
```

## How to Run

### Project 01: Prime Sequence Generator

```bash
cd 01-prime-sequence-generator
python src/primes.py
```

### Projects 02–04: WebGL Projects

Run each WebGL project through a local HTTP server.

Example for Project 02:

```bash
cd 02-basic-webgl-cube-rendering
python -m http.server 8000
```

Then open:

```text
http://localhost:8000/src/index.html
```

For Project 03 and Project 04, use the same command inside each project folder.

