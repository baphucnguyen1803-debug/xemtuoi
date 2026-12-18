import { Route, Routes } from 'react-router-dom'
import { ManChao } from './screens/ManChao'
import { ManNamSinh } from './screens/ManNamSinh'
import { ManKetQua } from './screens/ManKetQua'
import { CachTinhPage } from './pages/CachTinhPage'

export default function App() {
  return (
    <div className="app-shell">
      <Routes>
        <Route path="/" element={<ManChao />} />
        <Route path="/nam-sinh" element={<ManNamSinh />} />
        <Route path="/ket-qua" element={<ManKetQua />} />
        <Route path="/cach-tinh" element={<CachTinhPage />} />
      </Routes>
    </div>
  )
}
