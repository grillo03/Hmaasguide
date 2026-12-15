import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import tramitesData from '../../data/tramites.json'
import type { Tramite } from '../../types/tramites'
import './Tramites.css'

const tramites = tramitesData as Tramite[]

export default function Tramites() {
  const navigate = useNavigate()
  const [busqueda, setBusqueda] = useState('')

  const tramitesFiltrados = tramites.filter((t) => {
    const texto = busqueda.toLowerCase().trim()
    if (!texto) return true
    return (
      t.titulo.toLowerCase().includes(texto) ||
      t.descripcion.toLowerCase().includes(texto) ||
      t.categoria.toLowerCase().includes(texto) ||
      t.nombreInstitucion.toLowerCase().includes(texto)
    )
  })

  return (
    <main className="tramites-container">

      <div className="tramites-header">
        <button
          className="back-button"
          onClick={() => navigate('/')}
          aria-label="Volver al inicio"
        >
          ← Volver al inicio
        </button>
        <span className="page-eyebrow">GUÍAS DIGITALES</span>
        <h1>Trámites en internet</h1>
        <p className="page-subtitle">
          Elige el trámite que quieres realizar y te guiaremos paso a paso.
          No necesitas saber de tecnología.
        </p>
      </div>

      {/* Búsqueda */}
      <div className="busqueda-bloque">
        <label htmlFor="busqueda-input" className="busqueda-label">
          Busca un trámite
        </label>
        <div className="busqueda-campo">
          <span className="busqueda-icono" aria-hidden="true">🔍</span>
          <input
            id="busqueda-input"
            type="search"
            className="busqueda-input"
            placeholder="Ej: CURP, IMSS, AFORE…"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            aria-label="Buscar trámite por nombre o institución"
          />
          {busqueda && (
            <button
              className="busqueda-limpiar"
              onClick={() => setBusqueda('')}
              aria-label="Limpiar búsqueda"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Resultados */}
      {tramitesFiltrados.length === 0 ? (
        <div className="tramites-vacio" role="status">
          <span aria-hidden="true">🔍</span>
          <p>No encontramos trámites para "<strong>{busqueda}</strong>".</p>
          <button className="back-button" onClick={() => setBusqueda('')}>
            Ver todos los trámites
          </button>
        </div>
      ) : (
        <>
          <p className="tramites-contador" role="status" aria-live="polite">
            {tramitesFiltrados.length === tramites.length
              ? `${tramites.length} trámites disponibles`
              : `${tramitesFiltrados.length} resultado${tramitesFiltrados.length !== 1 ? 's' : ''}`}
          </p>

          <ul className="tramites-lista" aria-label="Lista de trámites">
            {tramitesFiltrados.map((tramite) => (
              <li key={tramite.id}>
                <button
                  className="tramite-tarjeta"
                  onClick={() => navigate(`/tramites/${tramite.id}`)}
                  aria-label={`Ver guía: ${tramite.titulo}`}
                >
                  <div className="tarjeta-izquierda">
                    <span className="tarjeta-icono" aria-hidden="true">
                      {tramite.icono}
                    </span>
                  </div>
                  <div className="tarjeta-contenido">
                    <span className="tarjeta-categoria">{tramite.categoria}</span>
                    <span className="tarjeta-titulo">{tramite.titulo}</span>
                    <span className="tarjeta-descripcion">{tramite.descripcion}</span>
                    <span className="tarjeta-meta">
                      <span aria-hidden="true">⏱</span> {tramite.tiempoEstimado}
                    </span>
                  </div>
                  <span className="tarjeta-flecha" aria-hidden="true">→</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="tramites-aviso-demo" role="note">
        <span aria-hidden="true">⚠️</span>
        <span>
          <strong>Contenido demostrativo.</strong> Los trámites mostrados son ejemplos orientativos.
          Verifica siempre la información actualizada en el portal oficial de cada institución.
        </span>
      </div>

    </main>
  )
}
