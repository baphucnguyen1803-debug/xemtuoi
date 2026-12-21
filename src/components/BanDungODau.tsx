import { useRef, useState, type CSSProperties, type TouchEvent } from 'react'
import { ArrowLeftRight, CalendarDays, Handshake, Unlink, type LucideIcon } from 'lucide-react'
import { LaGiButton, tenMucLaGi } from './LaGiButton'
import { layLaGi } from '../lib/nguon-tuoi'
import { MucDoBadge } from './MucDoBadge'
import { urlConGiapAnh } from '../lib/con-giap-anh'
import { CON_GIAP_TEN, RIG_IDS, type RigId } from '../lib/rig'
import { gocTrenVong } from '../lib/quan-he-mui'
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

function vien(kieu: KieuHinh): string {
  if (kieu === 'tam-hop') return 'bd-v-tam'
  if (kieu === 'nhi-hop') return 'bd-v-nhi'
  if (kieu === 'doi-dien') return 'bd-v-xung'
  if (kieu === 'lech-nhip') return 'bd-v-hai'
  return ''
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
  return { left: `calc(50% + ${(d * ux).toFixed(1)}px)`, top: `calc(50% + ${(d * uy).toFixed(1)}px)` }
}

type VongProps = {
  /** Con giáp được làm nổi: Dê ở bước 1, người xem ở bước 2. */
  noiBat?: RigId
  rigId: RigId
  quay?: boolean
  chon?: RigId | null
  hienVien?: boolean
  onChon?: (id: RigId) => void
}

function Vong({ noiBat, rigId, quay, chon, hienVien, onChon }: VongProps) {
  return (
    <div className={`bd-vong${quay ? ' bd-quay' : ''}`}>
      {RIG_IDS.map((id) => {
        const a = gocTrenVong(id)
        const style: CSSProperties = {
          left: `${50 + 32 * Math.cos(a)}%`,
          top: `${50 + 32 * Math.sin(a)}%`,
          zIndex: noiBat === id ? 4 : chon === id ? 3 : undefined,
        }
        const kieu = quanHeDoiThuong(id).kieuHinh
        const cls = [
          'bd-hinh',
          noiBat === id && id === 'mui' ? 'bd-sang' : '',
          noiBat === id && id !== 'mui' ? 'bd-ban' : '',
          hienVien ? vien(kieu) : '',
          chon === id ? 'bd-chon' : '',
        ]
          .filter(Boolean)
          .join(' ')
        const nhan = id === 'mui' && noiBat === 'mui' ? 'Năm Dê' : noiBat === id && id !== 'mui' ? 'Bạn' : ''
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
            className="bd-muc"
            style={style}
            aria-label={`Tuổi ${CON_GIAP_TEN[id]}${id === rigId ? ' (bạn)' : ''}`}
            aria-pressed={chon === id}
            onClick={() => onChon(id)}
          >
            {trong}
          </button>
        ) : (
          <span key={id} className="bd-muc" style={style} role="img" aria-label={`Tuổi ${CON_GIAP_TEN[id]}`}>
            {trong}
          </span>
        )
      })}
    </div>
  )
}

const CHU_VIEN: Array<{ cls: string; ten: string }> = [
  { cls: 'bd-v-tam', ten: 'Hội bạn thân' },
  { cls: 'bd-v-nhi', ten: 'Cặp đôi hợp' },
  { cls: 'bd-v-xung', ten: 'Đối nhau' },
  { cls: 'bd-v-hai', ten: 'Dễ lệch nhịp' },
]

/**
 * "Bạn đứng ở đâu năm 2027": 3 bước kể chuyện + xem cả vòng.
 * Hoạt hình chỉ bằng CSS; prefers-reduced-motion tắt hết, hiện trạng thái cuối.
 */
export function BanDungODau({ rigId }: { rigId: RigId }) {
  const [buoc, setBuoc] = useState(0)
  const [xemVong, setXemVong] = useState(false)
  const [chon, setChon] = useState<RigId>(rigId)
  const cham = useRef<{ x: number; y: number } | null>(null)
  const tenBan = CON_GIAP_TEN[rigId]
  const qh = quanHeDoiThuong(rigId)
  const qhChon = quanHeDoiThuong(chon, chon === rigId ? 'ban' : 'tuoi')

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
        <p className="bd-chu">Chạm một con giáp để xem quan hệ với năm Dê.</p>
        <Vong rigId={rigId} noiBat={rigId} chon={chon} hienVien onChon={setChon} />
        <ul className="bd-chuthich" aria-label="Chú thích vien">
          {CHU_VIEN.map((c) => (
            <li key={c.cls}>
              <span className={`bd-mau-vien ${c.cls}`} aria-hidden="true" />
              {c.ten}
            </li>
          ))}
        </ul>
        <div className="bd-the" aria-live="polite">
          <p className="bd-cau">{qhChon.cau}</p>
          {qhChon.cauPhu ? <p className="bd-chu">{qhChon.cauPhu}</p> : null}
          <NhanQuanHe nhan={qhChon.nhan} />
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
              setChon(rigId)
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

