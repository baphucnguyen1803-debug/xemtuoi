import { HAPPY as VENDOR } from '../../vendor/remotion-econ/src/brand'

/**
 * Bộ màu kênh — lấy từ vendor/remotion-econ/src/brand.ts (HAPPY).
 * Alias giữ tên ngắn dùng trong CSS/UI (teal = turquoise, blue = check).
 */
export const HAPPY = {
  navy: VENDOR.navy,
  white: VENDOR.white,
  teal: VENDOR.turquoise,
  orange: VENDOR.orange,
  sky: VENDOR.sky,
  red: VENDOR.red,
  green: VENDOR.green,
  blue: VENDOR.check,
  /** Trắng ngà cho đế logo thiệp (SPEC mục 8) */
  cream: '#FFF8EE',
  paper: VENDOR.paper,
  turquoise: VENDOR.turquoise,
  check: VENDOR.check,
} as const

export type HappyColor = (typeof HAPPY)[keyof typeof HAPPY]
export { VENDOR as HAPPY_VENDOR }
