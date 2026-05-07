# WebGL Animation Toggle

## Overview

This project extends a basic WebGL cube renderer with a frame-rate-independent animation loop and keyboard-based state control. The cube remains visible while the animation can be toggled between running and paused states.

The project demonstrates how interactive graphics programs update scene state over time using `requestAnimationFrame`, a browser time source, and event-driven keyboard input.

## Key Features

- Continuous render loop with `requestAnimationFrame`.
- Time-based animation using elapsed time or delta time.
- Keyboard toggle using the Space key.
- RUN / PAUSE state control.
- Visible state feedback through color or on-screen status text.
- Cube remains rendered while motion is paused.

## Main Concepts

- Animation loop design
- Frame-rate-independent motion
- Keyboard event handling
- Interactive state management
- WebGL rendering update cycle
- Shader-based visual feedback

## Project Structure

```text
03-webgl-animation-toggle/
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

Use the Space key to toggle between RUN and PAUSE.

## Skills / Tags

`WebGL` `JavaScript` `Animation Loop` `requestAnimationFrame` `Keyboard Input` `Interactive Graphics` `State Management`
