/**
 * RIG_IDS phải khớp vendor/remotion-econ/src/rigCore.ts
 * (Tý=tys, Tỵ=tyr). Không import rigCore ở đây để tránh kéo three.js vào gói đầu trang.
 */

import { assetUrl } from './duong-dan'

export type RigId =
  | 'tys'
  | 'suu'
  | 'dan'
  | 'mao'
  | 'thin'
  | 'tyr'
  | 'ngo'
  | 'mui'
  | 'than'
  | 'dau'
  | 'tuat'
  | 'hoi'

export const RIG_IDS: RigId[] = [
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
]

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
  return (RIG_IDS as readonly string[]).includes(value as RigId)
}

export function modelUrl(id: RigId): string {
  return assetUrl(`models/congiap-rig/${id}.glb`)
}
