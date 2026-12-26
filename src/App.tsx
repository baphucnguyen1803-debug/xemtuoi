import { Route, Routes } from 'react-router-dom'
import { DoLuotXem } from './components/DoLuotXem'
import { HeaderLogo } from './components/HeaderLogo'
import { ScrollToTop } from './components/ScrollToTop'
import { ManChao } from './screens/ManChao'
import { ManNamSinh } from './screens/ManNamSinh'
import { ManNamSinhThang } from './screens/ManNamSinhThang'
import { ManKetQua } from './screens/ManKetQua'
import { ManLamThiep } from './screens/ManLamThiep'
import { ManGuiThiep } from './screens/ManGuiThiep'
import { ManKhongTimThay } from './screens/ManKhongTimThay'
import { ManAnhTuoi } from './screens/ManAnhTuoi'
import { ManXemThem } from './screens/ManXemThem'
import { ManSticker } from './screens/ManSticker'
import { ManXongDat } from './screens/ManXongDat'
import { ManLichTet } from './screens/ManLichTet'
import { ManRutLoc } from './screens/ManRutLoc'
import { CachTinhPage } from './pages/CachTinhPage'

export default function App() {
  return (
    <div className="app-shell">
      <ScrollToTop />
      <DoLuotXem />
      <HeaderLogo />
      <Routes>
        <Route path="/" element={<ManChao />} />
        <Route path="/nam-sinh" element={<ManNamSinh />} />
        <Route path="/nam-sinh/thang" element={<ManNamSinhThang />} />
        <Route path="/ket-qua" element={<ManKetQua />} />
        <Route path="/xem-them" element={<ManXemThem />} />
        <Route path="/lam-thiep" element={<ManLamThiep />} />
        <Route path="/gui-thiep" element={<ManGuiThiep />} />
        <Route path="/anh-tuoi" element={<ManAnhTuoi />} />
        <Route path="/cach-tinh" element={<CachTinhPage />} />
        <Route path="/sticker" element={<ManSticker />} />
        <Route path="/xong-dat" element={<ManXongDat />} />
        <Route path="/lich-tet" element={<ManLichTet />} />
        <Route path="/rut-loc" element={<ManRutLoc />} />
        <Route path="*" element={<ManKhongTimThay />} />
      </Routes>
    </div>
  )
}
