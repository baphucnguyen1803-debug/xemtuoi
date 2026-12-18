import { describe, expect, it } from 'vitest'
import { stripQueryBeforeSend } from '../src/lib/analytics'

describe('Vercel Analytics beforeSend', () => {
  it('bỏ query string khỏi URL', () => {
    const out = stripQueryBeforeSend({
      type: 'pageview',
      url: 'https://tuoi.tripleb.blog/ket-qua?nam=1990&gioi=nam&gui=Bo',
    })
    expect(out?.url).toBe('/ket-qua')
  })

  it('giữ hash, bỏ search', () => {
    const out = stripQueryBeforeSend({
      url: 'https://example.com/gui-thiep?loi=xin-chao#top',
    })
    expect(out?.url).toBe('/gui-thiep#top')
  })
})
