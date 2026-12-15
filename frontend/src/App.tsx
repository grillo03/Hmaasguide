import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import Home from './pages/home/Home'
import Tramites from './pages/tramites/Tramites'
import TramiteDetalle from './pages/tramites/TramiteDetalle'
import Prevencion from './pages/prevencion/Prevencion'
import Ayuda from './pages/ayuda/Ayuda'
import AyudaDetalle from './pages/ayuda/AyudaDetalle'
import './App.css'
import AndroidBackButton from './components/AndroidBackButton'

export default function App() {
  return (
    <div className="app">
      <ScrollToTop />
      <AndroidBackButton />
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tramites" element={<Tramites />} />
        <Route path="/tramites/:id" element={<TramiteDetalle />} />
        <Route path="/prevencion" element={<Prevencion />} />
        <Route path="/ayuda" element={<Ayuda />} />
        <Route path="/ayuda/:id" element={<AyudaDetalle />} />
      </Routes>
      <Footer />
    </div>
  )
}
