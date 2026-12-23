import { useRef, useState, type CSSProperties, type TouchEvent } from 'react'
import { ArrowLeftRight, CalendarDays, Handshake, Unlink, type LucideIcon } from 'lucide-react'
import { LaGiButton, tenMucLaGi } from './LaGiButton'
import { layLaGi } from '../lib/nguon-tuoi'
import { MucDoBadge } from './MucDoBadge'
import { urlConGiapAnh } from '../lib/con-giap-anh'
import { CON_GIAP_TEN, RIG_IDS, type RigId } from '../lib/rig'
import { gocTrenVong } from '../lib/quan-he-mui'
import { cauChipCuaBan, cauQuanHeVoiBan, laTuoiThaiTue, tuoiTheoQuanHe, type KieuQuanHe } from '../lib/quan-he-dia-chi'
import { giamChuyenDong } from '../lib/chuyen-dong'
import { quanHeDoiThuong, type KieuHinh, type NhanDoiThuong } from '../lib/ban-va-nam-de'

const SO_BUOC = 3

function mucDoCuaNhan(nhan: NhanDoiThuong): 'tot' | 'trung_binh' | 'xau' {
  return nhan === 'Tốt' ? 'tot' : nhan === 'Lưu ý' ? 'xau' : 'trung_binh'
}

export function NhanQuanHe({ nhan }: { nhan: NhanDoiThuong }) {
  return <MucDoBadge nhan={nhan} mucDo={mucDoCuaNhan(nhan)} />
}

/** Ảnh con giáp trong vòng tròn, kèm nhãn nhỏ (Bạn / Năm Dê). */
function Hinh({
  id,
  nhan,
  guong,
  lon,
}: {
  id: RigId
  nhan?: string
  guong?: boolean
  lon?: boolean
}) {
  const size = lon ? 96 : 72
  return (
    <span className="bd-hinh-lon" style={{ width: size, height: size }}>
      <img
        src={urlConGiapAnh(id)}
        alt={`Tuổi ${CON_GIAP_TEN[id]}`}
        width={size}
        height={size}
        draggable={false}
        style={{ width: size - 12, height: size - 12, transform: guong ? 'scaleX(-1)' : undefined }}
      />
      {nhan ? <span className="bd-nhan">{nhan}</span> : null}
    </span>
  )
}

function Cap({ a, b, Icon, guong }: { a: RigId; b: RigId; Icon: LucideIcon; guong?: boolean }) {
  return (
    <div className="bd-cap">
      <Hinh id={a} nhan={a === b ? undefined : 'Bạn'} />
      <Icon size={32} aria-hidden="true" />
      <Hinh id={b} nhan="Năm Dê" guong={guong} />
    </div>
  )
}

/** Hình minh hoạ theo kiểu quan hệ — chỉ dùng ảnh con giáp có sẵn. */
function HinhQuanHe({ kieu, rigId }: { kieu: KieuHinh; rigId: RigId }) {
  if (kieu === 'cung-nam') {
    return (
      <div className="bd-cap">
        <Hinh id="mui" nhan="Bạn · Năm Dê" lon />
      </div>
    )
  }
  if (kieu === 'tam-hop') {
    const bo: RigId[] = ['hoi', 'mao', 'mui']
    return (
      <div className="bd-ruybang" role="group" aria-label="Ba con giáp cùng nhóm">
        <span className="bd-ruybang-dai" aria-hidden="true" />
        {bo.map((id) => (
          <Hinh key={id} id={id} nhan={id === rigId ? 'Bạn' : id === 'mui' ? 'Năm Dê' : undefined} />
        ))}
      </div>
    )
  }
  if (kieu === 'doi-dien') {
    return (
      <div className="bd-doidien" role="group" aria-label="Hai con giáp đối diện nhau trên vòng">
        <span className="bd-doidien-vong" aria-hidden="true" />
        <span className="bd-doidien-tren">
          <Hinh id="mui" nhan="Năm Dê" />
        </span>
        <span className="bd-doidien-duoi">
          <Hinh id={rigId} nhan="Bạn" guong />
        </span>
      </div>
    )
  }
  const icon: Record<string, LucideIcon> = {
    'nhi-hop': Handshake,
    'lech-nhip': Unlink,
    'thai-tue': CalendarDays,
    'binh-thuong': ArrowLeftRight,
  }
  return <Cap a={rigId} b="mui" Icon={icon[kieu] ?? ArrowLeftRight} />
}

/**
 * Nhãn đặt phía ngoài vòng, theo hướng từ tâm ra con giáp, cách mép con giáp đủ xa
 * để không đè con giáp kế bên (khoảng cách = bán kính con giáp + nửa nhãn theo hướng đó).
 */
