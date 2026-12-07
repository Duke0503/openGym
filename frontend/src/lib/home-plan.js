// The personal home build (VITE_HOME_PLAN=1, the `__HOME_PLAN__` define in vite.config.js): a phone
// app made for one plan, the no-equipment home plan in home-plan.json (built from my-plans/).
//
// A fresh install starts with that plan already loaded and its weekdays set, the starting body
// weight, a "Home" equipment profile with nothing but body weight (so search and swaps only offer
// what can be done at home), "I own no dumbbells" on, and only the modules a home plan uses. The
// app opens on the Plan page (App.jsx). Everything stays editable in Settings, and Reset everything
// seeds it again. Without the define none of this is compiled in.
//
// The plan updates with the app: `S.homePlan` remembers which version of the plan was loaded and
// which routines came from it. When an update brings a different plan, those routines are swapped
// for the new ones and the weekdays set again (applyHomePlanUpdate). Workouts, records and
// weigh-ins are never touched: history keeps what was done, the plan says what comes next.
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

// What identifies a version of the plan: its sessions and its week (not the export date or name).
const hashOf = str => {
  let h = 5381
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}
export const PLAN_HASH = hashOf(JSON.stringify([PLAN.routines, PLAN.week]))

// Home Gym builds 1 and 2 loaded the plan without remembering it: their routines are known by name.
const UNTRACKED_NAMES = new Set(['Upper A', 'Legs A', 'Cardio HIIT', 'Upper B', 'Legs B', 'Cardio (quiet) + core',
  'Mon · Upper A', 'Tue · Legs A', 'Wed · Cardio HIIT', 'Thu · Upper B', 'Fri · Legs B', 'Sat · Quiet cardio + core'])

/** Adds the plan's routines and weekdays to `s` and remembers them. */
function loadPlan(s) {
  s.routines = s.routines || []
  s.week = s.week || {}
  const { ids } = mergePlan(s, parsePlan(PLAN, s.unit || 'kg'), { schedule: true })
  s.scheduleMode = 'week'
  s.homePlan = { hash: PLAN_HASH, ids }
}

/** Seeds a fresh state (useStore freshState) with the home plan. Returns s. */
export function seedHomePlan(s) {
  loadPlan(s)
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

/** Whether this copy holds an older version of the plan than the app carries. Never mid-workout:
 *  the swap waits for the next start after it. */
export function homePlanOutdated(S) {
  return HOME_BUILD && !!S && !S.active && S.homePlan?.hash !== PLAN_HASH
}

/**
 * Swaps the plan's routines for the version in this app (a useStore update draft). Routines the
 * plan did not bring (made in the app) stay; workouts, records and weigh-ins are not touched.
 * Returns how many routines were replaced.
 */
export function applyHomePlanUpdate(s) {
  const tracked = Array.isArray(s.homePlan?.ids) ? new Set(s.homePlan.ids) : null
  const old = (s.routines || []).filter(r => (tracked ? tracked.has(r.id) : UNTRACKED_NAMES.has(r.name)))
  const gone = new Set(old.map(r => r.id))
  s.routines = (s.routines || []).filter(r => !gone.has(r.id))
  for (const d of Object.keys(s.week || {})) {
    const left = [].concat(s.week[d]).filter(id => !gone.has(id))
    if (left.length) s.week[d] = left
    else delete s.week[d]
  }
  for (const iso of Object.keys(s.dayPlan || {})) if (gone.has(s.dayPlan[iso])) delete s.dayPlan[iso]
  loadPlan(s)
  return old.length
}

/** The catalogue ids the plan uses, for trimming the bundled media (scripts/home-media-list.mjs). */
export const homePlanIds = () => [...new Set(PLAN.routines.flatMap(r => r.ex.flatMap(e => [e.id, ...(e.subs || [])])))]
