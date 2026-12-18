/** Map tên màu tiếng Việt → mã hex để vẽ swatch. */
export const MAU_HEX: Record<string, string> = {
  trắng: '#F5F5F5',
  xám: '#9E9E9E',
  ghi: '#6B6B6B',
  bạc: '#C0C0C0',
  'xanh lá': '#2E9E5B',
  đen: '#1A1A1A',
  'xanh dương': '#2F6FD6',
  đỏ: '#E5483B',
  cam: '#F5A332',
  hồng: '#E85A9B',
  tím: '#7B4DBA',
  vàng: '#F5C842',
  'nâu đất': '#8B5A2B',
}

export function hexMau(ten: string): string {
  return MAU_HEX[ten] ?? '#8FD0F2'
}
