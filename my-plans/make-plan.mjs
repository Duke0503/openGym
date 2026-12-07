// v3: every muscle twice a week, ~10-20 sets per big muscle; towel + chair + wall (no door, no table); 6-15 push-ups; balanced; 68 kg.
import fs from 'node:fs'
const [catDir, out] = process.argv.slice(2)
const cat = id => JSON.parse(fs.readFileSync(`${catDir}/${id}.json`, 'utf8'))

const R = (id, sets, repsMin, reps, prog = 'steady', extra = {}) => ({ id, sets, repsMin, reps, prog, ...extra })
const H = (id, sets, sec, extra = {}) => ({ id, sets, mode: 'time', sec, prog: 'time', ...extra })
// Pair two exercises as a superset: do A then B, rest `rest` s, repeat.
const SS = (sg, name, rest, a, b) => [a, b].map(e => ({ ...e, sg, sgName: name, sgRest: rest }))
const solo = (e, rest) => ({ ...e, restSec: rest })
const S = (id, sg, rounds, circuit, sgName, sgRest) => ({ id, sets: rounds, mode: 'time', sec: circuit.work, sg, sgName, sgRest, sgCircuit: circuit })
const hiit = { mode: 'intervals', work: 30, rest: 30, rounds: 3 }
const easy = { mode: 'intervals', work: 40, rest: 20, rounds: 4 }

const routines = [
  { id: 'home-upper-a', name: 'Mon · Upper A', emoji: 'figureStrength', ex: [
    ...SS('ua1', 'Chest + back', 90,
      R('0662', 3, 6, 12, 'ladder', { note: 'Warm up 5 min first. Do A then B, then rest. Stop each set 1-2 reps before you fail.' }),
      R('3559', 3, 10, 15, 'steady', { note: 'Face down, towel taut overhead. Lift the chest, pull the towel to your upper chest, pulling it apart hard.' })),
    ...SS('ua2', 'Shoulders + lats', 90,
      R('2921', 3, 5, 10, 'ladder'),
      R('3497', 3, 10, 15, 'steady', { note: 'Smooth floor. Press down hard into the towel the whole way.' })),
    ...SS('ua3', 'Arms', 75,
      R('0129', 3, 8, 15, 'steady', { note: 'Hands on the edge of a chair pushed against the wall.' }),
      R('3752', 3, 10, 15, 'steady', { note: 'Your legs resist. Make every rep a hard pull, 2-3 s down.' })),
    ...SS('ua4', 'Side + rear shoulders', 60,
      R('3741', 3, 12, 15, 'steady', { note: 'Stand on the towel middle and pull the ends up and out as hard as you can.' }),
      R('4172', 3, 15, 20, 'steady', { note: 'Squeeze the shoulder blades together and hold 1 s at the top.' })),
    ...SS('ua5', 'Abs', 45, R('0147', 2, 15, 20), H('1246', 2, 20)),
  ]},
  { id: 'home-lower-a', name: 'Tue · Legs A', emoji: 'figureStrength', ex: [
    solo(R('1197', 4, 15, 25, 'ladder', { note: 'Warm up 5 min first. Slow: 3 s down, 1 s pause at the bottom, stand up fast.' }), 90),
    ...SS('la1', 'Quads + hamstrings', 90,
      R('0612', 3, 10, 12, 'steady', { side: true }),
      R('3395', 3, 8, 12, 'steady', { note: 'Socks or a towel under the heels on a smooth floor. Keep the hips up.' })),
    ...SS('la2', 'Glutes + calves', 60,
      R('2471', 3, 15, 20, 'ladder', { note: 'Squeeze 2 s at the top.' }),
      R('3390', 3, 15, 20, 'steady', { note: 'Balls of the feet on a stair or a thick book, hand on a chair.' })),
    ...SS('la3', 'Wall finisher', 60, H('0734', 2, 45), R('8536', 2, 15, 20)),
    ...SS('la4', 'Abs', 45, R('0276', 2, 10, 12), R('0687', 2, 16, 24)),
  ]},
  { id: 'home-cardio-hiit', name: 'Wed · Cardio HIIT', emoji: 'figureRun', ex: [
    ...['3094', '0514', '0630', '3556', '3109', '1160'].map(id => S(id, 'hiit', 3, hiit, 'HIIT 30/30', 60)),
  ]},
  { id: 'home-upper-b', name: 'Thu · Upper B', emoji: 'figureStrength', ex: [
    ...SS('ub1', 'Chest + back', 90,
      R('0279', 3, 6, 12, 'steady', { note: 'Warm up 5 min first. Feet on a chair or the sofa (chair against the wall).', subs: ['0662'] }),
      R('3828', 3, 12, 15, 'steady', { note: 'Pull the towel APART as hard as you can all rep: that tension is your weight. Squeeze 2 s at the chest.' })),
    ...SS('ub2', 'Chest + lats', 90,
      R('1311', 3, 8, 15),
      R('4831', 3, 10, 15, 'steady', { note: 'Kneeling. Press the towel into the floor and pull it back to your knees.' })),
    ...SS('ub3', 'Arms', 75,
      R('0283', 3, 5, 10, 'steady', { subs: ['1174'], note: 'Can\'t get 5? Use the knees version.' }),
      R('3830', 3, 10, 15)),
    ...SS('ub4', 'Rear + side shoulders', 60,
      R('2940', 3, 10, 12, 'steady', { side: true, note: 'Face down, arm in a Y, thumb up. Lift by squeezing the shoulder blade down and back. Hold 1 s.' }),
      R('3852', 3, 6, 10, 'steady', { side: true })),
    ...SS('ub5', 'Abs', 45, R('0872', 2, 12, 15), H('0715', 2, 30, { side: true })),
  ]},
  { id: 'home-lower-b', name: 'Fri · Legs B', emoji: 'figureStrength', ex: [
    solo(R('3743', 3, 8, 12, 'steady', { side: true, note: 'Warm up 5 min first. Back foot on a chair or the sofa. Slow on the way down.' }), 90),
    ...SS('lb1', 'Hamstrings + adductors', 75,
      R('10916', 3, 8, 12, 'steady', { side: true, note: 'Hand on the wall if you wobble.' }),
      R('2972', 3, 8, 12, 'steady', { side: true })),
    ...SS('lb2', 'Glutes + hamstrings', 75,
      R('0726', 3, 10, 15, 'steady', { side: true }),
      R('3498', 3, 8, 12, 'steady', { note: 'Heels on a towel: bridge up, slide the feet out and back in.' })),
    solo(R('10819', 3, 12, 20, 'steady', { side: true }), 45),
    ...SS('lb3', 'Abs + lower back', 45, R('0623', 2, 12, 16), H('0463', 2, 40)),
    solo(R('3436', 2, 12, 15), 45),
  ]},
  { id: 'home-cardio-easy', name: 'Sat · Quiet cardio + core', emoji: 'figureRun', ex: [
    ...['3636', '3930', '3360', '3699', '1471'].map(id => S(id, 'easy', 4, easy, 'Low-impact 40/20', 60)),
  ]},
]
const week = { 1: ['home-upper-a'], 2: ['home-lower-a'], 3: ['home-cardio-hiit'], 4: ['home-upper-b'], 5: ['home-lower-b'], 6: ['home-cardio-easy'] }

