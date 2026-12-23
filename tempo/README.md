# Tempo

A paper fan timer with two 800 × 480 entry points. Run these commands in this project directory with Node 22.13+ and the Web CLI on PATH.

- `npm ci` and `npm run dev` start the React browser prototype. `npm run build` generates a standalone `dist/index.html`.
- `vk build --project . --strict` compiles `tempo.html` and `hmi/art/` into a device package under `dist-vk/`. After changing the fan or behavior, `npm run build:hmi` regenerates these inputs and builds again. Commit the generated HTML and SVGs with their sources.
- `src/Fan.tsx` and the presets feed both versions. The HMI has its own event and drawing bindings. It needs the timer service in `hmi/timer.c`, including the commands and properties in `vk.device.json`. A generic package viewer does not provide this service. The desktop service tracks the current session only.

## Native preview

With CMake 3.19+, a C compiler and the ViewKiln-Runtime source checkout, run

```sh
cmake -S hmi -B build -DVK_RUNTIME=/path/to/ViewKiln-Runtime
cmake --build build --config Release
```

The parent ViewKiln checkout supplies the default Runtime path. The PC Host reserves one canvas for compositing (1,152,000 bytes of RGB565 + alpha). This desktop policy is separate from the device workspace. `frames` reads lines such as `0 - 0 0` from standard input (milliseconds, input, x, y) and writes RGB565 frames to standard output. Pass your package path as the first argument, default `dist-vk/tempo.vkp`. If the build includes the graphical `tempo` host, place `tempo.vkp` beside its executable. Select the ten-second preset to try start, pause, resume and reset.

Retain [third-party notices](public/THIRD_PARTY_NOTICES.txt) with distributions, including the embedded Tabler icons and fonts.
