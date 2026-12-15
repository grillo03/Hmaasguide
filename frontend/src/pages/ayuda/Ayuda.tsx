import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import tutorialesData from '../../data/tutoriales.json'
import type { Tutorial } from '../../types/tutoriales'
import './Ayuda.css'

const tutoriales = tutorialesData as Tutorial[]

export default function Ayuda() {
  const navigate = useNavigate()
  const [busqueda, setBusqueda] = useState('')

  const filtrados = tutoriales.filter((t) => {
    const q = busqueda.toLowerCase().trim()
    if (!q) return true
    return (
      t.titulo.toLowerCase().includes(q) ||
      t.descripcion.toLowerCase().includes(q) ||
      t.categoria.toLowerCase().includes(q)
    )
  })

  return (
    <main className="ayuda-container">

      {/* Navegación */}
      <button
        className="ayuda-btn-volver"
        onClick={() => navigate('/')}
        aria-label="Volver al inicio"
      >
        ← Volver al inicio
      </button>

      {/* Encabezado */}
      <div className="ayuda-header">
        <span className="ayuda-eyebrow">TUTORIALES DIGITALES</span>
        <h1>Ayuda con internet</h1>
        <p className="ayuda-subtitulo">
          Elige un tutorial y te explicamos paso a paso cómo hacerlo,
          con instrucciones claras y sencillas.
        </p>
      </div>

      {/* Búsqueda */}
      <div className="ayuda-busqueda-bloque">
        <label htmlFor="ayuda-busqueda" className="ayuda-busqueda-label">
          Busca un tutorial
        </label>
        <div className="ayuda-busqueda-campo">
          <span aria-hidden="true">🔍</span>
          <input
            id="ayuda-busqueda"
            type="search"
            className="ayuda-busqueda-input"
            placeholder="Ej: Wi-Fi, fotos, videollamada…"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            aria-label="Buscar tutorial"
          />
          {busqueda && (
            <button
              className="ayuda-busqueda-limpiar"
              onClick={() => setBusqueda('')}
              aria-label="Limpiar búsqueda"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Resultados */}
      {filtrados.length === 0 ? (
        <div className="ayuda-vacio" role="status">
          <span aria-hidden="true">🔍</span>
          <p>No encontramos tutoriales para "<strong>{busqueda}</strong>".</p>
          <button className="ayuda-btn-volver" onClick={() => setBusqueda('')}>
            Ver todos los tutoriales
          </button>
        </div>
      ) : (
        <>
          <p className="ayuda-contador" role="status" aria-live="polite">
            {filtrados.length === tutoriales.length
              ? `${tutoriales.length} tutoriales disponibles`
              : `${filtrados.length} resultado${filtrados.length !== 1 ? 's' : ''}`}
          </p>

          <ul className="ayuda-lista" aria-label="Lista de tutoriales">
            {filtrados.map((tutorial) => (
              <li key={tutorial.id}>
                <button
                  className="ayuda-tarjeta"
                  onClick={() => navigate(`/ayuda/${tutorial.id}`)}
                  aria-label={`Ver tutorial: ${tutorial.titulo}`}
                >
                  <span className="ayuda-tarjeta-icono" aria-hidden="true">
                    {tutorial.icono}
                  </span>
                  <div className="ayuda-tarjeta-contenido">
                    <span className="ayuda-tarjeta-categoria">{tutorial.categoria}</span>
                    <span className="ayuda-tarjeta-titulo">{tutorial.titulo}</span>
                    <span className="ayuda-tarjeta-descripcion">{tutorial.descripcion}</span>
                    <span className="ayuda-tarjeta-meta">
                      <span aria-hidden="true">⏱</span> {tutorial.tiempoEstimado}
                      <span className="ayuda-tarjeta-pasos" aria-hidden="true">
                        · {tutorial.pasos.length} pasos
                      </span>
                    </span>
                  </div>
                  <span className="ayuda-tarjeta-flecha" aria-hidden="true">→</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {/* Sección IA — próximamente */}
      <section className="ayuda-ia-pronto" aria-labelledby="ia-heading">
        <div className="ayuda-ia-icono" aria-hidden="true">💬</div>
        <div className="ayuda-ia-contenido">
          <span className="ayuda-ia-etiqueta">PRÓXIMAMENTE</span>
          <h2 id="ia-heading" className="ayuda-ia-titulo">
            Asistente digital con IA
          </h2>
          <p className="ayuda-ia-descripcion">
            Pronto podrás escribir tu duda con tus propias palabras y recibir
            una respuesta personalizada, paso a paso.
          </p>
          <p className="ayuda-ia-nota">
            Estará disponible de forma gratuita con hasta <strong>10 consultas
            por persona al mes</strong>.
          </p>
          <span className="ayuda-ia-badge" aria-label="Función no disponible aún">
            En desarrollo
          </span>
        </div>
      </section>

    </main>
  )
}