// ---- checks + weekly sets per muscle (direct = 1, secondary = 0.5) ----
let bad = 0; const vol = {}; const add = (m, v) => { vol[m] = (vol[m] || 0) + v }
const norm = m => ({ pectorals: 'chest', 'upper chest': 'chest', quadriceps: 'quads', 'lower abs': 'abs', abdominals: 'abs', core: 'abs', spine: 'lower back', trapezius: 'traps', 'upper back': 'upper back', rhomboids: 'upper back', 'inner thighs': 'adductors', shins: 'tibialis', brachialis: 'biceps', 'grip muscles': 'forearms', soleus: 'calves' }[m] || m)
for (const r of routines) {
  let sets = 0
  for (const e of r.ex) {
    let c; try { c = cat(e.id) } catch { console.log('MISSING', e.id); bad++; continue }
    if (c.equipment !== 'body weight') { console.log('NOT BW', e.id); bad++ }
    if (c.hold && e.mode !== 'time') { console.log('HOLD needs time', e.id); bad++ }
    for (const s of e.subs || []) { try { cat(s) } catch { console.log('MISSING sub', s); bad++ } }
    if (e.sgCircuit) continue
    sets += e.sets
    add(norm(c.target), e.sets); for (const m of c.secondaryMuscles || []) add(norm(m), e.sets / 2)
  }
  console.log(`${r.name.padEnd(24)} ${r.ex.length} exercises, ${sets || '-'} sets`)
}
console.log('\nWeekly sets per muscle (direct + half of secondary):')
console.log(Object.entries(vol).sort((a, b) => b[1] - a[1]).map(([m, v]) => `  ${m.padEnd(16)} ${v}`).join('\n'))
const plan = { opengym_plan: 1, exported: new Date().toISOString().slice(0, 10), name: 'Home v3: every muscle twice a week + cardio (towel, chair, wall)', unit: 'kg', week, routines, customEx: [] }
fs.writeFileSync(out, JSON.stringify(plan, null, 2) + '\n')
console.log(bad ? `\n${bad} problem(s)` : '\nOK -> ' + out)
