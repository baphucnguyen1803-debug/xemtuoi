// Bảng màu và quy tắc nhận diện kênh "Lều báo Happy" + chuỗi "Thám tử Happy" (Phúc & Hạnh).
// Mọi look (1–13) lấy màu từ đây để các clip cùng một bộ. Quy tắc đầy đủ: ke-chuyen-nhan-vat/references/tham-tu-happy.md
//
// Quy tắc màu (tóm tắt):
//  - Mỗi video chỉ 3–5 màu cho chữ và hộp chữ: CHỮ navy, HỘP trắng, NHẤN sky/turquoise, ĐIỂM orange (+ đỏ/xanh lá chỉ cho số âm/dương).
//  - Ưu tiên tông sáng (xanh trời, xanh ngọc), tránh nền tối trừ khi câu chuyện là ban đêm/vũ trụ.
//  - Ý lạnh: xanh băng / trắng. Ý ẩm: xanh giọt nước. Số âm: đỏ. Số dương: xanh lá. Dấu tích: xanh dương.
//  - Hộp chữ cùng cỡ, thẳng hàng, không nghiêng. Phụ đề chữ trơn, không khung từng chữ.

export const HAPPY = {
	navy: '#1F3A68', // chữ chính, áo Phúc, chữ "Happy" trong logo
	orange: '#F5A332', // bong bóng chữ "p" + nụ cười trong logo: điểm nhấn, từ khoá
	sky: '#8FD0F2', // nền sáng chủ đạo
	turquoise: '#2EC4B6', // nhấn thứ hai, viền hộp
	paper: '#F4FAFD', // nền giấy sáng
	white: '#FFFFFF',
	pink: '#F7B6C8', // áo Hạnh (hồng pastel)
	ice: '#DDF3FF', // ý lạnh
	water: '#3FA3D8', // ý ẩm, giọt nước
	red: '#E5483B', // số âm, cảnh báo
	green: '#2E9E5B', // số dương
	check: '#2F6FD6', // dấu tích
	ink: '#15233F', // viền/nét
} as const;

/** Bộ 4 màu chữ/hộp mặc định cho một video (thêm tối đa 1 màu theo chủ đề: ice/water/red/green). */
export const TEXT_SET = [HAPPY.navy, HAPPY.white, HAPPY.turquoise, HAPPY.orange] as const;

/** Trang phục cố định của hai thám tử (không đổi giữa các tập). */
export const DETECTIVE = {
	phuc: {name: 'Phúc', role: 'Thám tử, người dẫn chuyện duy nhất', shirt: HAPPY.navy, pants: '#2E3550', skin: '#EBC09A', hair: '#1F1A17'},
	hanh: {name: 'Hạnh', role: 'Cộng sự, KHÔNG thoại, chỉ phụ hoạ bằng biểu cảm/động tác', shirt: HAPPY.pink, pants: '#3B4A6B', skin: '#F7D9C4', hair: '#2A1E19'},
} as const;

export type DetectiveWho = keyof typeof DETECTIVE;

/** 14 biểu cảm có ảnh mặt chibi: public/assets/chibi/<who>-<key>-nn.png */
export const CHIBI_KEYS = ['neutral', 'happy', 'shocked', 'talk', 'think', 'wow', 'angry', 'sad', 'wink', 'confused', 'nervous', 'smug', 'sleepy', 'shy'] as const;
export type ChibiKey = (typeof CHIBI_KEYS)[number];

/** Khung ảnh mặt chibi (px): rộng, cao, cằm tính từ trên xuống — cùng số với toon3d/chibi.tsx. */
export const CHIBI_FRAME: Record<DetectiveWho, {w: number; h: number; chin: number}> = {
	phuc: {w: 549, h: 700, chin: 658},
	hanh: {w: 600, h: 760, chin: 592},
};

export const chibiSrc = (who: DetectiveWho, k: ChibiKey) => `assets/chibi/${who}-${k}-nn.png`;

/** Biểu cảm (bộ 2D/3D) → ảnh chibi gần nhất. */
export const toChibiKey = (e?: string): ChibiKey => {
	switch (e) {
		case 'smile':
		case 'happy':
		case 'laugh':
		case 'cheer':
			return 'happy';
		case 'surprised':
		case 'shocked':
			return 'shocked';
		case 'worried':
		case 'fake':
			return 'nervous';
		case 'dizzy':
			return 'confused';
		case 'bored':
			return 'sleepy';
		case 'evil':
			return 'smug';
		case 'thinking':
			return 'think';
		case 'determined':
			return 'smug';
		default:
			return (CHIBI_KEYS as readonly string[]).includes(e ?? '') ? (e as ChibiKey) : 'neutral';
	}
};
