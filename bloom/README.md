# BLOOM

From this directory, install the locked dependencies with `npm ci`. Start the Vite development server with `npm run dev`. Run `npm run build` to produce a browser distribution with notices.

With a Web-enabled ViewKiln CLI on PATH, run `vk build --project .` to compile the same entry for a device. Vite writes to `dist/` and the CLI writes to `dist-vk/`.

The browser uses React, Motion, Lucide and Fontsource. Check the target device capabilities separately. Keep [the notices](public/THIRD_PARTY_NOTICES.txt) with released assets and review them again after dependency updates.
