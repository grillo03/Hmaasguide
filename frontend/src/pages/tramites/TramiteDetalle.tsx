import { useParams, useNavigate } from 'react-router-dom'
import tramitesData from '../../data/tramites.json'
import type { Tramite } from '../../types/tramites'
import './TramiteDetalle.css'

const tramites = tramitesData as Tramite[]

export default function TramiteDetalle() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const tramite = tramites.find((t) => t.id === id)

  if (!tramite) {
    return (
      <main className="detalle-container">
        <div className="detalle-no-encontrado">
          <span aria-hidden="true">🔍</span>
          <h1>Trámite no encontrado</h1>
          <p>No encontramos el trámite que buscas.</p>
          <button
            className="btn-volver"
            onClick={() => navigate('/tramites')}
          >
            ← Ver todos los trámites
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="detalle-container">

      {/* Navegación */}
      <nav className="detalle-nav" aria-label="Navegación de regreso">
        <button
          className="btn-volver"
          onClick={() => navigate('/tramites')}
          aria-label="Volver a la lista de trámites"
        >
          ← Trámites
        </button>
        <button
          className="btn-volver btn-volver--secundario"
          onClick={() => navigate('/')}
          aria-label="Volver al inicio"
        >
          Inicio
        </button>
      </nav>

      {/* Encabezado del trámite */}
      <header className="detalle-header">
        <div className="detalle-header-top">
          <span className="detalle-icono" aria-hidden="true">{tramite.icono}</span>
          <div>
            <span className="detalle-categoria">{tramite.categoria}</span>
            <h1 className="detalle-titulo">{tramite.titulo}</h1>
          </div>
        </div>

        <div className="detalle-meta">
          <span className="detalle-tiempo">
            <span aria-hidden="true">⏱</span> Tiempo estimado: {tramite.tiempoEstimado}
          </span>
          <span className="detalle-institucion">
            <span aria-hidden="true">🏛</span> {tramite.nombreInstitucion}
          </span>
        </div>

        {/* Etiqueta demostrativa */}
        <div className="etiqueta-demo" role="note" aria-label="Aviso de contenido demostrativo">
          <span aria-hidden="true">⚠️</span>
          <span>
            <strong>Contenido demostrativo.</strong> Los pasos reflejan el flujo general del portal oficial
            pero pueden cambiar. Verifica siempre la información directamente en el sitio institucional.
            Última verificación: {tramite.fechaVerificacion}.
          </span>
        </div>
      </header>

      {/* Aviso de seguridad fijo */}
      <div className="aviso-seguridad" role="note" aria-label="Aviso de seguridad">
        <span className="aviso-icono" aria-hidden="true">🔒</span>
        <div>
          <strong>Tu seguridad es lo primero</strong>
          <ul>
            <li>HmaasGuide <strong>nunca</strong> te pedirá contraseñas ni datos personales.</li>
            <li>Ingresa tus datos únicamente en el portal oficial: <strong>{tramite.urlOficial}</strong></li>
            <li>No guardamos ningún dato tuyo.</li>
          </ul>
        </div>
      </div>

      {/* Requisitos previos */}
      <section aria-labelledby="requisitos-heading" className="detalle-seccion">
        <h2 id="requisitos-heading" className="detalle-seccion-titulo">
          <span aria-hidden="true">📋</span> Qué necesitas antes de empezar
        </h2>
        <ul className="requisitos-lista">
          {tramite.requisitos.map((req, i) => (
            <li key={i} className="requisito-item">
              <span className="requisito-check" aria-hidden="true">✓</span>
              {req}
            </li>
          ))}
        </ul>
      </section>

      {/* Pasos */}
      <section aria-labelledby="pasos-heading" className="detalle-seccion">
        <h2 id="pasos-heading" className="detalle-seccion-titulo">
          <span aria-hidden="true">👣</span> Pasos a seguir
        </h2>
        <ol className="pasos-lista" aria-label="Pasos del trámite">
          {tramite.pasos.map((paso) => (
            <li key={paso.numero} className="paso-item">
              <div className="paso-numero" aria-label={`Paso ${paso.numero}`}>
                {paso.numero}
              </div>
              <div className="paso-contenido">
                <h3 className="paso-titulo">{paso.titulo}</h3>
                <p className="paso-descripcion">{paso.descripcion}</p>
                {paso.consejo && (
                  <div className="paso-consejo" role="note">
                    <span aria-hidden="true">💡</span>
                    <span>{paso.consejo}</span>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Nota importante */}
      {tramite.notaImportante && (
        <div className="nota-importante" role="note" aria-label="Nota importante">
          <span className="nota-icono" aria-hidden="true">🛑</span>
          <p>{tramite.notaImportante}</p>
        </div>
      )}

      {/* Enlace oficial */}
      <section className="detalle-seccion enlace-oficial-seccion" aria-labelledby="enlace-heading">
        <h2 id="enlace-heading" className="detalle-seccion-titulo">
          <span aria-hidden="true">🌐</span> Portal oficial
        </h2>
        <p className="enlace-instruccion">
          Cuando estés listo, abre el portal oficial en una nueva pestaña:
        </p>
        <a
          href={tramite.urlOficial}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-portal-oficial"
          aria-label={`Ir al portal oficial de ${tramite.nombreInstitucion} (abre en nueva pestaña)`}
        >
          <span aria-hidden="true">↗</span>
          Ir al portal oficial
        </a>
        <p className="enlace-url" aria-label={`Dirección oficial: ${tramite.urlOficial}`}>
          {tramite.urlOficial}
        </p>
      </section>

    </main>
  )
}
