import { NhuAnh } from '../components/NhuAnh'
import { KEY_MO_THIEP } from '../thiep/mo-thiep'
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { Baby, Briefcase, Check, Eye, Handshake, Heart, Smile, Users, type LucideIcon } from 'lucide-react'
import { NutQuayLai } from '../components/NutQuayLai'
import { ThuLai } from '../components/ThuLai'
import { khoPhien } from '../lib/kho-phien'
import { RIG_IDS, CON_GIAP_TEN, type RigId } from '../lib/rig'
import { rigIdFromLunarYear, tetSolarDate } from '../lib/amlich'
import {
  DANG_THIEP,
  dangMacDinhTheoMau,
  laDangHopLe,
  urlConGiapAnh,
  urlThumbMau,
  type ConGiapPose,
} from '../lib/con-giap-anh'
import {
  cauChucData,
  cauChucTheoConGiap,
  GIONG_MAC_DINH,
  GIONG_VAN,
  locCauChuc,
  type GiongVan,
} from '../lib/cau-chuc'
import { nhomTuTenNguoiNhan } from '../lib/nhom-theo-ten'
import {
  goiYBangMau,
  mauCuaBang,
  namSinhHopLe,
  type LoaiBangMau,
} from '../lib/bang-mau-thiep'
import { MAU_THIEP_V1, PHONG_CACH, type MauThiepId, type PhongCach } from '../thiep/types'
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

/** Thời gian chờ trước khi vẽ lại xem trước (≤ 150 ms). */
export const DEBOUNCE_XEM_TRUOC = 120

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

type TabId = 'mau' | 'giap' | 'mau-nhan' | 'loi'

const TABS: Array<{ id: TabId; ten: string }> = [
  { id: 'mau', ten: 'Mẫu' },
  { id: 'giap', ten: 'Con giáp' },
  { id: 'mau-nhan', ten: 'Màu' },
  { id: 'loi', ten: 'Lời chúc' },
]

const ICON_NHOM: Record<string, LucideIcon> = {
  'ong-ba-bo-me': Users,
  'vo-chong-nguoi-yeu': Heart,
  'anh-chi-em-ban-be': Smile,
  'sep-dong-nghiep': Briefcase,
  'khach-hang-doi-tac': Handshake,
  'con-chau': Baby,
}

function khoiPhucTuDraft() {
  const d = loadThiepDraft()
  if (!d) {
    return {
      mau: 'troi-xanh-mai-vang' as MauThiepId,
      rigId: 'mui' as RigId,
      gui: '',
      tu: '',
      loiChuc: '',
      giong: GIONG_MAC_DINH as GiongVan,
      dang: null as ConGiapPose | null,
      tuViet: false,
      cauDoiIdx: 0,
      loaiMau: 'goc' as LoaiBangMau,
      namSinh: '',
    }
  }
  let cauDoiIdx = 0
  if (d.mau === 'cau-doi' && d.ve1) {
    const i = cauChucData.cau_doi.findIndex((c) => c.ve_1 === d.ve1 && c.ve_2 === d.ve2)
    if (i >= 0) cauDoiIdx = i
  }
  const cauDaChon = cauChucData.cau_chuc.find((c) => c.noi_dung === d.loiChuc)
  const trongKho = !!cauDaChon
  const theoGiap = cauChucData.theo_con_giap.some((c) => c.noi_dung === d.loiChuc)
  return {
    giong: cauDaChon?.giong ?? GIONG_MAC_DINH,
    dang: laDangHopLe(d.dang) ? d.dang : null,
    mau: d.mau,
    rigId: d.rigId,
    gui: [...d.gui].slice(0, MAX_TEN).join(''),
    tu: [...d.tu].slice(0, MAX_TEN).join(''),
    loiChuc: d.loiChuc.slice(0, MAX_LOI),
    tuViet: !!(d.loiChuc && !trongKho && !theoGiap),
    cauDoiIdx,
    loaiMau: (d.mau_nhan?.loai ?? 'goc') as LoaiBangMau,
    namSinh: d.mau_nhan?.namSinh ? String(d.mau_nhan.namSinh) : '',
  }
}

/** Đổi tab xong thì đưa đầu bảng chọn lên sát dưới thanh tab, xem trước không bị đẩy. */
function cuonVeDauBang(moc: HTMLElement | null) {
  if (!moc) return
  const y = moc.getBoundingClientRect().top + window.scrollY
  if (window.scrollY > y) window.scrollTo({ top: y })
}

