import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import tutorialesData from '../../data/tutoriales.json'
import type { Tutorial } from '../../types/tutoriales'
import './AyudaDetalle.css'

const tutoriales = tutorialesData as Tutorial[]

export default function AyudaDetalle() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [pasoActual, setPasoActual] = useState(0)
  const [terminado, setTerminado] = useState(false)

  const tutorial = tutoriales.find((t) => t.id === id)

  if (!tutorial) {
    return (
      <main className="det-container">
        <div className="det-no-encontrado">
          <span aria-hidden="true">🔍</span>
          <h1>Tutorial no encontrado</h1>
          <p>No encontramos el tutorial que buscas.</p>
          <button className="det-btn-sec" onClick={() => navigate('/ayuda')}>
            ← Ver todos los tutoriales
          </button>
        </div>
      </main>
    )
  }

  const totalPasos = tutorial.pasos.length
  const paso = tutorial.pasos[pasoActual]
  const esPrimero = pasoActual === 0
  const esUltimo = pasoActual === totalPasos - 1
  const progresoPct = Math.round(((pasoActual + 1) / totalPasos) * 100)

  function irAnterior() {
    if (!esPrimero) {
      setPasoActual((p) => p - 1)
      setTerminado(false)
    }
  }

  function irSiguiente() {
    if (!esUltimo) {
      setPasoActual((p) => p + 1)
    } else {
      setTerminado(true)
    }
  }

  function reiniciar() {
    setPasoActual(0)
    setTerminado(false)
  }

  return (
    <main className="det-container">

      {/* Navegación superior */}
      <nav className="det-nav" aria-label="Navegación de regreso">
        <button
          className="det-btn-sec"
          onClick={() => navigate('/ayuda')}
          aria-label="Volver a tutoriales"
        >
          ← Tutoriales
        </button>
        <button
          className="det-btn-sec det-btn-sec--tenue"
          onClick={() => navigate('/')}
          aria-label="Volver al inicio"
        >
          Inicio
        </button>
      </nav>

      {/* Encabezado del tutorial */}
      <header className="det-header">
        <div className="det-header-top">
          <span className="det-icono" aria-hidden="true">{tutorial.icono}</span>
          <div>
            <span className="det-categoria">{tutorial.categoria}</span>
            <h1 className="det-titulo">{tutorial.titulo}</h1>
          </div>
        </div>
        <div className="det-meta">
          <span><span aria-hidden="true">⏱</span> {tutorial.tiempoEstimado}</span>
          <span><span aria-hidden="true">👣</span> {totalPasos} pasos</span>
        </div>
        <div className="det-etiqueta-demo" role="note">
          <span aria-hidden="true">⚠️</span>
          <span>
            <strong>Contenido demostrativo.</strong> Los pasos son orientativos y pueden
            variar según el modelo de teléfono o versión de la aplicación.
          </span>
        </div>
      </header>

      {/* Requisitos */}
      <section aria-labelledby="req-heading" className="det-seccion">
        <h2 id="req-heading" className="det-seccion-titulo">
          <span aria-hidden="true">📋</span> Qué necesitas antes de empezar
        </h2>
        <ul className="det-requisitos">
          {tutorial.requisitos.map((req, i) => (
            <li key={i} className="det-requisito-item">
              <span className="det-check" aria-hidden="true">✓</span>
              {req}
            </li>
          ))}
        </ul>
      </section>

      {/* Pantalla de completado */}
      {terminado ? (
        <section className="det-completado" aria-labelledby="completado-heading">
          <span className="det-completado-icono" aria-hidden="true">🎉</span>
          <h2 id="completado-heading">¡Lo lograste!</h2>
          <p>Completaste el tutorial <strong>{tutorial.titulo}</strong>.</p>
          <p className="det-completado-nota">
            Si necesitas repasar algún paso, puedes volver al principio.
          </p>
          <div className="det-completado-acciones">
            <button className="det-btn-pri" onClick={reiniciar}>
              Volver a empezar
            </button>
            <button className="det-btn-sec" onClick={() => navigate('/ayuda')}>
              Ver más tutoriales
            </button>
          </div>
        </section>
      ) : (
        /* Vista de paso activo */
        <section aria-labelledby="paso-heading" className="det-seccion">
          <h2 className="det-seccion-titulo" id="paso-heading">
            <span aria-hidden="true">👣</span> Sigue los pasos
          </h2>

          {/* Barra de progreso */}
          <div className="det-progreso-bloque" aria-label={`Paso ${pasoActual + 1} de ${totalPasos}`}>
            <div className="det-progreso-texto">
              <span>Paso <strong>{pasoActual + 1}</strong> de {totalPasos}</span>
              <span>{progresoPct}% completado</span>
            </div>
            <div
              className="det-progreso-barra"
              role="progressbar"
              aria-valuenow={progresoPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${progresoPct} por ciento completado`}
            >
              <div
                className="det-progreso-relleno"
                style={{ width: `${progresoPct}%` }}
              />
            </div>

            {/* Indicadores de paso */}
            <ol className="det-pasos-indicadores" aria-hidden="true">
              {tutorial.pasos.map((_, i) => (
                <li
                  key={i}
                  className={`det-indicador${i === pasoActual ? ' det-indicador--activo' : i < pasoActual ? ' det-indicador--hecho' : ''}`}
                >
                  {i < pasoActual ? '✓' : i + 1}
                </li>
              ))}
            </ol>
          </div>

          {/* Tarjeta del paso actual */}
          <div
            className="det-paso-tarjeta"
            aria-live="polite"
            aria-atomic="true"
          >
            <div className="det-paso-numero" aria-hidden="true">
              {paso.numero}
            </div>
            <div className="det-paso-cuerpo">
              <h3 className="det-paso-titulo">{paso.titulo}</h3>
              <p className="det-paso-descripcion">{paso.descripcion}</p>
              {paso.consejo && (
                <div className="det-paso-consejo" role="note">
                  <span aria-hidden="true">💡</span>
                  <span>{paso.consejo}</span>
                </div>
              )}
            </div>
          </div>

          {/* Botones de navegación */}
          <div className="det-nav-pasos">
            <button
              className="det-btn-nav det-btn-nav--sec"
              onClick={irAnterior}
              disabled={esPrimero}
              aria-label="Ir al paso anterior"
            >
              ← Anterior
            </button>
            <button
              className="det-btn-nav det-btn-nav--pri"
              onClick={irSiguiente}
              aria-label={esUltimo ? 'Finalizar tutorial' : 'Ir al siguiente paso'}
            >
              {esUltimo ? 'Finalizar ✓' : 'Siguiente →'}
            </button>
          </div>
        </section>
      )}

    </main>
  )
}