function viTriNhan(goc: number, nhan: string): CSSProperties {
  const ux = Math.cos(goc)
  const uy = Math.sin(goc)
  // Con giáp phóng to: nửa cạnh ô vuông bao quanh (42px × 1,3 hoặc × 1,35, chia đôi), cộng 2px đệm
  const nuaCanh = (nhan === 'Bạn' ? 27.3 : 28.4) + 2
  const nuaRong = nhan === 'Bạn' ? 23 : 31
  const nuaCao = 13
  // Hai hộp (ô vuông con giáp, hộp nhãn) không giao nhau khi tách đủ theo trục x HOẶC trục y
  const theoX = Math.abs(ux) > 0.01 ? (nuaCanh + nuaRong) / Math.abs(ux) : Infinity
  const theoY = Math.abs(uy) > 0.01 ? (nuaCanh + nuaCao) / Math.abs(uy) : Infinity
  const d = Math.min(theoX, theoY)
  // Con giáp sát hai bên (Thìn, Mão, Tỵ, Tuất, Dậu, Hợi): nhãn đặt phía trong vòng, nếu để phía ngoài
  // thì thò sát hoặc ra khỏi mép thẻ trên điện thoại hẹp. Phía trong là khoảng trống giữa vòng.
  const huong = Math.abs(ux) >= 0.85 ? -1 : 1
  return {
    left: `calc(50% + ${(huong * d * ux).toFixed(1)}px)`,
    top: `calc(50% + ${(huong * d * uy).toFixed(1)}px)`,
  }
}

type VongProps = {
  /** Con giáp được làm nổi: Dê ở bước 1, người xem ở bước 2. */
  noiBat?: RigId
  rigId: RigId
  quay?: boolean
  chon?: RigId | null
  onChon?: (id: RigId) => void
  /** Quan hệ đang lọc ("Xem cả vòng"): tuổi thuộc quan hệ được phóng to và nối với bạn, tuổi khác mờ đi. */
  loc?: KieuQuanHe | null
  /** Chạm vào nền vòng (không trúng con giáp nào). */
  onNen?: () => void
}

/** Toạ độ tâm con giáp trên vòng, theo phần trăm của khung vuông (0–100). */
function toaDoVong(id: RigId): [number, number] {
  const a = gocTrenVong(id)
  return [50 + 32 * Math.cos(a), 50 + 32 * Math.sin(a)]
}

