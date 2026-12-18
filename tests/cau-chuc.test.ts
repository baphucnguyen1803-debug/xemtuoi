import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { RIG_IDS } from '../src/lib/rig'

type CauChucFile = {
  nhom: Array<{ id: string }>
  danh_cho: Record<string, string>
  chu_de: Record<string, string>
  cau_chuc: Array<{
    id: string
    nhom: string
    danh_cho: string
    chu_de: string[]
    noi_dung: string
  }>
  theo_con_giap: Array<{ id: string; con_giap: string; noi_dung: string }>
  cau_doi: Array<{ id: string; ve_1: string; ve_2: string }>
}

const BAN_WORDS = ['quẩy', 'xịn sò', 'cháy phố', 'flex', 'vibe']
const raw = readFileSync(path.resolve('data/cau-chuc.json'), 'utf8')
const data = JSON.parse(raw) as CauChucFile

function demChu(ve: string): number {
  return ve
    .trim()
    .split(/\s+/)
    .filter(Boolean).length
}

describe('data/cau-chuc.json', () => {
  it('đủ 72 câu theo người nhận, 12 câu theo con giáp, 6 cặp câu đối', () => {
    expect(data.cau_chuc).toHaveLength(72)
    expect(data.theo_con_giap).toHaveLength(12)
    expect(data.cau_doi).toHaveLength(6)
    expect(data.nhom).toHaveLength(6)
  })

  it('mỗi câu ≤ 115 ký tự; không từ lóng; không có "~"', () => {
    for (const c of data.cau_chuc) {
      expect(c.noi_dung.length, c.id).toBeLessThanOrEqual(115)
      expect(c.noi_dung.includes('~'), c.id).toBe(false)
      for (const w of BAN_WORDS) {
        expect(c.noi_dung.toLowerCase().includes(w), `${c.id} có từ lóng`).toBe(false)
      }
    }
    for (const c of data.theo_con_giap) {
      expect(c.noi_dung.length, c.id).toBeLessThanOrEqual(115)
      expect(c.noi_dung.includes('~')).toBe(false)
    }
  })

  it('mỗi nhóm có đủ 5 chủ đề', () => {
    const chuDeKeys = Object.keys(data.chu_de)
    expect(chuDeKeys).toHaveLength(5)
    for (const nhom of data.nhom) {
      const set = new Set<string>()
      for (const c of data.cau_chuc.filter((x) => x.nhom === nhom.id)) {
        for (const cd of c.chu_de) set.add(cd)
      }
      for (const cd of chuDeKeys) {
        expect(set.has(cd), `nhóm ${nhom.id} thiếu chủ đề ${cd}`).toBe(true)
      }
    }
  })

  it('mỗi vế câu đối đúng 7 chữ', () => {
    for (const cd of data.cau_doi) {
      expect(demChu(cd.ve_1), cd.id + ' ve_1').toBe(7)
      expect(demChu(cd.ve_2), cd.id + ' ve_2').toBe(7)
    }
  })

  it('id theo_con_giap khớp RIG_IDS (báo lệch, không tự sửa file)', () => {
    const ids = data.theo_con_giap.map((x) => x.id)
    const missingInCauChuc = RIG_IDS.filter((id) => !ids.includes(id))
    const extraOrWrong = ids.filter((id) => !(RIG_IDS as readonly string[]).includes(id))

    // Báo cáo rõ ràng cho chủ kênh
    if (missingInCauChuc.length || extraOrWrong.length) {
      const msg = [
        'Id con giáp trong data/cau-chuc.json lệch RIG_IDS.',
        `RIG_IDS thiếu trong file: ${missingInCauChuc.join(', ') || '(không)'}`,
        `Id trong file không thuộc RIG_IDS: ${extraOrWrong.join(', ') || '(không)'}`,
        'Gợi ý đã biết: Tý phải là "tys" (file đang "ty"); Tỵ phải là "tyr" (file đang "ti").',
        'Không tự sửa file câu chúc — nhờ Claude/chủ kênh sửa.',
      ].join('\n')
      throw new Error(msg)
    }

    expect(ids.sort()).toEqual([...RIG_IDS].sort())
  })
})
