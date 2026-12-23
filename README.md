# ViewKiln Demos

Explore complete 800 × 480 applications. To start with a minimal project instead, use `vk new panel` or `vk new panel --template vue`.

| Project | Browser | Try it |
| --- | --- | --- |
| [KUMO](kumo) | React | Change fan speed and switch off the motor animation |
| [BLOOM](bloom) | React | Start, pause and scrub a pour-over timer |
| [HAVEN](haven) | React | Change the time and watch the tide |
| [UMBRA](umbra) | React | Align the eclipse and toggle the reticle |
| [SWITCHBACK](switchback) | React | Step through the trail and change views |
| LUMEN · [React](lumen-react) / [Vue](lumen-vue) | React or Vue | Set brightness and color temperature |
| [Tempo](tempo) | React | Drag the paper fan and start a focus session |

Run `vk new --list` with a CLI that includes this catalog. For example, `vk new light --demo lumen --template vue` copies a complete project. Alternatively enter any project directory above. With Node 22.13+ and a Web-enabled CLI on PATH, run

```sh
npm ci
npm run build
vk build --project . --strict
npm run dev
```

Vite outputs `dist/`. Device packages go to `dist-vk/`. Read compiler diagnostics and verify the target display, input, resources and services. [Tempo](tempo/README.md) uses a separate HMI entry and a C timer service. Its React prototype is a browser reference.

The CLI pins this repository as a submodule. [catalog.json](catalog.json) includes only deliverable project inputs. Keep each manifest and its npm lock in sync. Original code is [MIT licensed](LICENSE). Keep each project's `public/THIRD_PARTY_NOTICES.txt` with redistributed assets.
