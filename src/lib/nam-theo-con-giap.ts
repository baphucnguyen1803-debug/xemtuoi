import { rigIdFromLunarYear } from './amlich'
import type { RigId } from './rig'

const NAM_DAU = 1930
const NAM_CUOI = 2026

/** Các năm 1930–2026 thuộc một con giáp, ví dụ Mão: 1939, 1951, … 2023. */
export function namTheoConGiap(id: RigId): number[] {
  const nam: number[] = []
  for (let n = NAM_DAU; n <= NAM_CUOI; n++) if (rigIdFromLunarYear(n) === id) nam.push(n)
  return nam
}
