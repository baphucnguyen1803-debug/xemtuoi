/** Bộ màu Lều báo Happy — SPEC mục 3. Thay bằng brand.ts từ remotion-econ khi có. */
export const HAPPY = {
  navy: '#1F3A68',
  white: '#FFFFFF',
  teal: '#2EC4B6',
  orange: '#F5A332',
  sky: '#8FD0F2',
  red: '#E5483B',
  green: '#2E9E5B',
  blue: '#2F6FD6',
  cream: '#FFF8EE',
} as const

export type HappyColor = (typeof HAPPY)[keyof typeof HAPPY]
