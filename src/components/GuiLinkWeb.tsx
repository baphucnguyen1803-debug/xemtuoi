import { linkChiaSe } from '../lib/chia-se'
import { GuiLink } from './GuiLink'

/** Cách mở lại web dễ nhất với người ít rành máy: gửi link cho chính mình (hoặc người thân) qua Zalo. */
export function GuiLinkWeb() {
  return (
    <div className="card" style={{ marginTop: 16 }}>
      <h2 className="tieu-de-muc">Muốn mai mở lại web?</h2>
      <p style={{ margin: 0 }}>Bạn gửi link cho chính mình qua Zalo. Mai chạm vào link là vào lại được.</p>
      <GuiLink
        className="btn-secondary vt-rong"
        chu="Gửi link web"
        link={linkChiaSe('link_web')}
        tieuDe="Xem tuổi 2027 · Lều báo Happy"
        suKien="gui_link_web"
      />
    </div>
  )
}
