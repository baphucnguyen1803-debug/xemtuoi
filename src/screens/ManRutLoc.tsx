import { useEffect, useState } from 'react'
import { Gift } from 'lucide-react'
import { useAnhDeGui } from '../components/AnhDeGui'
import { HanhTrinh } from '../components/HanhTrinh'
import { TheoDoiKenh } from '../components/TheoDoiKenh'
import { NutQuayLai } from '../components/NutQuayLai'
import { textChiaSeVuiTet } from '../lib/chia-se'
import { assetUrl } from '../lib/duong-dan'
import { guiSuKien } from '../lib/ga'
import { useHomNay } from '../lib/use-hom-nay'
import { vuiTet } from '../vui-tet/du-lieu'
import { locHomNay, rutLoc, type LocHomNay } from '../vui-tet/loc'
import { LOC_H, LOC_W, veLoc } from '../vui-tet/ve'

const MO_MS = 650

/** Rút lộc Tết — pattern: single-focus action, then share result (page-patterns). */
export function ManRutLoc() {
  // Để web mở qua đêm: sang ngày mới thì có bao lì xì mới.
  return <RutLocTrongNgay key={useHomNay()} />
}

function RutLocTrongNgay() {
  const [loc, setLoc] = useState<LocHomNay | null>(() => locHomNay())
  const [dangMo, setDangMo] = useState(false)

  useEffect(() => {
    if (!dangMo) return
    const t = window.setTimeout(() => {
      setLoc(rutLoc())
      setDangMo(false)
    }, MO_MS)
    return () => window.clearTimeout(t)
  }, [dangMo])

  function bamRut() {
    if (dangMo) return
    setDangMo(true)
    guiSuKien('rut_loc')
  }

  return (
    <main>
      <NutQuayLai />
      {loc ? (
        <TheLoc loc={loc} />
      ) : (
        <div className="card rl" style={{ marginTop: 16 }}>
          <h1>Rút lộc Tết</h1>
          <p className="muted">Mỗi ngày một bao lì xì, mở ra một câu vui.</p>
          <div className={`rl-bao${dangMo ? ' rl-mo' : ''}`} aria-hidden="true" onClick={bamRut}>
            <span className="rl-nap" />
            <span className="rl-logo">
              <img src={assetUrl('images/logo/logo-leu-bao-happy.svg')} alt="" width={132} height={48} />
            </span>
          </div>
          <button type="button" className="btn-primary" onClick={bamRut} disabled={dangMo}>
            <Gift size={22} aria-hidden="true" />
            {dangMo ? 'Đang mở bao lì xì…' : 'Rút lộc hôm nay'}
          </button>
        </div>
      )}
      {loc ? <HanhTrinh key="xong" vua="rut-loc" /> : <HanhTrinh key="chua" dangO="rut-loc" />}
    </main>
  )
}

function TheLoc({ loc }: { loc: LocHomNay }) {
  const { ten, cau } = vuiTet.loc[loc.so]
  const { anh, nut } = useAnhDeGui({
    ve: (canvas) => veLoc(canvas, { rigId: loc.rigId, ten, cau }),
    khoa: `${loc.so}|${loc.rigId}`,
    tenFile: 'loc-tet-2027.jpg',
    tieuDe: 'Lộc Tết 2027',
    vanBan: textChiaSeVuiTet('rut-loc'),
    kieu: 'image/jpeg',
    alt: `${ten}: ${cau}`,
    rong: LOC_W,
    cao: LOC_H,
    nutGui: 'Gửi lộc',
    suKienGui: 'gui_loc',
    suKienTai: 'tai_anh_loc',
    khungClass: 'rl-anh',
  })
  return (
    <>
      <div className="card rl" style={{ marginTop: 16 }}>
        <h1>Lộc hôm nay của bạn</h1>
        <p className="muted">Mai bạn quay lại rút lộc mới nhé.</p>
        {anh}
      </div>
      {nut}
      <TheoDoiKenh />
    </>
  )
}
