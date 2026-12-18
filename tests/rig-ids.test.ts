import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { RIG_IDS } from '../src/lib/rig'

describe('RIG_IDS khớp vendor rigCore', () => {
  it('thứ tự và id giống export trong vendor/remotion-econ/src/rigCore.ts', () => {
    const src = readFileSync(
      path.resolve('vendor/remotion-econ/src/rigCore.ts'),
      'utf8',
    )
    const match = src.match(/export const RIG_IDS: RigId\[\] = \[([^\]]+)\]/)
    expect(match).toBeTruthy()
    const vendorIds = match![1]
      .split(',')
      .map((s) => s.replace(/['"\s]/g, ''))
      .filter(Boolean)
    expect(RIG_IDS).toEqual(vendorIds)
  })
})
