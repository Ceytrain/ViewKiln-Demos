// Run only the local project's art exports, never the desktop bootstrap.
import { build } from 'esbuild'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

await mkdir('.local/hmi', {recursive:true})
const module = '.local/hmi/artwork.mjs'
await build({ entryPoints:['hmi/artwork.tsx'], outfile:module, bundle:true,
  packages:'external', platform:'node', format:'esm', jsx:'automatic' })
const { art, presets, ticks } = await import(pathToFileURL(module))
const { view, behavior } = await import('./screen.mjs')
const html = `<template>
${view(art, presets, ticks)}
</template>
<style>
${await readFile('hmi/style.css','utf8')}
</style>
<script>
${behavior()}
</script>
`
await writeFile('tempo.html', html)
