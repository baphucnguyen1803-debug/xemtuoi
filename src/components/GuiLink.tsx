import { useState } from 'react'
import { Send } from 'lucide-react'
import { isAbortError } from '../lib/chia-se'
import { guiSuKien, type SuKienGa } from '../lib/ga'

type Props = {
  link: string
  tieuDe: string
  suKien: SuKienGa
  /** Chữ trên nút. */
  chu: string
  className: string
}

/** Nút gửi link: máy có bảng chia sẻ thì mở bảng, không có (Zalo, Facebook, máy tính) thì sao chép link. */
export function GuiLink({ link, tieuDe, suKien, chu, className }: Props) {
  const [nhac, setNhac] = useState('')

  async function saoChep() {
    try {
      await navigator.clipboard.writeText(link)
      setNhac('Đã sao chép link. Bạn mở Zalo rồi dán vào nhé.')
    } catch {
      setNhac(`Bạn chép link này gửi qua Zalo nhé: ${link}`)
    }
  }

  function bam() {
    guiSuKien(suKien)
    if (typeof navigator.share !== 'function') {
      void saoChep()
      return
    }
    navigator.share({ title: tieuDe, url: link }).catch((e: unknown) => {
      if (!isAbortError(e)) void saoChep()
    })
  }

  return (
    <>
      <button type="button" className={className} onClick={bam}>
        <Send size={20} aria-hidden="true" />
        {chu}
      </button>
      {nhac ? (
        <p role="status" className="nhac-luu">
          <strong>{nhac}</strong>
        </p>
      ) : null}
    </>
  )
}
