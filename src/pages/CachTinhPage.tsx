import { useEffect, useMemo } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { NutQuayLai } from '../components/NutQuayLai'
import { TheAmLich, TheMenhMau, TheTamTai, TheThaiTue, TheTuoiMuSao } from '../components/CachTinhThe'
import { viDuCachTinh } from '../lib/cach-tinh-vi-du'

const DISCLAIMER =
  'Nội dung theo quan niệm dân gian, chỉ nhằm mục đích tham khảo thông tin, không phải lời khuyên.'

/** Trang "Cách tính": mỗi mục một thẻ minh hoạ từng bước, ví dụ theo năm sinh trên URL (mặc định 1995). */
export function CachTinhPage() {
  const { hash } = useLocation()
  const [params] = useSearchParams()
  const vd = useMemo(() => viDuCachTinh(params), [params])

  useEffect(() => {
    if (!hash) return
    const id = hash.replace(/^#/, '')
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }, [hash])

  return (
    <main>
      <NutQuayLai />
      <div className="card" style={{ marginTop: 16 }}>
        <h1>Cách tính</h1>
        {vd.caNhan ? (
          <p className="ct-dan">Các ví dụ dưới đây tính theo {vd.amLich ? 'năm âm lịch' : 'năm sinh'} {vd.namSinh} của bạn.</p>
        ) : (
          <p className="ct-dan">
            Các ví dụ dưới đây tính cho người sinh năm {vd.namSinh}.{' '}
            <Link to="/nam-sinh" className="nguon-link" style={{ fontSize: 17 }}>
              Xem tuổi 2027
            </Link>{' '}
            để xem theo năm sinh của bạn.
          </p>
        )}
      </div>

      <TheAmLich vd={vd} />
      <TheTuoiMuSao vd={vd} />
      <TheThaiTue vd={vd} />
      <TheTamTai vd={vd} />
      <TheMenhMau vd={vd} />

      <div className="card" style={{ marginTop: 12 }}>
        <p className="ct-ghi">
          Cách tính được tham khảo từ các trang lịch âm và báo điện tử như Xem Lịch Âm, Ngày Đẹp, CafeF,
          Znews, VTC News, Thế Giới Di Động.
        </p>
        <p className="ct-ghi" style={{ marginBottom: 0 }}>
          {DISCLAIMER}
        </p>
      </div>
    </main>
  )
}
