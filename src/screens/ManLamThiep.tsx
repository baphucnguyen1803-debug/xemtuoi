import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type CSSProperties,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { NutQuayLai } from '../components/NutQuayLai'
import { RIG_IDS, CON_GIAP_TEN, type RigId } from '../lib/rig'
import { urlConGiapAnh, urlThumbMau } from '../lib/con-giap-anh'
import { cauChucData, cauChucTheoConGiap, locCauChuc } from '../lib/cau-chuc'
import { nhomTuTenNguoiNhan } from '../lib/nhom-theo-ten'
import { MAU_THIEP_V1, type KhoThiep, type MauThiepId } from '../thiep/types'
import { guiTrenThiep, loadThiepDraft, saveThiepDraft } from '../thiep/thiep-state'
import { canvasToJpegDataUrl, veThiep } from '../thiep/veThiep'
import {
  CANH_BAO_LOI_DAI,
  CANH_BAO_TEN_DAI,
  MAX_LOI,
  MAX_TEN,
  NHAC_TEN_DAI,
  layoutThiepChu,
} from '../thiep/thiep-chu-layout'

/** Đo giả lập — cùng quy ước với test layout (M4 dùng layoutThiepChu). */
function measureApprox(text: string, fontPx: number, _w: 400 | 700): number {
  let w = 0
  for (const ch of [...text]) {
    const code = ch.codePointAt(0) ?? 0
    if (code > 0xffff) w += fontPx * 1.15
    else if (ch === 'W' || ch === 'M') w += fontPx * 0.82
    else if (code > 127) w += fontPx * 0.62
    else w += fontPx * 0.55
  }
  return w
}

function khoiPhucTuDraft() {
  const d = loadThiepDraft()
  if (!d) {
    return {
      mau: 'troi-xanh-mai-vang' as MauThiepId,
      kho: 'story' as KhoThiep,
      rigId: 'mui' as RigId,
      gui: '',
      tu: '',
      loiChuc: '',
      tuViet: false,
      cauDoiIdx: 0,
    }
  }
  let cauDoiIdx = 0
  if (d.mau === 'cau-doi' && d.ve1) {
    const i = cauChucData.cau_doi.findIndex((c) => c.ve_1 === d.ve1 && c.ve_2 === d.ve2)
    if (i >= 0) cauDoiIdx = i
  }
  const trongKho = cauChucData.cau_chuc.some((c) => c.noi_dung === d.loiChuc)
  const theoGiap = cauChucData.theo_con_giap.some((c) => c.noi_dung === d.loiChuc)
  return {
    mau: d.mau,
    kho: d.kho,
    rigId: d.rigId,
    gui: [...d.gui].slice(0, MAX_TEN).join(''),
    tu: [...d.tu].slice(0, MAX_TEN).join(''),
    loiChuc: d.loiChuc.slice(0, MAX_LOI),
    tuViet: !!(d.loiChuc && !trongKho && !theoGiap),
    cauDoiIdx,
  }
}

