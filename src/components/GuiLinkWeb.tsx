import { useState } from 'react'
import { Send } from 'lucide-react'
import { isAbortError } from '../lib/chia-se'
import { siteUrl } from '../lib/duong-dan'
import { guiSuKien } from '../lib/ga'

/** Cách mở lại web dễ nhất với người ít rành máy: gửi link cho chính mình (hoặc người thân) qua Zalo. */
export function GuiLinkWeb() {
  const [nhac, setNhac] = useState('')

  async function saoChep(link: string) {
    try {
      await navigator.clipboard.writeText(link)
      setNhac('Đã sao chép link. Bạn mở Zalo rồi dán vào nhé.')
    } catch {
      setNhac(`Bạn chép link này gửi qua Zalo nhé: ${link}`)
    }
  }

  function bam() {
    const link = `${siteUrl()}/`
    guiSuKien('sao_chep_link')
    if (typeof navigator.share !== 'function') {
      void saoChep(link)
      return
    }
    navigator.share({ title: 'Xem tuổi 2027 · Lều báo Happy', url: link }).catch((e: unknown) => {
      if (!isAbortError(e)) void saoChep(link)
    })
  }

  return (
    <div className="card" style={{ marginTop: 16 }}>
      <h2 className="tieu-de-muc">Muốn mai mở lại web?</h2>
      <p style={{ margin: 0 }}>Bạn gửi link cho chính mình qua Zalo. Mai chạm vào link là vào lại được.</p>
      <button type="button" className="btn-secondary vt-rong" onClick={bam}>
        <Send size={20} aria-hidden="true" />
        Gửi link web
      </button>
      {nhac ? (
        <p role="status" style={{ margin: '12px 0 0', overflowWrap: 'anywhere' }}>
          <strong>{nhac}</strong>
        </p>
      ) : null}
    </div>
  )
}
