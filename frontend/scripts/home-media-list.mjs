#!/usr/bin/env node
/* The personal home build (src/lib/home-plan.js) ships only the exercise media it can use:
 *   - animations for the plan's exercises, their planned substitutes and every rung of the skill
 *     ladders the plan climbs (lib/ladders.js), so a swap offered in the app has its animation;
 *   - stills for every body-weight exercise, so browsing what can be done at home has pictures.
 * Both include the other figure's drawing (femaleVariant / maleVariant). Everything else falls
 * back to the still or the dumbbell tile (components/Media.jsx), as on a missing file anywhere.
 *
 * Usage: node scripts/home-media-list.mjs <out.json>   writes { clips: [...], stills: [...] }
 * (file names), read by scripts/catalogue/stage-media.mjs as MEDIA_ONLY. */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '../..')
const out = process.argv[2]
if (!out) { console.error('usage: home-media-list.mjs <out.json>'); process.exit(2) }

const catDir = path.join(ROOT, 'catalogue/exercises')
const ex = Object.fromEntries(fs.readdirSync(catDir).filter(f => f.endsWith('.json'))
  .map(f => JSON.parse(fs.readFileSync(path.join(catDir, f), 'utf8'))).map(e => [e.id, e]))
const plan = JSON.parse(fs.readFileSync(path.join(HERE, '../src/lib/home-plan.json'), 'utf8'))

// The ladders, read from their source (lib/ladders.js imports the whole catalogue module).
const ladderSrc = fs.readFileSync(path.join(HERE, '../src/lib/ladders.js'), 'utf8')
const ladders = [...ladderSrc.matchAll(/steps:\s*\[([^\]]*)\]/g)].map(m => [...m[1].matchAll(/'(\d+)'/g)].map(x => x[1]))

const animated = new Set()
for (const r of plan.routines) for (const e of r.ex) {
  animated.add(e.id)
  for (const s of e.subs || []) animated.add(s)
  for (const l of ladders) if (l.includes(e.id)) l.forEach(id => animated.add(id))
}
const twins = id => [id, ex[id]?.femaleVariant, ex[id]?.maleVariant].filter(Boolean)
const clipIds = new Set([...animated].flatMap(twins))
const stillIds = new Set([...clipIds, ...Object.values(ex).filter(e => e.equipment === 'body weight').flatMap(e => twins(e.id))])

const missing = [...animated].filter(id => !ex[id])
if (missing.length) { console.error('not in the catalogue: ' + missing.join(', ')); process.exit(1) }
fs.writeFileSync(out, JSON.stringify({ clips: [...clipIds].sort().map(id => id + '.mp4'), stills: [...stillIds].sort().map(id => id + '.webp') }) + '\n')
console.log(`home media: ${clipIds.size} animations, ${stillIds.size} stills -> ${out}`)
