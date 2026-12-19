import { describe, expect, it } from 'vitest'
import { LIEN_KET, laUrlHttps, lienKetConThieu } from '../src/config/lien-ket'

describe('lien-ket', () => {
  it('fanpage là URL https thật', () => {
    expect(LIEN_KET.fanpage).toBe('https://www.facebook.com/profile.php?id=100076225200656')
    expect(laUrlHttps(LIEN_KET.fanpage)).toBe(true)
    expect(lienKetConThieu()).toEqual([])
  })

  it('playlist được để trống', () => {
    expect(LIEN_KET.playlist12ConGiap).toBe('')
  })

  it('domain thiệp đã có', () => {
    expect(LIEN_KET.domainThiep).toBe('tuoi.tripleb.blog')
  })
})
