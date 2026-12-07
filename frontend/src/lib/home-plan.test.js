// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest'
import { freshState } from '../store/useStore.js'
import { seedHomePlan, homePlanIds, applyHomePlanUpdate, PLAN_HASH } from './home-plan.js'
import { EXIDX } from './exercises.js'
import { isOn } from './modules.js'
import { ownsNoDumbbells } from './dumbbells.js'
import PLAN from './home-plan.json' with { type: 'json' }

describe('home build seed (lib/home-plan.js)', () => {
  it('is off in a normal build: a fresh state has no routines', () => {
    expect(freshState().routines).toEqual([])
  })

  it('loads every routine, exercise and weekday of the plan', () => {
    const s = seedHomePlan(freshState())
    expect(s.routines.map(r => r.name)).toEqual(PLAN.routines.map(r => r.name))
    s.routines.forEach((r, i) => expect(r.ex).toHaveLength(PLAN.routines[i].ex.length))
    // Monday..Saturday each hold one routine, Sunday is the rest day.
    expect(Object.keys(s.week).sort()).toEqual(['1', '2', '3', '4', '5', '6'])
    const ids = new Set(s.routines.map(r => r.id))
    Object.values(s.week).forEach(v => v.forEach(id => expect(ids.has(id)).toBe(true)))
  })

  it('keeps supersets, intervals and progression rules', () => {
    const s = seedHomePlan(freshState())
    const all = s.routines.flatMap(r => r.ex)
    expect(all.filter(e => e.sg).length).toBeGreaterThan(20)
    expect(all.filter(e => e.sgCircuit?.mode === 'intervals')).toHaveLength(11)
    expect(all.filter(e => e.prog === 'ladder').length).toBeGreaterThan(0)
  })

  it('sets up a body-weight-only Home profile, no dumbbells, fewer modules', () => {
    const s = seedHomePlan(freshState())
    expect(s.equipProfiles).toHaveLength(1)
    expect(s.equipProfiles[0]).toMatchObject({ name: 'Home', equipment: [] })
    expect(s.activeEquipId).toBe(s.equipProfiles[0].id)
    expect(s.equipFilterOn).toBe(true)
    expect(ownsNoDumbbells(s)).toBe(true)
    expect(isOn(s, 'effort')).toBe(true)
    expect(isOn(s, 'body')).toBe(true)
    expect(isOn(s, 'plates')).toBe(false)
    expect(isOn(s, 'checkin')).toBe(false)
    expect(isOn(s, 'motivation')).toBe(false)
  })

  it('starts with the 68 kg weigh-in', () => {
    const s = seedHomePlan(freshState())
    expect(s.bodyweight).toHaveLength(1)
    expect(s.bodyweight[0].w).toBe(68)
  })

  it('needs no door or table', () => {
    const text = JSON.stringify(PLAN).toLowerCase()
    expect(text).not.toMatch(/door|frame|table/)
    expect(homePlanIds()).not.toContain('3506')
    expect(homePlanIds()).not.toContain('7745')
  })

  it('remembers which version of the plan it loaded', () => {
    const s = seedHomePlan(freshState())
    expect(s.homePlan.hash).toBe(PLAN_HASH)
    expect(s.homePlan.ids).toEqual(s.routines.map(r => r.id))
  })

  it('an update swaps the plan, keeps workouts, weigh-ins and routines made in the app', () => {
    const s = seedHomePlan(freshState())
    const oldIds = s.routines.map(r => r.id)
    s.routines.push({ id: 'mine', name: 'My stretch', ex: [{ id: '0463', sets: 1, mode: 'time', sec: 60 }] })
    s.workouts = [{ id: 'w1', date: '2026-12-07', routineId: oldIds[0], entries: [{ id: '0662', sets: [{ reps: 10, done: true }] }] }]
    s.dayPlan = { '2026-12-09': oldIds[1], '2026-12-10': 'mine' }
    s.homePlan.hash = 'older'
    const replaced = applyHomePlanUpdate(s)
    expect(replaced).toBe(PLAN.routines.length)
    expect(s.routines.filter(r => oldIds.includes(r.id))).toHaveLength(0)
    expect(s.routines.map(r => r.name)).toEqual(['My stretch', ...PLAN.routines.map(r => r.name)])
    expect(s.workouts).toHaveLength(1)
    expect(s.bodyweight[0].w).toBe(68)
    expect(s.dayPlan).toEqual({ '2026-12-10': 'mine' })
    expect(s.homePlan.hash).toBe(PLAN_HASH)
    const ids = new Set(s.routines.map(r => r.id))
    Object.values(s.week).forEach(v => v.forEach(id => expect(ids.has(id)).toBe(true)))
  })

  it('an install from before the plan was remembered (builds 1-2) is swapped by routine name', () => {
    const s = freshState()
    s.routines = [{ id: 'a', name: 'Upper A', ex: [] }, { id: 'b', name: 'Mon · Upper A', ex: [] }, { id: 'c', name: 'Mine', ex: [] }]
    s.week = { 1: ['a'], 2: ['c'] }
    expect(applyHomePlanUpdate(s)).toBe(2)
    expect(s.routines.map(r => r.name)).toEqual(['Mine', ...PLAN.routines.map(r => r.name)])
  })

  it('only names catalogue exercises', () => {
    homePlanIds().forEach(id => expect(EXIDX[id], id).toBeTruthy())
  })
})

describe('home build updates (lib/update.js)', () => {
  it('finds the APK and checksum the Home APK workflow publishes', async () => {
    const { pickApk, compareSemver } = await import('./update.js')
    const assets = [{ name: 'HomeGym-1.4.6004.apk' }, { name: 'HomeGym-1.4.6004.apk.sha256' }]
    const { apk, hash } = pickApk(assets, 'standard')
    expect(apk?.name).toBe('HomeGym-1.4.6004.apk')
    expect(hash?.name).toBe('HomeGym-1.4.6004.apk.sha256')
    // The workflow folds the run number into the patch: each build is newer, and so is upstream's next.
    expect(compareSemver('1.4.6004', '1.4.6003')).toBe(1)
    expect(compareSemver('1.4.7005', '1.4.6999')).toBe(1)
  })
})
