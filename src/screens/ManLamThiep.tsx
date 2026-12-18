import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { RIG_IDS, CON_GIAP_TEN, type RigId } from '../lib/rig'
import { cauChucData, cauChucTheoConGiap, locCauChuc } from '../lib/cau-chuc'
import { MAU_THIEP_V1, type KhoThiep, type MauThiepId } from '../thiep/types'
import { saveThiepDraft } from '../thiep/thiep-state'
import { canvasToJpegDataUrl, veThiep } from '../thiep/veThiep'

/** M4 — pattern: multi-step form on one scroll page (forms). */
export function ManLamThiep() {
  const navigate = useNavigate()
  const [mau, setMau] = useState<MauThiepId>('troi-xanh-mai-vang')
  const [kho, setKho] = useState<KhoThiep>('story')
  const [rigId, setRigId] = useState<RigId>('mui')
  const [gui, setGui] = useState('Bố mẹ')
  const [tu, setTu] = useState('')
  const [nhomId, setNhomId] = useState(cauChucData.nhom[0]?.id ?? '')
  const [danhCho, setDanhCho] = useState('tat-ca')
  const [loiChuc, setLoiChuc] = useState('')
  const [tuViet, setTuViet] = useState(false)
  const [cauDoiIdx, setCauDoiIdx] = useState(0)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [xemTo, setXemTo] = useState(false)
  const previewCanvasRef = useRef<HTMLCanvasElement>(null)

  const danhChoTrongNhom = useMemo(() => {
    const set = new Set(
      cauChucData.cau_chuc.filter((c) => c.nhom === nhomId).map((c) => c.danh_cho),
    )
    return [...set]
  }, [nhomId])

  const danhSachCau = useMemo(() => {
    const base = locCauChuc({
      nhomId,
      danhCho: danhCho === 'tat-ca' ? undefined : danhCho,
    })
    const rieng = cauChucTheoConGiap(rigId)
    if (!rieng) return base
    return [
      {
        id: `giap-${rieng.id}`,
        nhom: nhomId,
        danh_cho: danhCho === 'tat-ca' ? 'ban-be' : danhCho,
        chu_de: rieng.chu_de,
        noi_dung: rieng.noi_dung,
        _rieng: true as const,
      },
      ...base,
    ]
  }, [nhomId, danhCho, rigId])

  const loiHienThi =
    loiChuc ||
    danhSachCau[0]?.noi_dung ||
    cauChucData.cau_chuc[0]?.noi_dung ||
    ''

  const cauDoi = cauChucData.cau_doi[cauDoiIdx]

  // Preview sticky — debounce 200 ms khi đổi mẫu / con giáp / tên / câu
  useEffect(() => {
    const canvas = previewCanvasRef.current
    if (!canvas) return
    let cancelled = false
    const timer = window.setTimeout(() => {
      ;(async () => {
        try {
          await veThiep(canvas, {
            mau,
            kho,
            rigId,
            gui,
            tu,
            loiChuc: mau === 'cau-doi' ? '' : loiHienThi,
            ve1: mau === 'cau-doi' ? cauDoi?.ve_1 : undefined,
            ve2: mau === 'cau-doi' ? cauDoi?.ve_2 : undefined,
          })
          if (cancelled) return
          setPreviewUrl(canvasToJpegDataUrl(canvas, 0.85))
        } catch {
          if (!cancelled) setPreviewUrl(null)
        }
      })()
    }, 200)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [mau, kho, rigId, gui, tu, loiHienThi, cauDoi, cauDoiIdx])

  function doiCauKhac() {
    if (mau === 'cau-doi') {
      setCauDoiIdx((i) => (i + 1) % cauChucData.cau_doi.length)
      return
    }
    const pool = danhSachCau.filter((c) => !('_rieng' in c))
    if (pool.length === 0) return
    const pick = pool[Math.floor(Math.random() * pool.length)]
    setLoiChuc(pick.noi_dung)
    setTuViet(false)
  }

  function suaCauNay(noiDung: string) {
    setLoiChuc(noiDung.slice(0, 120))
    setTuViet(true)
  }

  function xemThiep() {
    saveThiepDraft({
      mau,
      kho,
      rigId,
      gui,
      tu,
      loiChuc: mau === 'cau-doi' ? '' : loiHienThi,
      ve1: mau === 'cau-doi' ? cauDoi?.ve_1 : undefined,
      ve2: mau === 'cau-doi' ? cauDoi?.ve_2 : undefined,
    })
    navigate('/gui-thiep')
  }

  return (
    <main>
      <canvas ref={previewCanvasRef} hidden aria-hidden="true" />

      <Link className="btn-secondary" to="/nam-sinh">
        Quay lại
      </Link>

      {/* Preview nhỏ dưới Quay lại — sticky ≤ 25% màn hình, cao tối đa 180 px */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          background: 'var(--sky)',
          padding: '8px 0',
          marginTop: 8,
          marginBottom: 8,
          borderBottom: '2px solid var(--teal)',
          maxHeight: '25vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
        }}
      >
        <div
          style={{
            height: 'min(180px, 22vh)',
            maxHeight: 180,
            width: 'auto',
            aspectRatio: kho === 'story' ? '9 / 16' : '4 / 5',
            borderRadius: 10,
            overflow: 'hidden',
            border: '2px solid var(--navy)',
            background: 'var(--cream)',
            flexShrink: 0,
          }}
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Xem trước thiệp"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          ) : (
            <div
              style={{
                height: '100%',
                minWidth: 80,
                display: 'grid',
                placeItems: 'center',
                color: 'var(--navy)',
                fontSize: 12,
                padding: 6,
                textAlign: 'center',
              }}
            >
              …
            </div>
          )}
        </div>
        <button
          type="button"
          className="btn-secondary"
          style={{ minHeight: 44, fontSize: 14 }}
          onClick={() => setXemTo(true)}
          disabled={!previewUrl}
        >
          Xem to
        </button>
      </div>

      {xemTo && previewUrl ? (
        <div
          role="dialog"
          aria-label="Xem thiệp to"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            background: 'rgba(31, 58, 104, 0.88)',
            display: 'grid',
            placeItems: 'center',
            padding: 16,
          }}
          onClick={() => setXemTo(false)}
        >
          <img
            src={previewUrl}
            alt="Thiệp xem to"
            style={{
              maxWidth: 'min(100%, 420px)',
              maxHeight: '90vh',
              borderRadius: 12,
              border: '3px solid var(--cream)',
            }}
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            className="btn-primary"
            style={{ marginTop: 12 }}
            onClick={() => setXemTo(false)}
          >
            Đóng
          </button>
        </div>
      ) : null}

      <div className="card" style={{ marginTop: 8 }}>
        <h1>Làm thiệp Tết</h1>
        <p className="muted">Bước 1/4 — Chọn mẫu thiệp</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {MAU_THIEP_V1.map((m) => (
            <button
              key={m.id}
              type="button"
              className="btn-secondary"
              aria-pressed={mau === m.id}
              style={{
                background: mau === m.id ? 'var(--cream)' : 'var(--white)',
                borderColor: mau === m.id ? 'var(--navy)' : 'var(--teal)',
                textAlign: 'left',
              }}
              onClick={() => setMau(m.id)}
            >
              {m.ten}
            </button>
          ))}
        </div>
        <p className="muted" style={{ marginTop: 12 }}>
          Khổ ảnh
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button
            type="button"
            className="btn-secondary"
            aria-pressed={kho === 'story'}
            style={{
              background: kho === 'story' ? 'var(--cream)' : 'var(--white)',
              borderColor: kho === 'story' ? 'var(--navy)' : 'var(--teal)',
            }}
            onClick={() => setKho('story')}
          >
            Dọc 9:16 (story)
          </button>
          <button
            type="button"
            className="btn-secondary"
            aria-pressed={kho === 'feed'}
            style={{
              background: kho === 'feed' ? 'var(--cream)' : 'var(--white)',
              borderColor: kho === 'feed' ? 'var(--navy)' : 'var(--teal)',
            }}
            onClick={() => setKho('feed')}
          >
            Vuông 4:5 (bảng tin)
          </button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <p className="muted">Bước 2/4 — Con giáp người nhận</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {RIG_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className="zodiac-placeholder"
              aria-pressed={rigId === id}
              style={{
                borderColor: rigId === id ? 'var(--navy)' : 'var(--teal)',
                cursor: 'pointer',
                font: 'inherit',
              }}
              onClick={() => setRigId(id)}
            >
              {CON_GIAP_TEN[id]}
            </button>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <p className="muted">Bước 3/4 — Gửi / Từ</p>
        <label htmlFor="gui" style={{ fontWeight: 600 }}>
          Gửi
        </label>
        <input
          id="gui"
          value={gui}
          onChange={(e) => setGui(e.target.value.slice(0, 40))}
          style={inputStyle}
        />
        <label htmlFor="tu" style={{ fontWeight: 600, display: 'block', marginTop: 12 }}>
          Từ
        </label>
        <input
          id="tu"
          value={tu}
          onChange={(e) => setTu(e.target.value.slice(0, 40))}
          style={inputStyle}
        />
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <p className="muted">Bước 4/4 — Lời chúc</p>
        {mau === 'cau-doi' ? (
          <>
            <p>
              <strong>{cauDoi?.ve_1}</strong>
              <br />
              <strong>{cauDoi?.ve_2}</strong>
            </p>
            <button type="button" className="btn-secondary" onClick={doiCauKhac}>
              Đổi câu đối
            </button>
          </>
        ) : (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
              {cauChucData.nhom.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  className="btn-secondary"
                  style={{
                    minHeight: 44,
                    background: nhomId === n.id ? 'var(--cream)' : 'var(--white)',
                  }}
                  onClick={() => {
                    setNhomId(n.id)
                    setDanhCho('tat-ca')
                  }}
                >
                  {n.ten}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
              <button
                type="button"
                className="btn-secondary"
                style={{ minHeight: 40 }}
                onClick={() => setDanhCho('tat-ca')}
              >
                Tất cả
              </button>
              {danhChoTrongNhom.map((id) => (
                <button
                  key={id}
                  type="button"
                  className="btn-secondary"
                  style={{
                    minHeight: 40,
                    background: danhCho === id ? 'var(--cream)' : 'var(--white)',
                  }}
                  onClick={() => setDanhCho(id)}
                >
                  {cauChucData.danh_cho[id] ?? id}
                </button>
              ))}
            </div>
            {!tuViet ? (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8 }}>
                {danhSachCau.slice(0, 8).map((c) => (
                  <li key={c.id}>
                    <div
                      style={{
                        width: '100%',
                        borderRadius: 12,
                        border: `2px solid ${
                          loiHienThi === c.noi_dung ? 'var(--navy)' : 'var(--teal)'
                        }`,
                        background: loiHienThi === c.noi_dung ? 'var(--cream)' : 'var(--white)',
                        overflow: 'hidden',
                      }}
                    >
                      {'_rieng' in c ? (
                        <div
                          style={{
                            width: '100%',
                            padding: '8px 12px 0',
                            color: 'var(--navy)',
                            fontWeight: 700,
                            fontSize: 15,
                          }}
                        >
                          Câu chúc riêng tuổi {CON_GIAP_TEN[rigId]}
                        </div>
                      ) : null}
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          whiteSpace: 'normal',
                          height: 'auto',
                          border: 'none',
                          borderRadius: 0,
                          background: 'transparent',
                          boxShadow: 'none',
                        }}
                        onClick={() => {
                          setLoiChuc(c.noi_dung)
                          setTuViet(false)
                        }}
                      >
                        {c.noi_dung}
                      </button>
                      <div style={{ padding: '0 8px 8px', display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ minHeight: 40, fontSize: 14 }}
                          onClick={() => suaCauNay(c.noi_dung)}
                        >
                          Sửa câu này
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <>
                <label htmlFor="tu-viet" style={{ fontWeight: 600 }}>
                  Tự viết (tối đa 120 ký tự)
                </label>
                <textarea
                  id="tu-viet"
                  value={loiChuc}
                  maxLength={120}
                  rows={4}
                  onChange={(e) => setLoiChuc(e.target.value.slice(0, 120))}
                  style={{ ...inputStyle, minHeight: 120, resize: 'vertical' }}
                />
                <p className="muted">{loiChuc.length}/120</p>
              </>
            )}
            <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn-secondary" onClick={doiCauKhac}>
                Đổi câu khác
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setTuViet(true)
                  if (!loiChuc) setLoiChuc(loiHienThi.slice(0, 120))
                }}
              >
                Tự viết
              </button>
            </div>
          </>
        )}
      </div>

      <button type="button" className="btn-primary" onClick={xemThiep}>
        Xem thiệp
      </button>
    </main>
  )
}

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 56,
  marginTop: 8,
  fontSize: 18,
  padding: '8px 12px',
  borderRadius: 12,
  border: '2px solid var(--teal)',
  color: 'var(--navy)',
  fontFamily: 'inherit',
}