function Vong({ noiBat, rigId, quay, chon, onChon, loc, onNen }: VongProps) {
  const sang = loc ? new Set<RigId>([...tuoiTheoQuanHe(rigId, loc)]) : null
  const noi = loc && loc !== 'thai-tue' ? [...tuoiTheoQuanHe(rigId, loc)].filter((x) => x !== rigId) : []
  const [bx, by] = toaDoVong(rigId)
  // Chip Thái Tuế: tuổi người xem chỉ sáng khi thuộc danh sách phạm; không thì mờ như các tuổi khác (giữ nhãn "Bạn").
  // Tam hợp, nhị hợp, xung, hại luôn tính từ tuổi người xem nên tuổi người xem vẫn là tâm.
  const banMo = loc === 'thai-tue' && !laTuoiThaiTue(rigId)
  return (
    <div
      className={`bd-vong${quay ? ' bd-quay' : ''}${loc ? ` bd-loc bd-loc-${loc}` : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onNen?.()
      }}
    >
      {noi.length > 0 ? (
        <svg className="bd-day" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
          {noi.map((id) => {
            const [x, y] = toaDoVong(id)
            return <line key={id} className="bd-day-duong" x1={bx} y1={by} x2={x} y2={y} />
          })}
        </svg>
      ) : null}
      {RIG_IDS.map((id) => {
        const [px, py] = toaDoVong(id)
        const a = gocTrenVong(id)
        const style: CSSProperties = {
          left: `${px}%`,
          top: `${py}%`,
          zIndex: noiBat === id ? 4 : chon === id ? 3 : loc && sang?.has(id) ? 2 : undefined,
        }
        const hinhBanMo = banMo && id === rigId
        const laBan = loc ? id === rigId && !hinhBanMo : false
        const trongNhom = !!loc && !!sang?.has(id) && id !== rigId
        const mo = !!loc && !trongNhom && id !== rigId
        const cls = [
          'bd-hinh',
          noiBat === id && id === 'mui' ? 'bd-sang' : '',
          noiBat === id && id !== 'mui' && !hinhBanMo ? 'bd-ban' : '',
          laBan ? 'bd-ban' : '',
          trongNhom ? 'bd-lien' : '',
          chon === id ? 'bd-chon' : '',
        ]
          .filter(Boolean)
          .join(' ')
        const nhan = id === 'mui' && noiBat === 'mui' ? 'Năm Dê' : noiBat === id && id !== 'mui' ? 'Bạn' : ''
        const trangThai = laBan ? 'ban' : trongNhom ? 'sang' : mo || hinhBanMo ? 'mo' : undefined
        const trong = (
          <>
            <span className="bd-nguoc">
              <span className={cls}>
                <img src={urlConGiapAnh(id)} alt="" width={40} height={40} draggable={false} />
              </span>
              {nhan ? (
                <span className="bd-nhan bd-nhan-vong" style={viTriNhan(a, nhan)}>
                  {nhan}
                </span>
              ) : null}
            </span>
          </>
        )
        return onChon ? (
          <button
            key={id}
            type="button"
            className={`bd-muc${mo ? ' bd-mo' : ''}${hinhBanMo ? ' bd-mo-ban' : ''}`}
            style={style}
            data-rig={id}
            data-trang-thai={trangThai}
            aria-label={`Tuổi ${CON_GIAP_TEN[id]}${id === rigId ? ' (bạn)' : ''}`}
            aria-pressed={chon === id}
            onClick={() => onChon(id)}
          >
            {trong}
          </button>
        ) : (
          <span
            key={id}
            className={`bd-muc${mo ? ' bd-mo' : ''}`}
            style={style}
            data-rig={id}
            data-trang-thai={trangThai}
            role="img"
            aria-label={`Tuổi ${CON_GIAP_TEN[id]}`}
          >
            {trong}
          </span>
        )
      })}
    </div>
  )
}

/** Hàng chip lọc quan hệ trong "Xem cả vòng". Mỗi chip có chữ, màu chỉ là phụ. */
const CHIP_QUAN_HE: Array<{ kieu: KieuQuanHe; ten: string; ghi: string }> = [
  { kieu: 'tam-hop', ten: 'Hội bạn thân', ghi: 'tam hợp' },
  { kieu: 'nhi-hop', ten: 'Cặp đôi hợp', ghi: 'nhị hợp' },
  { kieu: 'xung', ten: 'Đối nhau', ghi: 'xung' },
  { kieu: 'hai', ten: 'Hại', ghi: '' },
  { kieu: 'thai-tue', ten: 'Thái Tuế 2027', ghi: '' },
]

/**
 * "Bạn đứng ở đâu năm 2027": 3 bước kể chuyện + xem cả vòng.
 * Hoạt hình chỉ bằng CSS; prefers-reduced-motion tắt hết, hiện trạng thái cuối.
 */
export function BanDungODau({ rigId }: { rigId: RigId }) {
  const [buoc, setBuoc] = useState(0)
  const [xemVong, setXemVong] = useState(false)
  const [chon, setChon] = useState<RigId | null>(null)
  const [loc, setLoc] = useState<KieuQuanHe | null>(null)
  const cham = useRef<{ x: number; y: number } | null>(null)
  const vongRef = useRef<HTMLDivElement>(null)
  const tenBan = CON_GIAP_TEN[rigId]
  const qh = quanHeDoiThuong(rigId)

  /** Chạm chip mà vòng không nằm trọn trong màn hình thì cuộn mượt đưa vòng vào giữa (giảm chuyển động: cuộn tức thì). */
  function duaVongVaoGiua() {
    const el = vongRef.current
    if (!el || typeof el.scrollIntoView !== 'function') return
    const r = el.getBoundingClientRect()
    if (r.top >= 0 && r.bottom <= window.innerHeight) return
    el.scrollIntoView({ block: 'center', behavior: giamChuyenDong() ? 'auto' : 'smooth' })
  }
  function chamChip(kieu: KieuQuanHe) {
    setLoc((cur) => (cur === kieu ? null : kieu))
    duaVongVaoGiua()
  }

  function tiep() {
    setBuoc((b) => Math.min(SO_BUOC - 1, b + 1))
  }
  function lui() {
    setBuoc((b) => Math.max(0, b - 1))
  }
  function batDauCham(e: TouchEvent) {
    const t = e.touches[0]
    cham.current = { x: t.clientX, y: t.clientY }
  }
  function ketThucCham(e: TouchEvent) {
    const d = cham.current
    cham.current = null
    if (!d || xemVong) return
    const t = e.changedTouches[0]
    const dx = t.clientX - d.x
    const dy = t.clientY - d.y
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return
    if (dx < 0) tiep()
    else lui()
  }

  if (xemVong) {
    return (
      <div className="bd">
        <h3 className="bd-tieu-de">Cả vòng 12 con giáp</h3>
        <div ref={vongRef}>
          <Vong
            rigId={rigId}
            noiBat={rigId}
            chon={chon}
            loc={loc}
            onChon={setChon}
            onNen={() => setLoc(null)}
          />
          {/* Kết quả ngay dưới vòng: chip đang chọn, hoặc con giáp vừa chạm; chưa chọn gì thì là gợi ý */}
          <div className="bd-the bd-ket-qua" aria-live="polite">
            {loc ? (
              <p className="bd-cau bd-cau-ban" data-ban={loc}>
                {cauChipCuaBan(rigId, loc)}
              </p>
            ) : null}
            {chon ? <p className="bd-cau">{cauQuanHeVoiBan(rigId, chon)}</p> : null}
            {!loc && !chon ? (
              <p className="bd-chu" style={{ marginBottom: 0 }}>
                Chạm một nhóm để xem tuổi nào hợp hay xung với bạn. Chạm một con giáp để đọc quan hệ của tuổi đó
                với bạn.
              </p>
            ) : null}
          </div>
        </div>
        <div className="bd-chip-hang" role="group" aria-label="Lọc theo quan hệ với tuổi của bạn">
          {CHIP_QUAN_HE.map((c) => (
            <button
              key={c.kieu}
              type="button"
              className={`bd-chip bd-chip-${c.kieu}`}
              aria-pressed={loc === c.kieu}
              onClick={() => chamChip(c.kieu)}
            >
              <span className="bd-chip-cham" aria-hidden="true" />
              <span>
                {c.ten}
                {c.ghi ? <span className="bd-chip-ghi"> ({c.ghi})</span> : null}
              </span>
            </button>
          ))}
        </div>
        <div className="bd-nut">
          <button type="button" className="btn-secondary" onClick={() => setXemVong(false)}>
            Xem lại từng bước
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bd" onTouchStart={batDauCham} onTouchEnd={ketThucCham}>
      <p className="visually-hidden" aria-live="polite">
        Bước {buoc + 1} trên {SO_BUOC}
      </p>
      <div className="bd-dau">
        <span className="bd-buoc">
          Bước {buoc + 1}/{SO_BUOC}
        </span>
        <span className="bd-cham" aria-hidden="true">
          {Array.from({ length: SO_BUOC }, (_, i) => (
            <i key={i} className={i === buoc ? 'bat' : ''} />
          ))}
        </span>
      </div>

      <div key={buoc} className="bd-buoc-noi-dung">
        {buoc === 0 ? (
          <>
            <h3 className="bd-tieu-de">Năm 2027 là năm con Dê (Mùi)</h3>
            <Vong noiBat="mui" rigId={rigId} quay />
          </>
        ) : null}
        {buoc === 1 ? (
          <>
            <h3 className="bd-tieu-de">Bạn tuổi {tenBan}</h3>
            <Vong noiBat={rigId} rigId={rigId} />
          </>
        ) : null}
        {buoc === 2 ? (
          <>
            <h3 className="bd-tieu-de">Bạn và năm Dê</h3>
            <HinhQuanHe kieu={qh.kieuHinh} rigId={rigId} />
            <div className="bd-the">
              <p className="bd-cau">{qh.cau}</p>
              {qh.cauPhu ? <p className="bd-chu">{qh.cauPhu}</p> : null}
              <NhanQuanHe nhan={qh.nhan} />
              {qh.thuatNgu.length > 0 ? (
                <div className="bd-dinh-nghia">
                  {qh.thuatNgu.map((m) => (
                    <div key={m} className="bd-dn-hang">
                      <span className="bd-dn-ten">{tenMucLaGi(layLaGi(m).tieu_de)}</span>
                      <LaGiButton muc={m} />
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </>
        ) : null}
      </div>

      <div className="bd-nut">
        {buoc > 0 ? (
          <button type="button" className="btn-secondary" onClick={lui}>
            Quay lại
          </button>
        ) : (
          <span />
        )}
        {buoc < SO_BUOC - 1 ? (
          <button type="button" className="btn-secondary bd-tiep" onClick={tiep}>
            Tiếp
          </button>
        ) : (
          <button
            type="button"
            className="btn-secondary bd-tiep"
            onClick={() => {
              setChon(null)
              setLoc(null)
              setXemVong(true)
            }}
          >
            Xem cả vòng
          </button>
        )}
      </div>
    </div>
  )
}

