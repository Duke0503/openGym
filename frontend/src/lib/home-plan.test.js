// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest'
import { freshState } from '../store/useStore.js'
import { seedHomePlan, homePlanIds } from './home-plan.js'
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

  it('only names catalogue exercises', () => {
    homePlanIds().forEach(id => expect(EXIDX[id], id).toBeTruthy())
  })
})
