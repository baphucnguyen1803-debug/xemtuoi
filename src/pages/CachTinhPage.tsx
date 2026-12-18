import { Link } from 'react-router-dom'

const DISCLAIMER =
  'Nội dung theo quan niệm dân gian, chỉ nhằm mục đích tham khảo thông tin, không phải lời khuyên.'

/** Trang Cách tính và nguồn — SPEC mục 10. */
export function CachTinhPage() {
  return (
    <main>
      <Link className="btn-secondary" to="/">
        Về trang đầu
      </Link>
      <div className="card" style={{ marginTop: 16 }}>
        <h1>Cách tính và nguồn</h1>
        <p>
          Năm âm lịch, can chi và con giáp tính theo thuật toán âm lịch Việt Nam của Hồ Ngọc Đức
          (múi giờ +7). Không dùng lịch Trung Quốc (múi giờ +8).
        </p>
        <p>
          Nguồn thuật toán:{' '}
          <a href="https://www.informatik.uni-leipzig.de/~duc/amlich/" rel="noreferrer">
            informatika.uni-leipzig.de/~duc/amlich
          </a>
        </p>
        <p>
          Sao chiếu mệnh: tuổi mụ = năm xem − năm âm + 1, chia 9 lấy dư, tra bảng nam/nữ (xemlicham.com,
          đối chiếu ngaydep.com).
        </p>
        <p>
          Thái Tuế 2027: phần lớn nguồn ghi Mùi, Sửu, Tý, Tuất; VTC News ghi thêm Thìn — web nêu cả
          hai.
        </p>
        <p className="disclaimer">{DISCLAIMER}</p>
        <p className="muted">
          File dữ liệu `data/tuoi-2027.json` hiện là bản MẪU. Không lên mạng khi còn dữ liệu mẫu.
        </p>
      </div>
    </main>
  )
}
