import { readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { RIG_IDS } from '../src/lib/rig'

const LIMIT = 1500 * 1024 // 1,5 MB (SPEC mục 7)
const DIR = path.resolve('public/models/congiap-rig')

describe('mô hình con giáp đã nén', () => {
  it('đủ 12 file .glb theo RIG_IDS', () => {
    const files = readdirSync(DIR).filter((f) => f.endsWith('.glb'))
    expect(files.sort()).toEqual([...RIG_IDS].map((id) => `${id}.glb`).sort())
  })

  it('mỗi mô hình ≤ 1,5 MB', () => {
    for (const id of RIG_IDS) {
      const size = statSync(path.join(DIR, `${id}.glb`)).size
      expect(size, `${id}.glb = ${size} bytes`).toBeLessThanOrEqual(LIMIT)
    }
  })
})
