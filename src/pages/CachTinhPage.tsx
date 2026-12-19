import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { NguonDanhSach } from '../components/NguonDanhSach'
import { NutQuayLai } from '../components/NutQuayLai'

const DISCLAIMER =
  'Nội dung theo quan niệm dân gian, chỉ nhằm mục đích tham khảo thông tin, không phải lời khuyên.'

/** Trang Cách tính và nguồn tham khảo — SPEC mục 10. */
export function CachTinhPage() {
  const { hash } = useLocation()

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
        <h1>Cách tính và nguồn tham khảo</h1>

        <h2 id="am-lich" style={{ fontSize: 20, marginTop: 16 }}>
          Năm âm lịch và con giáp
        </h2>
        <p>
          Năm âm lịch, can chi và con giáp tính theo thuật toán âm lịch Việt Nam của Hồ Ngọc Đức
          (múi giờ +7). Không dùng lịch Trung Quốc (múi giờ +8).
        </p>
        <NguonDanhSach muc="am_lich" />

        <h2 id="sao" style={{ fontSize: 20, marginTop: 20 }}>
          Sao chiếu mệnh
        </h2>
        <p>
          Tuổi mụ = năm xem − năm âm + 1, chia 9 lấy dư, tra bảng nam/nữ. Nam và nữ có bảng sao khác
          nhau.
        </p>
        <NguonDanhSach muc="sao_chieu_menh" />

        <h2 id="thai-tue" style={{ fontSize: 20, marginTop: 20 }}>
          Thái Tuế
        </h2>
        <p>
          Thái Tuế 2027: phần lớn nguồn ghi Mùi, Sửu, Tý, Tuất; VTC News ghi thêm Thìn — web nêu cả
          hai và ghi mức độ khi nguồn khác nhau.
        </p>
        <NguonDanhSach muc="thai_tue" />

        <h2 id="tam-tai" style={{ fontSize: 20, marginTop: 20 }}>
          Tam Tai
        </h2>
        <p>
          Tam Tai theo nhóm tam hợp (ba tuổi hợp nhau), lặp chu kỳ 12 năm. Ví dụ nhóm Dần–Ngọ–Tuất:
          2028–2030; nhóm Hợi–Mão–Mùi: 2025–2027.
        </p>
        <NguonDanhSach muc="tam_tai" />

        <h2 id="menh" style={{ fontSize: 20, marginTop: 20 }}>
          Mệnh nạp âm
        </h2>
        <p>
          Mệnh (nạp âm) gắn với can chi năm sinh, không chỉ với con giáp. Hai người cùng tuổi Tý có
          thể khác mệnh. Năm Đinh Mùi 2027 thuộc mệnh Thiên Hà Thuỷ.
        </p>
        <NguonDanhSach muc="menh_nap_am" />

        <h2 id="mau" style={{ fontSize: 20, marginTop: 20 }}>
          Màu hợp mệnh
        </h2>
        <p>
          Ba nhóm màu theo ngũ hành: màu bản mệnh (cùng hành), màu tương sinh (hành sinh ra mệnh),
          màu nên hạn chế (hành khắc mệnh). Có trường phái chỉnh màu theo từng năm; web dùng quy tắc
          chung theo hành.
        </p>
        <NguonDanhSach muc="mau_hop" />

        <p className="disclaimer" style={{ marginTop: 20 }}>
          {DISCLAIMER}
        </p>
        <p className="muted" style={{ marginTop: 12 }}>
          Thuật toán âm lịch:{' '}
          <a
            href="https://www.informatik.uni-leipzig.de/~duc/amlich/"
            rel="noreferrer"
            target="_blank"
            className="nguon-link"
          >
            Hồ Ngọc Đức (amlich)
          </a>
        </p>
      </div>
    </main>
  )
}
