import { describe, expect, it } from 'vitest'
import { tuoiMu } from '../src/lib/amlich'
import { saoChieuMenh } from '../src/lib/sao-chieu-menh'

/**
 * Bảng sao năm 2027 chép từ xemlicham.com/sao-han/2027, đối chiếu ngaydep.com (24/12/2026).
 * [năm âm lịch, nam, nữ]. Không sinh từ công thức của web, để bắt lỗi nếu ai sửa nhầm bảng.
 */
const BANG: Array<[number, string, string]> = [
  [1946, 'La Hầu', 'Kế Đô'],
  [1947, 'Mộc Đức', 'Thuỷ Diệu'],
  [1948, 'Thái Âm', 'Thái Bạch'],
  [1949, 'Kế Đô', 'Thái Dương'],
  [1950, 'Vân Hớn', 'La Hầu'],
  [1951, 'Thái Dương', 'Thổ Tú'],
  [1952, 'Thái Bạch', 'Thái Âm'],
  [1953, 'Thuỷ Diệu', 'Mộc Đức'],
  [1954, 'Thổ Tú', 'Vân Hớn'],
  [1955, 'La Hầu', 'Kế Đô'],
  [1956, 'Mộc Đức', 'Thuỷ Diệu'],
  [1957, 'Thái Âm', 'Thái Bạch'],
  [1958, 'Kế Đô', 'Thái Dương'],
  [1959, 'Vân Hớn', 'La Hầu'],
  [1960, 'Thái Dương', 'Thổ Tú'],
  [1961, 'Thái Bạch', 'Thái Âm'],
  [1962, 'Thuỷ Diệu', 'Mộc Đức'],
  [1963, 'Thổ Tú', 'Vân Hớn'],
  [1964, 'La Hầu', 'Kế Đô'],
  [1965, 'Mộc Đức', 'Thuỷ Diệu'],
  [1966, 'Thái Âm', 'Thái Bạch'],
  [1967, 'Kế Đô', 'Thái Dương'],
  [1968, 'Vân Hớn', 'La Hầu'],
  [1969, 'Thái Dương', 'Thổ Tú'],
  [1970, 'Thái Bạch', 'Thái Âm'],
  [1971, 'Thuỷ Diệu', 'Mộc Đức'],
  [1972, 'Thổ Tú', 'Vân Hớn'],
  [1973, 'La Hầu', 'Kế Đô'],
  [1974, 'Mộc Đức', 'Thuỷ Diệu'],
  [1975, 'Thái Âm', 'Thái Bạch'],
  [1976, 'Kế Đô', 'Thái Dương'],
  [1977, 'Vân Hớn', 'La Hầu'],
  [1978, 'Thái Dương', 'Thổ Tú'],
  [1979, 'Thái Bạch', 'Thái Âm'],
  [1980, 'Thuỷ Diệu', 'Mộc Đức'],
  [1981, 'Thổ Tú', 'Vân Hớn'],
  [1982, 'La Hầu', 'Kế Đô'],
  [1983, 'Mộc Đức', 'Thuỷ Diệu'],
  [1984, 'Thái Âm', 'Thái Bạch'],
  [1985, 'Kế Đô', 'Thái Dương'],
  [1986, 'Vân Hớn', 'La Hầu'],
  [1987, 'Thái Dương', 'Thổ Tú'],
  [1988, 'Thái Bạch', 'Thái Âm'],
  [1989, 'Thuỷ Diệu', 'Mộc Đức'],
  [1990, 'Thổ Tú', 'Vân Hớn'],
  [1991, 'La Hầu', 'Kế Đô'],
  [1992, 'Mộc Đức', 'Thuỷ Diệu'],
  [1993, 'Thái Âm', 'Thái Bạch'],
  [1994, 'Kế Đô', 'Thái Dương'],
  [1995, 'Vân Hớn', 'La Hầu'],
  [1996, 'Thái Dương', 'Thổ Tú'],
  [1997, 'Thái Bạch', 'Thái Âm'],
  [1998, 'Thuỷ Diệu', 'Mộc Đức'],
  [1999, 'Thổ Tú', 'Vân Hớn'],
  [2000, 'La Hầu', 'Kế Đô'],
  [2001, 'Mộc Đức', 'Thuỷ Diệu'],
  [2002, 'Thái Âm', 'Thái Bạch'],
  [2003, 'Kế Đô', 'Thái Dương'],
  [2004, 'Vân Hớn', 'La Hầu'],
  [2005, 'Thái Dương', 'Thổ Tú'],
  [2006, 'Thái Bạch', 'Thái Âm'],
  [2007, 'Thuỷ Diệu', 'Mộc Đức'],
  [2008, 'Thổ Tú', 'Vân Hớn'],
  [2009, 'La Hầu', 'Kế Đô'],
  [2010, 'Mộc Đức', 'Thuỷ Diệu'],
  [2011, 'Thái Âm', 'Thái Bạch'],
  [2012, 'Kế Đô', 'Thái Dương'],
  [2013, 'Vân Hớn', 'La Hầu'],
  [2014, 'Thái Dương', 'Thổ Tú'],
  [2015, 'Thái Bạch', 'Thái Âm'],
  [2016, 'Thuỷ Diệu', 'Mộc Đức'],
  [2017, 'Thổ Tú', 'Vân Hớn'],
]

describe('sao chiếu mệnh 2027 khớp bảng tra bên ngoài, cả nam và nữ', () => {
  it('đủ 72 năm sinh 1946–2017', () => {
    expect(BANG.map((b) => b[0])).toEqual(Array.from({ length: 72 }, (_, i) => 1946 + i))
  })
  it('từng năm: nam và nữ đúng sao, luôn khác nhau', () => {
    for (const [nam, saoNam, saoNu] of BANG) {
      expect([nam, saoChieuMenh(tuoiMu(nam, 2027), 'nam').ten, saoChieuMenh(tuoiMu(nam, 2027), 'nu').ten]).toEqual([nam, saoNam, saoNu])
      expect(saoNam).not.toBe(saoNu)
    }
  })
})
