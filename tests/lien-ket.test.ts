import { describe, expect, it } from 'vitest'
import { LIEN_KET, lienKetConThieu } from '../src/config/lien-ket'

describe('lien-ket', () => {
  it('còn link "#" cho fanpage / messenger / playlist (chưa điền)', () => {
    expect(LIEN_KET.fanpage).toBe('#')
    expect(LIEN_KET.baoSaiMessenger).toBe('#')
    expect(LIEN_KET.playlist12ConGiap).toBe('#')
    expect(lienKetConThieu()).toEqual([
      'fanpage',
      'baoSaiMessenger',
      'playlist12ConGiap',
    ])
  })

  it('domain thiệp đã có', () => {
    expect(LIEN_KET.domainThiep).toBe('tuoi.tripleb.blog')
  })
})
