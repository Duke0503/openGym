// The personal home build (VITE_HOME_PLAN=1, the `__HOME_PLAN__` define in vite.config.js): a phone
// app made for one plan, the no-equipment home plan in home-plan.json (built from my-plans/).
//
// A fresh install starts with that plan already loaded and its weekdays set, the starting body
// weight, a "Home" equipment profile with nothing but body weight (so search and swaps only offer
// what can be done at home), "I own no dumbbells" on, and only the modules a home plan uses. The
// app opens on the Plan page (App.jsx). Everything stays editable in Settings, and Reset everything
// seeds it again. Without the define none of this is compiled in.
import PLAN from './home-plan.json' with { type: 'json' }
import { parsePlan, mergePlan } from './plan-share.js'
import { newProfile } from './equipment.js'
import { addWeighIn } from './weigh-ins.js'
import { todayISO } from './format.js'

/* global __HOME_PLAN__ */
/** True in the home build only; replaced at build time. */
export const HOME_BUILD = typeof __HOME_PLAN__ !== 'undefined' && __HOME_PLAN__ === true

/** Body weight on the day the plan was made, in kg: the first weigh-in. */
export const START_WEIGHT_KG = 68

// Modules a home plan has a use for; every other one starts off (Settings → Modules brings it back).
// Effort: how hard each set was (stop 1-2 reps short). Body: weigh-ins, for the fat-loss side.
const HOME_MODULES_ON = new Set(['effort', 'body'])
const ALL_MODULES = ['effort', 'plates', 'strength', 'videos', 'watch', 'checkin', 'body', 'health',
  'motivation', 'coach', 'integrations', 'community', 'seasonal']

/** Seeds a fresh state (useStore freshState) with the home plan. Returns s. */
export function seedHomePlan(s) {
  s.routines = s.routines || []
  s.week = s.week || {}
  mergePlan(s, parsePlan(PLAN, s.unit || 'kg'), { schedule: true })
  s.scheduleMode = 'week'
  s.weekStart = 1
  const home = newProfile('Home')
  s.equipProfiles = [home]
  s.activeEquipId = home.id
  s.equipFilterOn = true
  s.dumbbells = { ...(s.dumbbells || {}), none: { on: true, _ts: Date.now() } }
  s.modules = Object.fromEntries(ALL_MODULES.map(id => [id, HOME_MODULES_ON.has(id)]))
  if (!(s.bodyweight || []).length) addWeighIn(s, { d: todayISO(), w: START_WEIGHT_KG })
  return s
}

/** The catalogue ids the plan uses, for trimming the bundled media (scripts/home-media-list.mjs). */
export const homePlanIds = () => [...new Set(PLAN.routines.flatMap(r => r.ex.flatMap(e => [e.id, ...(e.subs || [])])))]
