# Tempo

A paper fan timer with two 800 × 480 entry points. Run these commands in this project directory with Node 22.13+ and the Web CLI on PATH.

- `npm ci` and `npm run dev` start the React browser prototype. `npm run build` generates a standalone `dist/index.html`.
- `vk build --project . --strict` compiles `tempo.html` and `hmi/art/` into a device package under `dist-vk/`. After changing the fan or behavior, `npm run build:hmi` regenerates these inputs and builds again. Commit the generated HTML and SVGs with their sources.
- `src/Fan.tsx` and the presets feed both versions. The HMI has its own event and drawing bindings. It needs the timer service in `hmi/timer.c`, including the commands and properties in `vk.device.json`. A generic package viewer does not provide this service. The desktop service tracks the current session only.

## Native preview

Use CMake 3.19+ and a C compiler. Run the following from the Tempo directory in a recursive ViewKiln checkout. For a standalone project, append `-DVK_RUNTIME=/path/to/ViewKiln-Runtime` to the first command.

```sh
cmake -S hmi -B build
cmake --build build --config Release
```

The PC Host reserves one canvas for compositing (1,152,000 bytes of RGB565 + alpha), separate from the device workspace. It advances the timer once and requests one frame. Use the matching Runtime from the recursive checkout. It partitions isolated layers as needed, including when the rotated stamp appears during a page fade. Older SDKs without this support can fail during transitions.

`frames` reads lines such as `0 - 0 0` from standard input (milliseconds, input, x, y) and writes one complete RGB565 frame per line to standard output. Pass your package path as the first argument, default `dist-vk/tempo.vkp`. If the build includes the graphical `tempo` host, place `tempo.vkp` beside its executable. Select the ten-second preset to try start, pause, resume and reset.

Retain [third-party notices](public/THIRD_PARTY_NOTICES.txt) with distributions, including the embedded Tabler icons and fonts.