/** M4 — pattern: multi-step form on one scroll page (forms). */
export function ManLamThiep() {
  const navigate = useNavigate()
  const init = useMemo(() => khoiPhucTuDraft(), [])
  const [mau, setMau] = useState<MauThiepId>(init.mau)
  const [kho, setKho] = useState<KhoThiep>(init.kho)
  const [rigId, setRigId] = useState<RigId>(init.rigId)
  const [gui, setGui] = useState(init.gui)
  const [tu, setTu] = useState(init.tu)
  const [nhomId, setNhomId] = useState(cauChucData.nhom[0]?.id ?? '')
  const [nguoiChonNhom, setNguoiChonNhom] = useState(false)
  const [danhCho, setDanhCho] = useState('tat-ca')
  const [loiChuc, setLoiChuc] = useState(init.loiChuc)
  const [tuViet, setTuViet] = useState(init.tuViet)
  const [cauDoiIdx, setCauDoiIdx] = useState(init.cauDoiIdx)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [xemTo, setXemTo] = useState(false)
  const [hienThemCau, setHienThemCau] = useState(false)
  const [canhBaoTen, setCanhBaoTen] = useState('')
  const [toast, setToast] = useState('')
  const previewCanvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (sessionStorage.getItem('xemtuoi-lam-them') !== '1') return
    sessionStorage.removeItem('xemtuoi-lam-them')
    setToast('Thiệp mới — nhập tên người nhận')
    const oGui = document.getElementById('gui')
    oGui?.focus()
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(''), 2800)
    return () => window.clearTimeout(t)
  }, [toast])

  useEffect(() => {
    if (nguoiChonNhom) return
    const t = window.setTimeout(() => {
      const id = nhomTuTenNguoiNhan(gui)
      if (!id) return
      setNhomId(id)
      setDanhCho('tat-ca')
      setHienThemCau(false)
    }, 400)
    return () => window.clearTimeout(t)
  }, [gui, nguoiChonNhom])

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
  const guiVe = guiTrenThiep(gui)

  const cauDoi = cauChucData.cau_doi[cauDoiIdx]

  // Cảnh báo / chặn theo chính layoutThiepChu (sau fit)
  const layoutChu = useMemo(
    () =>
      layoutThiepChu({
        kho,
        mau,
        gui: guiVe,
        tu,
        loiChuc: tuViet ? loiChuc : loiHienThi,
        measure: measureApprox,
      }),
    [kho, mau, guiVe, tu, tuViet, loiChuc, loiHienThi],
  )
  const loiQuaDai = tuViet && layoutChu.loiQuaDai

  const cauHienThi = hienThemCau ? danhSachCau.slice(0, 12) : danhSachCau.slice(0, 3)

  function onTenPaste(e: ClipboardEvent<HTMLInputElement>, setter: (v: string) => void) {
    const pasted = e.clipboardData.getData('text')
    if ([...pasted].length > MAX_TEN) {
      e.preventDefault()
      setCanhBaoTen(CANH_BAO_TEN_DAI)
      setter([...pasted].slice(0, MAX_TEN).join(''))
    } else {
      setCanhBaoTen('')
    }
  }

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
            gui: guiVe,
            tu,
            loiChuc: loiHienThi,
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
  }, [mau, kho, rigId, guiVe, tu, loiHienThi, cauDoi, cauDoiIdx])

  function doiCauDoi() {
    setCauDoiIdx((i) => (i + 1) % cauChucData.cau_doi.length)
  }

  function doiCauKhac() {
    const pool = danhSachCau.filter((c) => !('_rieng' in c))
    if (pool.length === 0) return
    const pick = pool[Math.floor(Math.random() * pool.length)]
    setLoiChuc(pick.noi_dung)
    setTuViet(false)
  }

  function suaCauNay(noiDung: string) {
    setLoiChuc(noiDung.slice(0, MAX_LOI))
    setTuViet(true)
  }

  function xemThiep() {
    if (loiQuaDai) return
    saveThiepDraft({
      mau,
      kho,
      rigId,
      gui,
      tu,
      loiChuc: loiHienThi,
      ve1: mau === 'cau-doi' ? cauDoi?.ve_1 : undefined,
      ve2: mau === 'cau-doi' ? cauDoi?.ve_2 : undefined,
    })
    navigate('/gui-thiep')
  }

  return (
    <main style={{ paddingBottom: 100 }}>
      <canvas ref={previewCanvasRef} hidden aria-hidden="true" />

      <NutQuayLai />
      {toast ? (
        <p role="status" style={{ marginTop: 12, fontWeight: 700 }}>
          {toast}
        </p>
      ) : null}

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
              maxHeight: '85vh',
              borderRadius: 12,
              border: '3px solid var(--cream)',
            }}
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            className="btn-primary"
            style={{ marginTop: 12, maxWidth: 280 }}
            onClick={() => setXemTo(false)}
          >
            Đóng
          </button>
        </div>
      ) : null}

      <div className="card" style={{ marginTop: 16, padding: 8 }}>
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Ảnh thiệp xem trước"
            style={{
              width: '100%',
              height: '45vh',
              objectFit: 'contain',
              display: 'block',
              borderRadius: 12,
              background: 'var(--cream)',
            }}
          />
        ) : (
          <p className="muted" style={{ margin: 0, minHeight: '45vh', display: 'grid', placeItems: 'center' }}>
            Đang vẽ thiệp…
          </p>
        )}
      </div>

      <div className="card" style={{ marginTop: 12 }}>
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
                minHeight: 96,
                padding: 8,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                alignItems: 'stretch',
                background: mau === m.id ? 'var(--cream)' : 'var(--white)',
                borderColor: mau === m.id ? 'var(--navy)' : 'var(--teal)',
                textAlign: 'left',
                overflow: 'hidden',
              }}
              onClick={() => setMau(m.id)}
            >
              <img
                src={urlThumbMau(m.id)}
                alt={`Mẫu ${m.ten}`}
                width={240}
                height={427}
                style={{
                  width: '100%',
                  height: 120,
                  objectFit: 'contain',
                  borderRadius: 8,
                  display: 'block',
                  background: 'var(--cream)',
                }}
                draggable={false}
              />
              <span style={{ fontSize: 16, fontWeight: 700 }}>{m.ten}</span>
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
              minHeight: 48,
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
              minHeight: 48,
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
              aria-pressed={rigId === id}
              style={{
                minHeight: 88,
                padding: 6,
                borderRadius: 12,
                border: `2px solid ${rigId === id ? 'var(--navy)' : 'var(--teal)'}`,
                background: rigId === id ? 'var(--cream)' : 'var(--white)',
                cursor: 'pointer',
                font: 'inherit',
                fontSize: 16,
                fontWeight: 600,
                color: 'var(--navy)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
              }}
              onClick={() => setRigId(id)}
            >
              <img
                src={urlConGiapAnh(id, 'nhun_mung')}
                alt=""
                width={72}
                height={72}
                style={{ width: 64, height: 64, objectFit: 'contain' }}
                draggable={false}
              />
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
          maxLength={MAX_TEN}
          placeholder="VD: Bố mẹ"
          onChange={(e) => {
            setGui(e.target.value)
            setCanhBaoTen('')
          }}
          onPaste={(e) => onTenPaste(e, setGui)}
          onFocus={(e) => e.target.select()}
          style={inputStyle}
        />
        <p className="muted">
          {[...gui].length}/{MAX_TEN}
        </p>
        {MAX_TEN - [...gui].length <= 5 && [...gui].length > 0 ? (
          <p role="status" className="muted">
            {NHAC_TEN_DAI}
          </p>
        ) : null}
        <label htmlFor="tu" style={{ fontWeight: 600, display: 'block', marginTop: 12 }}>
          Từ
        </label>
        <input
          id="tu"
          value={tu}
          maxLength={MAX_TEN}
          placeholder="VD: Phúc"
          onChange={(e) => {
            setTu(e.target.value)
            setCanhBaoTen('')
          }}
          onPaste={(e) => onTenPaste(e, setTu)}
          onFocus={(e) => e.target.select()}
          style={inputStyle}
        />
        <p className="muted">
          {[...tu].length}/{MAX_TEN}
        </p>
        {MAX_TEN - [...tu].length <= 5 && [...tu].length > 0 ? (
          <p role="status" className="muted">
            {NHAC_TEN_DAI}
          </p>
        ) : null}
        {canhBaoTen ? (
          <p role="alert" style={{ color: 'var(--red)', fontSize: 16 }}>
            {canhBaoTen}
          </p>
        ) : null}
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <p className="muted">Bước 4/4 — Lời chúc</p>
        {mau === 'cau-doi' ? (
          <div style={{ marginBottom: 12 }}>
            <p>
              <strong>{cauDoi?.ve_1}</strong>
              <br />
              <strong>{cauDoi?.ve_2}</strong>
            </p>
            <button type="button" className="btn-secondary" onClick={doiCauDoi}>
              Đổi câu đối
            </button>
          </div>
        ) : null}
        <>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
              {cauChucData.nhom.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  className="btn-secondary"
                  aria-pressed={nhomId === n.id}
                  style={{
                    minHeight: 48,
                    fontSize: 16,
                    background: nhomId === n.id ? 'var(--cream)' : 'var(--white)',
                  }}
                  onClick={() => {
                    setNguoiChonNhom(true)
                    setNhomId(n.id)
                    setDanhCho('tat-ca')
                    setHienThemCau(false)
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
                style={{ minHeight: 48, fontSize: 16 }}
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
                    minHeight: 48,
                    fontSize: 16,
                    background: danhCho === id ? 'var(--cream)' : 'var(--white)',
                  }}
                  onClick={() => setDanhCho(id)}
                >
                  {cauChucData.danh_cho[id] ?? id}
                </button>
              ))}
            </div>
            {!tuViet ? (
              <>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8 }}>
                  {cauHienThi.map((c) => {
                    const chon = loiHienThi === c.noi_dung
                    return (
                      <li key={c.id}>
                        <div
                          style={{
                            width: '100%',
                            borderRadius: 12,
                            border: `2px solid ${chon ? 'var(--navy)' : 'var(--teal)'}`,
                            background: chon ? 'var(--cream)' : 'var(--white)',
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
                                fontSize: 16,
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
                              minHeight: 48,
                              border: 'none',
                              borderRadius: 0,
                              background: 'transparent',
                              boxShadow: 'none',
                              fontSize: 18,
                              display: 'flex',
                              gap: 8,
                              alignItems: 'flex-start',
                            }}
                            onClick={() => {
                              setLoiChuc(c.noi_dung)
                              setTuViet(false)
                            }}
                          >
                            <span
                              aria-hidden="true"
                              style={{
                                flexShrink: 0,
                                width: 24,
                                height: 24,
                                marginTop: 2,
                                borderRadius: '50%',
                                border: `2px solid ${chon ? 'var(--blue)' : 'var(--teal)'}`,
                                background: chon ? 'var(--blue)' : 'transparent',
                                color: 'var(--white)',
                                fontSize: 16,
                                lineHeight: '20px',
                                textAlign: 'center',
                              }}
                            >
                              {chon ? '✓' : ''}
                            </span>
                            <span>{c.noi_dung}</span>
                          </button>
                          {chon ? (
                            <div style={{ padding: '0 8px 8px' }}>
                              <button
                                type="button"
                                className="btn-secondary"
                                style={{ minHeight: 48, fontSize: 16 }}
                                onClick={() => suaCauNay(c.noi_dung)}
                              >
                                Sửa câu này
                              </button>
                            </div>
                          ) : null}
                        </div>
                      </li>
                    )
                  })}
                </ul>
                {!hienThemCau && danhSachCau.length > 3 ? (
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ width: '100%', marginTop: 8, minHeight: 48 }}
                    onClick={() => setHienThemCau(true)}
                  >
                    Xem thêm câu
                  </button>
                ) : null}
              </>
            ) : (
              <>
                <label htmlFor="tu-viet" style={{ fontWeight: 600 }}>
                  Tự viết (tối đa {MAX_LOI} ký tự)
                </label>
                <textarea
                  id="tu-viet"
                  value={loiChuc}
                  maxLength={MAX_LOI}
                  rows={4}
                  onChange={(e) => setLoiChuc(e.target.value.slice(0, MAX_LOI))}
                  style={{ ...inputStyle, minHeight: 120, resize: 'vertical' }}
                />
                <p className="muted">
                  {loiChuc.length}/{MAX_LOI}
                </p>
                {loiQuaDai ? (
                  <p role="alert" style={{ color: 'var(--red)', fontSize: 16 }}>
                    {CANH_BAO_LOI_DAI}
                  </p>
                ) : null}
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
                  if (!loiChuc) setLoiChuc(loiHienThi.slice(0, MAX_LOI))
                }}
              >
                Tự viết
              </button>
            </div>
        </>
      </div>

      {/* Thanh dưới: ảnh nhỏ + Xem thiệp; chạm ảnh → xem to */}
      <div
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 30,
          background: 'var(--white)',
          borderTop: '2px solid var(--teal)',
          padding: '10px 16px calc(10px + env(safe-area-inset-bottom, 0px))',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          maxWidth: 480,
          margin: '0 auto',
          boxShadow: '0 -4px 12px rgba(31, 58, 104, 0.12)',
        }}
      >
        <button
          type="button"
          onClick={() => previewUrl && setXemTo(true)}
          aria-label="Xem thiệp to"
          style={{
            height: 72,
            minWidth: 48,
            width: kho === 'story' ? 48 : Math.round(72 * (4 / 5)),
            aspectRatio: kho === 'story' ? '9 / 16' : '4 / 5',
            borderRadius: 8,
            overflow: 'hidden',
            border: '2px solid var(--navy)',
            background: 'var(--cream)',
            padding: 0,
            cursor: previewUrl ? 'pointer' : 'default',
            flexShrink: 0,
            minHeight: 48,
          }}
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt=""
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          ) : (
            <span style={{ fontSize: 16, color: 'var(--navy)' }}>…</span>
          )}
        </button>
        <button
          type="button"
          className="btn-primary"
          style={{ marginTop: 0, flex: 1 }}
          onClick={xemThiep}
          disabled={loiQuaDai}
          aria-disabled={loiQuaDai}
        >
          Xem thiệp
        </button>
      </div>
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
