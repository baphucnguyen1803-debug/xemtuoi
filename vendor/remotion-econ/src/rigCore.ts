/**
 * RIG_IDS cho bộ con giáp 3D (Lều báo Happy).
 *
 * Khi copy đủ từ xemtuoi-assets/vendor/remotion-econ, file này sẽ được
 * thay bằng bản đầy đủ (động tác + three 0.186.1). Giữ đúng id tiếng Việt
 * không dấu: Tý = tys, Tỵ = tyr.
 */

export const RIG_IDS = [
  'tys',
  'suu',
  'dan',
  'mao',
  'thin',
  'tyr',
  'ngo',
  'mui',
  'than',
  'dau',
  'tuat',
  'hoi',
] as const

export type RigId = (typeof RIG_IDS)[number]

export const CON_GIAP_TEN: Record<RigId, string> = {
  tys: 'Tý',
  suu: 'Sửu',
  dan: 'Dần',
  mao: 'Mão',
  thin: 'Thìn',
  tyr: 'Tỵ',
  ngo: 'Ngọ',
  mui: 'Mùi',
  than: 'Thân',
  dau: 'Dậu',
  tuat: 'Tuất',
  hoi: 'Hợi',
}

/** Thứ tự địa chi: Tý=0 … Hợi=11 */
export const DIA_CHI_INDEX: Record<RigId, number> = {
  tys: 0,
  suu: 1,
  dan: 2,
  mao: 3,
  thin: 4,
  tyr: 5,
  ngo: 6,
  mui: 7,
  than: 8,
  dau: 9,
  tuat: 10,
  hoi: 11,
}

export function isRigId(value: string): value is RigId {
  return (RIG_IDS as readonly string[]).includes(value)
}
