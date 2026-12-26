import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAnhDeGui } from '../components/AnhDeGui'
import { ChonConGiap } from '../components/ChonConGiap'
import { HanhTrinh } from '../components/HanhTrinh'
import { TheoDoiKenh } from '../components/TheoDoiKenh'
import { NutQuayLai } from '../components/NutQuayLai'
import { ThanhDinhDay } from '../components/ThanhDinhDay'
import { textChiaSeVuiTet } from '../lib/chia-se'
import { DANG_THIEP, type ConGiapPose } from '../lib/con-giap-anh'
import { parseGiap, urlVuiTet } from '../lib/dieu-huong'
import { nhoGiap } from '../lib/hanh-trinh'
import { CON_GIAP_TEN, type RigId } from '../lib/rig'
import { vuiTet } from '../vui-tet/du-lieu'
import { STICKER_CANH, urlSticker, veSticker } from '../vui-tet/ve'

const DU_LIEU = vuiTet.sticker

/** Sticker con giáp — pattern: picker + live preview (page-patterns). */
export function ManSticker() {
  const [params] = useSearchParams()
  const giap = parseGiap(params.get('giap'))
  if (!giap) {
    return (
      <main>
        <NutQuayLai />
        <div className="card" style={{ marginTop: 16 }}>
          <h1>Bạn muốn sticker con gì?</h1>
          <p className="muted">Chạm một con giáp để làm sticker gửi Zalo.</p>
          <ChonConGiap den={(id) => urlVuiTet('sticker', id)} />
        </div>
        <HanhTrinh dangO="sticker" />
      </main>
    )
  }
  return <LamSticker key={giap} giap={giap} />
}

function LamSticker({ giap }: { giap: RigId }) {
  const [dang, setDang] = useState<ConGiapPose>('nhun_mung')
  /** null = câu hợp với dáng đang chọn; '' = không chữ. */
  const [chuChon, setChuChon] = useState<string | null>(null)
  const chu = chuChon ?? DU_LIEU.cau_theo_dang[dang]
  const ten = CON_GIAP_TEN[giap]
  const cauTuoi = DU_LIEU.cau_con_giap.replace('{ten}', ten)

  useEffect(() => nhoGiap(giap), [giap])

  const { anh, nut } = useAnhDeGui({
    ve: (canvas) => veSticker(canvas, { rigId: giap, dang, chu }),
    khoa: `${giap}|${dang}|${chu}`,
    tenFile: `sticker-${giap}-${dang.replace('_', '-')}.png`,
    tieuDe: 'Sticker con giáp',
    vanBan: textChiaSeVuiTet('sticker'),
    kieu: 'image/png',
    alt: `Sticker tuổi ${ten}${chu ? `: ${chu}` : ''}`,
    rong: STICKER_CANH,
    cao: STICKER_CANH,
    nutGui: 'Gửi sticker',
    suKienGui: 'gui_sticker',
    suKienTai: 'tai_sticker',
    khungClass: 'vt-sticker',
  })

  return (
    <main className="page-with-sticky">
      <NutQuayLai />
      <div className="card" style={{ marginTop: 16 }}>
        <div className="vt-dau">
          <h1>Sticker tuổi {ten}</h1>
          <Link className="btn-secondary" to="/sticker">
            Đổi tuổi
          </Link>
        </div>
        {anh}
        <h2>1. Chọn dáng</h2>
        <div className="vt-dang" role="group" aria-label="Chọn dáng">
          {DANG_THIEP.map((d) => (
            <button
              key={d.id}
              type="button"
              aria-pressed={dang === d.id}
              aria-label={d.ten}
              onClick={() => setDang(d.id)}
            >
              <img src={urlSticker(giap, d.id)} alt="" width={88} height={79} draggable={false} />
            </button>
          ))}
        </div>
        <h2>2. Chọn câu</h2>
        <div className="vt-cau" role="group" aria-label="Chọn câu">
          {[...DU_LIEU.cau, cauTuoi, ''].map((t) => (
            <button key={t || 'khong'} type="button" aria-pressed={chu === t} onClick={() => setChuChon(t)}>
              {t || 'Không chữ'}
            </button>
          ))}
        </div>
      </div>
      <TheoDoiKenh />
      <HanhTrinh vua="sticker" />
      <ThanhDinhDay className="sticky-cta">{nut}</ThanhDinhDay>
    </main>
  )
}