/** M4 — pattern: editor with sticky live preview + tabbed controls (page-patterns). */
export function ManLamThiep() {
  const navigate = useNavigate()
  const init = useMemo(() => khoiPhucTuDraft(), [])
  const [mau, setMau] = useState<MauThiepId>(init.mau)
  /** Lọc ô chọn mẫu theo phong cách; đổi bộ lọc không đổi mẫu đang chọn. */
  const [phongCach, setPhongCach] = useState<PhongCach | 'tat-ca'>('tat-ca')
  const [rigId, setRigId] = useState<RigId>(init.rigId)
  // null = chưa tự chọn: vẽ dáng mặc định theo mẫu.
  const [dangChon, setDangChon] = useState<ConGiapPose | null>(init.dang)
  const dang = dangChon ?? dangMacDinhTheoMau(mau)
  const [gui, setGui] = useState(init.gui)
  const [tu, setTu] = useState(init.tu)
  const [nhomId, setNhomId] = useState(cauChucData.nhom[0]?.id ?? '')
  const [nguoiChonNhom, setNguoiChonNhom] = useState(false)
  const [nhomTheoTen, setNhomTheoTen] = useState(false)
  const [moLuoiNhom, setMoLuoiNhom] = useState(false)
  const [giong, setGiong] = useState<GiongVan>(init.giong)
  const [loiChuc, setLoiChuc] = useState(init.loiChuc)
  const [tuViet, setTuViet] = useState(init.tuViet)
  const [cauDoiIdx, setCauDoiIdx] = useState(init.cauDoiIdx)
  const [loaiMau, setLoaiMau] = useState<LoaiBangMau>(init.loaiMau)
  const [namSinhRaw, setNamSinhRaw] = useState(init.namSinh)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  /** Hình của thiệp tải hỏng (thường do rớt mạng); lanVe tăng lên để vẽ lại. */
  const [veHong, setVeHong] = useState(false)
  const [lanVe, setLanVe] = useState(0)
  const [hienThemCau, setHienThemCau] = useState(false)
  const [canhBaoTen, setCanhBaoTen] = useState('')
  const [toast, setToast] = useState('')
  const [tab, setTab] = useState<TabId>('mau')
  const [dangGo, setDangGo] = useState(false)
  const [dangCuon, setDangCuon] = useState(false)
  const [caoThanh, setCaoThanh] = useState(88)
  const thanhRef = useRef<HTMLDivElement>(null)
  const [canFocusGui, setCanFocusGui] = useState(false)
  /** Đã bấm Xem thiệp khi ô Gửi còn trống: nhắc điền, kèm nút Vẫn xem thiệp. */
  const [nhacGui, setNhacGui] = useState(false)
  const previewCanvasRef = useRef<HTMLCanvasElement>(null)
  const mocBangRef = useRef<HTMLDivElement>(null)

  // Đo thanh "Xem thiệp" dính đáy để chừa chỗ cho lựa chọn cuối.
  useEffect(() => {
    const el = thanhRef.current
    if (!el) return
    const do_ = () => setCaoThanh(Math.ceil(el.getBoundingClientRect().height))
    do_()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(do_)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Màn thấp: cuộn trong vùng chọn thì thu xem trước (có độ trễ để không nhấp nháy).
  useEffect(() => {
    const khiCuon = () => {
      if (window.innerHeight > 720) {
        setDangCuon(false)
        return
      }
      const y = window.scrollY
      setDangCuon((cu) => (cu ? y > 8 : y > 48))
    }
    khiCuon()
    window.addEventListener('scroll', khiCuon, { passive: true })
    window.addEventListener('resize', khiCuon)
    return () => {
      window.removeEventListener('scroll', khiCuon)
      window.removeEventListener('resize', khiCuon)
    }
  }, [])

  useEffect(() => {
    if (khoPhien.getItem('xemtuoi-lam-them') !== '1') return
    khoPhien.removeItem('xemtuoi-lam-them')
    window.scrollTo(0, 0)
    setToast('Thiệp mới — nhập tên người nhận')
    setCanFocusGui(true)
  }, [])

  useEffect(() => {
    if (!canFocusGui) return
    document.getElementById('gui')?.focus()
    setCanFocusGui(false)
  }, [canFocusGui])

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
      setNhomTheoTen(true)
      setHienThemCau(false)
    }, 400)
    return () => window.clearTimeout(t)
  }, [gui, nguoiChonNhom])

  const namSinh = namSinhHopLe(namSinhRaw)
  const namSinhSai = namSinhRaw.trim().length >= 4 && namSinh === null
  const goiY = useMemo(() => goiYBangMau(rigId, namSinh), [rigId, namSinh])
  const mauNhan = useMemo(() => mauCuaBang(loaiMau, rigId, namSinh), [loaiMau, rigId, namSinh])
  const mauNhanKhoa = mauNhan?.join(',') ?? ''
  const tetNamSinh = useMemo(() => {
    if (!namSinh) return null
    try {
      return tetSolarDate(namSinh)
    } catch {
      return null
    }
  }, [namSinh])

  // Nhập năm sinh hợp lệ thì tự chọn con giáp của năm âm đó (mặc định sinh sau Tết).
  // Không chạy lúc mở lại từ bản nháp: giữ con giáp đã chọn trước đó.
  const namSinhTruoc = useRef(namSinh)
  useEffect(() => {
    if (namSinh && namSinh !== namSinhTruoc.current) setRigId(rigIdFromLunarYear(namSinh))
    namSinhTruoc.current = namSinh
  }, [namSinh])

  // Có tên rồi thì bỏ lời nhắc
  useEffect(() => {
    if (gui.trim()) setNhacGui(false)
  }, [gui])

  const danhSachCau = useMemo(() => {
    const base = locCauChuc({ nhomId, giong })
    const rieng = cauChucTheoConGiap(rigId)
    if (!rieng) return base
    return [
      {
        id: `giap-${rieng.id}`,
        nhom: nhomId,
        danh_cho: 'ban-be',
        chu_de: rieng.chu_de,
        noi_dung: rieng.noi_dung,
        _rieng: true as const,
      },
      ...base,
    ]
  }, [nhomId, giong, rigId])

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
        mau,
        gui: guiVe,
        tu,
        loiChuc: tuViet ? loiChuc : loiHienThi,
        measure: measureApprox,
      }),
    [mau, guiVe, tu, tuViet, loiChuc, loiHienThi],
  )
  const loiQuaDai = layoutChu.loiQuaDai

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
            rigId,
            dang: dangChon ?? undefined,
            gui: guiVe,
            tu,
            loiChuc: loiHienThi,
            ve1: mau === 'cau-doi' ? cauDoi?.ve_1 : undefined,
            ve2: mau === 'cau-doi' ? cauDoi?.ve_2 : undefined,
            mauNhan,
          })
          if (cancelled) return
          setPreviewUrl(canvasToJpegDataUrl(canvas, 0.85))
          setVeHong(false)
        } catch {
          if (cancelled) return
          setPreviewUrl(null)
          setVeHong(true)
        }
      })()
    }, DEBOUNCE_XEM_TRUOC)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
    // mauNhanKhoa thay cho mảng mauNhan để không vẽ lại khi mảng đổi tham chiếu
  }, [mau, rigId, dangChon, guiVe, tu, loiHienThi, cauDoi, cauDoiIdx, mauNhanKhoa, lanVe])

  function moTab(id: TabId) {
    setTab(id)
    cuonVeDauBang(mocBangRef.current)
  }

  function doiCauDoi() {
    setCauDoiIdx((i) => (i + 1) % cauChucData.cau_doi.length)
  }

  function chonNhom(id: string) {
    setNguoiChonNhom(true)
    setNhomTheoTen(false)
    setMoLuoiNhom(false)
    setNhomId(id)
    setHienThemCau(false)
  }

  function suaCauNay(noiDung: string) {
    setLoiChuc(noiDung.slice(0, MAX_LOI))
    setTuViet(true)
  }

  function xemThiep(boQuaGui = false) {
    if (loiQuaDai) return
    if (!boQuaGui && !gui.trim()) {
      setNhacGui(true)
      document.getElementById('gui')?.focus()
      return
    }
    saveThiepDraft({
      mau,
      rigId,
      dang: dangChon ?? undefined,
      gui,
      tu,
      loiChuc: loiHienThi,
      ve1: mau === 'cau-doi' ? cauDoi?.ve_1 : undefined,
      ve2: mau === 'cau-doi' ? cauDoi?.ve_2 : undefined,
      mau_nhan:
        loaiMau === 'goc'
          ? undefined
          : { loai: loaiMau, namSinh: namSinh ?? undefined, mau: mauNhan },
    })
    khoPhien.setItem(KEY_MO_THIEP, '1')
    navigate('/gui-thiep')
  }

  const oNhap = {
    onFocusCapture: () => setDangGo(true),
    onBlurCapture: () => setDangGo(false),
  }

  const nhomDangChon = cauChucData.nhom.find((n) => n.id === nhomId)
  const thuGonNhom = nhomTheoTen && !moLuoiNhom && !!nhomDangChon

  function theNhom(n: { id: string; ten: string }, onClick: () => void) {
    const Icon = ICON_NHOM[n.id] ?? Users
    const chon = nhomId === n.id
    return (
      <button
        key={n.id}
        type="button"
        className="lt-the"
        aria-pressed={chon}
        onClick={onClick}
      >
        {chon ? (
          <span className="lt-tick" aria-hidden="true">
            <Check size={16} strokeWidth={3} />
          </span>
        ) : null}
        <Icon size={32} strokeWidth={2} aria-hidden="true" />
        {n.ten}
      </button>
    )
  }

  function bang(id: TabId, children: ReactNode) {
    return (
      <div
        role="tabpanel"
        id={`bang-${id}`}
        aria-labelledby={`tab-${id}`}
        hidden={tab !== id}
        className="card"
        style={{ padding: 12 }}
      >
        {children}
      </div>
    )
  }

  return (
    <main className="lt-main" style={{ ['--lt-bar' as string]: `${caoThanh}px` }}>
      <canvas ref={previewCanvasRef} hidden aria-hidden="true" />

      <NutQuayLai />
      <h1 className="visually-hidden">Làm thiệp Tết</h1>
      {toast ? (
        <p role="status" style={{ margin: '8px 0 0', fontWeight: 700 }}>
          {toast}
        </p>
      ) : null}

      <div className="lt-dinh" data-vung="dinh">
        <div className="lt-hang-dinh">
        <div className={`lt-xem-truoc${dangCuon ? ' dang-cuon' : ''}${dangGo ? ' dang-go' : ''}`} data-vung="xem-truoc">
          <div className="lt-anh">
            {previewUrl ? (
              <NhuAnh tiLe="1080 / 1920">
                <img src={previewUrl} alt="Ảnh thiệp xem trước" />
              </NhuAnh>
            ) : (
              <p className="muted" style={{ margin: 0 }}>
                {veHong ? 'Không tải được hình.' : 'Đang vẽ thiệp…'}
              </p>
            )}
          </div>
        </div>
        <div className="lt-ten" data-vung="ten-nguoi">
          <div>
            <label htmlFor="gui">Gửi</label>
            <input
              id="gui"
              value={gui}
              maxLength={MAX_TEN}
              placeholder="VD: Bố mẹ"
              aria-describedby={nhacGui ? 'nhac-gui' : undefined}
              aria-invalid={nhacGui}
              onChange={(e) => {
                setGui(e.target.value)
                setCanhBaoTen('')
              }}
              onPaste={(e) => onTenPaste(e, setGui)}
              onFocus={(e) => e.target.select()}
              className="lt-o-nhap"
            />
          </div>
          {nhacGui ? (
            <p className="lt-nhac" role="alert" id="nhac-gui">
              Bạn chưa điền ô “Gửi”.
            </p>
          ) : null}
          <div>
            <label htmlFor="tu">Từ</label>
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
              className="lt-o-nhap"
            />
          </div>
          {nhacGui ? (
            <button type="button" className="btn-secondary lt-van-xem" onClick={() => xemThiep(true)}>
              Vẫn xem thiệp
            </button>
          ) : null}
        </div>
        </div>
        {veHong ? (
          <div role="alert" className="lt-nhac-ten">
            Không tải được hình. Bạn kiểm tra mạng rồi thử lại nhé.
            <ThuLai
              onThu={() => {
                setVeHong(false)
                setLanVe((n) => n + 1)
              }}
            />
          </div>
        ) : null}
        {canhBaoTen ? (
          <p role="alert" className="lt-nhac-ten">
            {canhBaoTen}
          </p>
        ) : MAX_TEN - [...gui].length <= 5 && [...gui].length > 0 ? (
          <p role="status" className="lt-nhac-ten">
            {NHAC_TEN_DAI}
          </p>
        ) : MAX_TEN - [...tu].length <= 5 && [...tu].length > 0 ? (
          <p role="status" className="lt-nhac-ten">
            {NHAC_TEN_DAI}
          </p>
        ) : null}
        <div className="lt-tabs" role="tablist" aria-label="Các phần của thiệp">
          {TABS.map((t) => (
            <button
              key={t.id}
              id={`tab-${t.id}`}
              type="button"
              role="tab"
              className="lt-tab"
              aria-selected={tab === t.id}
              aria-controls={`bang-${t.id}`}
              onClick={() => moTab(t.id)}
            >
              {t.ten}
            </button>
          ))}
        </div>
      </div>

      <div ref={mocBangRef} />

      {bang(
        'mau',
        <>
          <h2 style={{ fontSize: 18, margin: '0 0 8px' }}>Chọn mẫu thiệp</h2>
          {MAU_THIEP_V1.length > 6 && (
            <div className="lt-loc" role="group" aria-label="Lọc mẫu theo phong cách">
              {[{ id: 'tat-ca' as const, ten: 'Tất cả' }, ...PHONG_CACH].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="lt-loc-nut"
                  aria-pressed={phongCach === c.id}
                  onClick={() => setPhongCach(c.id)}
                >
                  {c.ten}
                </button>
              ))}
            </div>
          )}
          <p className="lt-loc-dang" aria-live="polite">
            Đang chọn: <strong>{MAU_THIEP_V1.find((m) => m.id === mau)?.ten}</strong>
          </p>
          <div className="lt-luoi-mau" data-phong-cach={phongCach}>
            {MAU_THIEP_V1.filter((m) => phongCach === 'tat-ca' || m.phong_cach === phongCach).map((m) => (
              <button
                key={m.id}
                type="button"
                className="lt-o lt-o-mau"
                title={m.ten}
                aria-pressed={mau === m.id}
                data-mau={m.id}
                onClick={() => setMau(m.id)}
              >
                <span className="lt-o-anh">
                  <img src={urlThumbMau(m.id)} alt={`Mẫu ${m.ten}`} width={360} height={120} draggable={false} />
                  {mau === m.id && (
                    <span className="lt-dang-tick" aria-hidden="true">
                      <Check size={18} strokeWidth={3} />
                    </span>
                  )}
                  {m.moi && <span className="lt-moi">Mới</span>}
                </span>
                <span className="lt-o-ten">{m.ten}</span>
              </button>
            ))}
          </div>
        </>,
      )}

      {bang(
        'giap',
        <>
          <label htmlFor="nam-sinh-nhan" style={{ fontWeight: 600, display: 'block' }}>
            Năm sinh người nhận (nếu biết)
          </label>
          <input
            id="nam-sinh-nhan"
            value={namSinhRaw}
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            placeholder="VD: 1960"
            onChange={(e) => setNamSinhRaw(e.target.value.replace(/\D/g, '').slice(0, 4))}
            aria-describedby="nam-sinh-nhan-ghi-chu"
            style={inputStyle}
            {...oNhap}
          />
          {namSinhSai ? (
            <p role="alert" style={{ color: 'var(--navy)', fontSize: 16, margin: '8px 0 0' }}>
              Bạn nhập năm sinh 4 chữ số, ví dụ 1960.
            </p>
          ) : null}
          <div id="nam-sinh-nhan-ghi-chu" aria-live="polite" style={{ margin: '8px 0 0' }}>
            {namSinh && tetNamSinh ? (
              <>
                <p style={{ margin: 0 }}>
                  Đã chọn tuổi <strong>{CON_GIAP_TEN[rigIdFromLunarYear(namSinh)]}</strong>. Mùng 1 Tết năm{' '}
                  {namSinh} là {tetNamSinh.day}/{tetNamSinh.month}. Sinh trước ngày đó thì chọn con giáp của
                  năm trước.
                </p>
                {goiY.menhTen ? (
                  <p style={{ margin: '4px 0 0' }}>
                    Gợi ý màu theo mệnh {goiY.menhTen}.{' '}
                    <button type="button" className="lt-link" onClick={() => moTab('mau-nhan')}>
                      Xem màu
                    </button>
                  </p>
                ) : null}
              </>
            ) : (
              <p className="muted" style={{ margin: 0 }}>
                Nhập năm sinh để tự chọn con giáp và gợi ý màu.
              </p>
            )}
          </div>

          <h2 style={{ fontSize: 18, margin: '16px 0 8px' }}>Con giáp người nhận</h2>
          <div className="lt-luoi-giap">
            {RIG_IDS.map((id) => (
              <button
                key={id}
                type="button"
                className="lt-o"
                aria-pressed={rigId === id}
                onClick={() => setRigId(id)}
              >
                <img
                  src={urlConGiapAnh(id, 'nhun_mung')}
                  alt=""
                  width={72}
                  height={72}
                  style={{ height: 32 }}
                  draggable={false}
                />
                {CON_GIAP_TEN[id]}
              </button>
            ))}
          </div>

          <h3 style={{ fontSize: 16, margin: '16px 0 6px' }}>Dáng</h3>
          <div className="lt-luoi-dang" role="group" aria-label="Dáng con giáp">
            {DANG_THIEP.map((d) => {
              const chon = dang === d.id
              return (
                <button
                  key={d.id}
                  type="button"
                  className="lt-dang"
                  aria-pressed={chon}
                  onClick={() => setDangChon(d.id)}
                >
                  {chon ? (
                    <span className="lt-dang-tick" aria-hidden="true">
                      <Check size={16} strokeWidth={3} />
                    </span>
                  ) : null}
                  <img
                    src={urlConGiapAnh(rigId, d.id)}
                    alt=""
                    width={64}
                    height={64}
                    draggable={false}
                  />
                  <span>{d.ten}</span>
                </button>
              )
            })}
          </div>
        </>,
      )}

      {bang(
        'mau-nhan',
        <>
          <h2 style={{ fontSize: 18, margin: '0 0 4px' }}>Màu nhấn trên thiệp</h2>
          <p className="muted" style={{ margin: '0 0 8px' }}>
            {goiY.theo}
          </p>
          <div style={{ display: 'grid', gap: 8 }}>
            <button
              type="button"
              className="lt-chip"
              aria-pressed={loaiMau === 'goc'}
              onClick={() => setLoaiMau('goc')}
            >
              Màu gốc của mẫu
            </button>
            {goiY.bang.map((b) => (
              <button
                key={b.id}
                type="button"
                className="lt-chip"
                aria-pressed={loaiMau === b.id}
                onClick={() => setLoaiMau(b.id)}
              >
                <span className="lt-cham" aria-hidden="true">
                  {b.mau.map((m, i) => (
                    <span key={i} style={{ background: m }} />
                  ))}
                </span>
                <span>
                  {b.ten}
                  <span style={{ display: 'block', fontWeight: 500 }}>{b.tenMau.join(', ')}</span>
                </span>
              </button>
            ))}
          </div>
          <p className="muted" style={{ margin: '8px 0 0' }}>
            Theo quan niệm ngũ hành dân gian, chỉ để tham khảo.
          </p>
        </>,
      )}

      {bang(
        'loi',
        <>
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

          <h2 style={{ fontSize: 18, margin: '0 0 8px' }}>Gửi cho ai?</h2>
          {thuGonNhom ? (
            <>
              <div className="lt-luoi-nhom" style={{ gridTemplateColumns: '1fr' }}>
                {theNhom(nhomDangChon!, () => setMoLuoiNhom(true))}
              </div>
              <p className="muted" style={{ margin: '4px 0 0', display: 'flex', alignItems: 'center', flexWrap: 'wrap' }}>
                Đã chọn theo tên người nhận ·
                <button type="button" className="lt-link" onClick={() => setMoLuoiNhom(true)}>
                  Đổi
                </button>
              </p>
            </>
          ) : (
            <div className="lt-luoi-nhom">
              {cauChucData.nhom.map((n) => theNhom(n, () => chonNhom(n.id)))}
            </div>
          )}

          <h3 style={{ fontSize: 16, margin: '16px 0 6px' }}>Giọng văn</h3>
          <div className="lt-loc lt-loc-giong" role="group" aria-label="Giọng văn">
            {GIONG_VAN.map((g) => (
              <button
                key={g.id}
                type="button"
                className="lt-loc-nut"
                aria-pressed={giong === g.id}
                onClick={() => {
                  setGiong(g.id)
                  setHienThemCau(false)
                }}
              >
                {g.ten}
              </button>
            ))}
          </div>

          <div className="lt-tab-loi" role="tablist" aria-label="Cách chọn lời chúc" style={{ marginTop: 16 }}>
            <button
              type="button"
              role="tab"
              id="tab-co-san"
              aria-selected={!tuViet}
              aria-controls="bang-co-san"
              onClick={() => setTuViet(false)}
            >
              Câu có sẵn
            </button>
            <button
              type="button"
              role="tab"
              id="tab-tu-viet"
              aria-selected={tuViet}
              aria-controls="bang-tu-viet"
              onClick={() => {
                setTuViet(true)
                if (!loiChuc) setLoiChuc(loiHienThi.slice(0, MAX_LOI))
              }}
            >
              Tự viết
            </button>
          </div>

          {!tuViet ? (
            <div role="tabpanel" id="bang-co-san" aria-labelledby="tab-co-san" style={{ marginTop: 12 }}>
              <div role="radiogroup" aria-label="Câu chúc có sẵn" style={{ display: 'grid', gap: 8 }}>
                {cauHienThi.map((c) => {
                  const chon = loiHienThi === c.noi_dung
                  return (
                    <div
                      key={c.id}
                      style={{
                        borderRadius: 12,
                        border: chon ? '3px solid var(--navy)' : '2px solid var(--teal)',
                        background: chon ? 'var(--cream-dam)' : 'var(--white)',
                        overflow: 'hidden',
                      }}
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={chon}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          minHeight: 48,
                          padding: '10px 12px',
                          border: 'none',
                          background: 'transparent',
                          color: 'var(--navy)',
                          font: 'inherit',
                          fontSize: 18,
                          fontWeight: 500,
                          display: 'flex',
                          gap: 10,
                          alignItems: 'flex-start',
                          cursor: 'pointer',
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
                            background: chon ? 'var(--blue)' : 'var(--white)',
                            color: 'var(--white)',
                            display: 'grid',
                            placeItems: 'center',
                          }}
                        >
                          {chon ? <Check size={16} strokeWidth={3} /> : null}
                        </span>
                        <span>
                          {'_rieng' in c ? (
                            <span className="lt-nhan-tuoi">Hợp tuổi {CON_GIAP_TEN[rigId]}</span>
                          ) : null}
                          <span style={{ display: 'block' }}>{c.noi_dung}</span>
                        </span>
                      </button>
                      {chon ? (
                        <div style={{ padding: '0 8px 8px 46px' }}>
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
                  )
                })}
              </div>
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
            </div>
          ) : (
            <div role="tabpanel" id="bang-tu-viet" aria-labelledby="tab-tu-viet" style={{ marginTop: 12 }}>
              <label htmlFor="tu-viet" style={{ fontWeight: 600 }}>
                Lời chúc của bạn (tối đa {MAX_LOI} ký tự)
              </label>
              <textarea
                id="tu-viet"
                value={loiChuc}
                maxLength={MAX_LOI}
                rows={5}
                onChange={(e) => setLoiChuc(e.target.value.slice(0, MAX_LOI))}
                style={{ ...inputStyle, minHeight: 120, resize: 'vertical' }}
                {...oNhap}
              />
              <p className="muted">
                {loiChuc.length}/{MAX_LOI}
              </p>
              {loiQuaDai ? (
                <p role="alert" style={{ color: 'var(--red)', fontSize: 16 }}>
                  {CANH_BAO_LOI_DAI}
                </p>
              ) : null}
            </div>
          )}
        </>,
      )}

      <div
        ref={thanhRef}
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 30,
          background: 'var(--white)',
          borderTop: '2px solid var(--teal)',
          padding: '10px 16px calc(10px + env(safe-area-inset-bottom, 0px))',
          maxWidth: 480,
          margin: '0 auto',
          boxShadow: '0 -4px 12px rgba(31, 58, 104, 0.12)',
        }}
      >
        <button
          type="button"
          className="btn-primary"
          style={{ marginTop: 0 }}
          onClick={() => xemThiep()}
          disabled={loiQuaDai}
          aria-disabled={loiQuaDai}
        >
          <Eye size={22} aria-hidden="true" />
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
