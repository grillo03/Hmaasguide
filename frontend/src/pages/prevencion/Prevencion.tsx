
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { analizarMensaje } from '../../utils/detectorFraude'
import type { ResultadoAnalisis } from '../../types/prevencion'
import './Prevencion.css'

// ---------------------------------------------------------------------------
// Configuración de AWS
// ---------------------------------------------------------------------------

const API_EVENTOS_URL =
  'https://h0ujpb1pqf.execute-api.us-east-1.amazonaws.com/eventos'

// ---------------------------------------------------------------------------
// Ejemplos demostrativos — no son mensajes reales
// ---------------------------------------------------------------------------

const EJEMPLOS = [
  {
    etiqueta: 'Ejemplo de riesgo alto',
    texto:
      'BBVA URGENTE: Tu cuenta será bloqueada en 24 horas. Confirma tus datos y código de verificación haciendo clic aquí: actualizar-cuenta.xyz o será suspendida de inmediato.',
  },
  {
    etiqueta: 'Ejemplo de riesgo medio',
    texto:
      '¡Felicidades! Eres el ganador de un sorteo especial. Fuiste elegido entre miles de participantes. Responde este mensaje para reclamar tu premio antes de que venza hoy.',
  },
  {
    etiqueta: 'Ejemplo de riesgo bajo',
    texto:
      'Hola, te escribo para recordarte que mañana tenemos reunión a las 10 de la mañana. Por favor confirma si puedes asistir. Saludos.',
  },
]

// ---------------------------------------------------------------------------
// Configuración visual por nivel
// ---------------------------------------------------------------------------

const CONFIG_NIVEL = {
  alto: {
    icono: '🔴',
    etiqueta: 'Riesgo orientativo: Alto',
    clase: 'resultado--alto',
  },
  medio: {
    icono: '🟡',
    etiqueta: 'Riesgo orientativo: Medio',
    clase: 'resultado--medio',
  },
  bajo: {
    icono: '🟢',
    etiqueta: 'Sin señales conocidas detectadas',
    clase: 'resultado--bajo',
  },
}

// ---------------------------------------------------------------------------
// Componente
// ---------------------------------------------------------------------------

export default function Prevencion() {
  const navigate = useNavigate()

  const [texto, setTexto] = useState('')
  const [resultado, setResultado] =
    useState<ResultadoAnalisis | null>(null)

  const [estadoEnvio, setEstadoEnvio] = useState<
    'idle' | 'enviando' | 'enviado' | 'error'
  >('idle')

  // -------------------------------------------------------------------------
  // Enviar únicamente datos estadísticos a AWS
  // -------------------------------------------------------------------------

  async function registrarEvento(analisis: ResultadoAnalisis) {
    setEstadoEnvio('enviando')

    const evento = {
      risk_level: analisis.nivel,
      fraud_type: [
        ...new Set(
          analisis.senales.map((senal) => senal.categoria)
        ),
      ],
    }

    try {
      const respuesta = await fetch(API_EVENTOS_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(evento),
      })

      if (!respuesta.ok) {
        throw new Error(`Error HTTP: ${respuesta.status}`)
      }

      const datos = await respuesta.json()

      console.log('Evento registrado en AWS:', datos.event_id)

      setEstadoEnvio('enviado')
    } catch (error) {
      console.warn(
        'No se pudo registrar el evento analítico:',
        error
      )

      setEstadoEnvio('error')
    }
  }

  // -------------------------------------------------------------------------
  // Analizar mensaje
  // -------------------------------------------------------------------------

  function handleAnalizar() {
    if (!texto.trim()) return

    // El detector analiza el texto localmente.
    const analisis = analizarMensaje(texto)

    // Se conserva el resultado aunque AWS no esté disponible.
    setResultado(analisis)

    // Se envían únicamente los datos estadísticos.
    void registrarEvento(analisis)
  }

  // -------------------------------------------------------------------------
  // Limpiar formulario
  // -------------------------------------------------------------------------

  function handleLimpiar() {
    setTexto('')
    setResultado(null)
    setEstadoEnvio('idle')
  }

  // -------------------------------------------------------------------------
  // Cargar ejemplo demostrativo
  // -------------------------------------------------------------------------

  function handleEjemplo(textoEjemplo: string) {
    setTexto(textoEjemplo)
    setResultado(null)
    setEstadoEnvio('idle')
  }

  const config = resultado
    ? CONFIG_NIVEL[resultado.nivel]
    : null

  // -------------------------------------------------------------------------
  // Interfaz
  // -------------------------------------------------------------------------

  return (
    <main className="prev-container">

      {/* Navegación */}
      <button
        className="prev-btn-volver"
        onClick={() => navigate('/')}
        aria-label="Volver al inicio"
      >
        ← Volver al inicio
      </button>

      {/* Encabezado */}
      <div className="prev-header">
        <span className="prev-eyebrow">
          SEGURIDAD EN INTERNET
        </span>

        <h1>Revisar algo sospechoso</h1>

        <p className="prev-subtitulo">
          Pega aquí el mensaje que quieres revisar. Te ayudamos
          a identificar posibles señales de alerta, sin afirmar certezas.
        </p>
      </div>

      {/* Aviso de seguridad */}
      <div
        className="prev-aviso"
        role="note"
        aria-label="Aviso de seguridad"
      >
        <span aria-hidden="true">🔒</span>

        <div>
          <strong>Antes de comenzar:</strong>

          <ul>
            <li>
              HmaasGuide <strong>nunca</strong> te pedirá
              contraseñas, NIP ni datos personales.
            </li>

            <li>
              El texto original se analiza localmente y
              <strong> no se envía ni se almacena en AWS.</strong>
            </li>

            <li>
              Solo se envían datos estadísticos del resultado:
              nivel de riesgo y categorías detectadas.
            </li>

            <li>
              Los resultados son orientativos, no afirmaciones definitivas.
            </li>
          </ul>
        </div>
      </div>

      {/* Área de entrada */}
      <div className="prev-entrada">

        <label
          htmlFor="mensaje-input"
          className="prev-label"
        >
          Pega o escribe el mensaje que quieres revisar
        </label>

        <textarea
          id="mensaje-input"
          className="prev-textarea"
          rows={6}
          placeholder="Escribe o pega aquí el mensaje, correo o texto que te generó dudas…"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          aria-describedby="aviso-privacidad"
          spellCheck={false}
        />

        <p
          id="aviso-privacidad"
          className="prev-privacidad"
        >
          Tu mensaje se analiza en este dispositivo.
          El texto original no se transmite a nuestros servidores;
          únicamente se comparten datos estadísticos del análisis.
        </p>

        <div className="prev-acciones">

          <button
            className="prev-btn-limpiar"
            onClick={handleLimpiar}
            disabled={!texto && !resultado}
            aria-label="Limpiar texto y resultado"
          >
            Limpiar
          </button>

          <button
            className="prev-btn-analizar"
            onClick={handleAnalizar}
            disabled={!texto.trim() || estadoEnvio === 'enviando'}
            aria-label="Analizar el mensaje"
          >
            Analizar →
          </button>

        </div>

        {/* Estado del envío a AWS */}
        {estadoEnvio === 'enviando' && (
          <p role="status">
            Registrando datos estadísticos...
          </p>
        )}

        {estadoEnvio === 'enviado' && (
          <p role="status">
            ✓ Análisis registrado correctamente.
          </p>
        )}

        {estadoEnvio === 'error' && (
          <p role="status">
            El análisis se completó, pero no se pudo registrar
            el evento estadístico.
          </p>
        )}

      </div>

      {/* Resultado */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        aria-label="Resultado del análisis"
      >
        {resultado && config && (
          <div className={`prev-resultado ${config.clase}`}>

            {/* Nivel */}
            <div className="resultado-nivel">

              <span
                className="resultado-nivel-icono"
                aria-hidden="true"
              >
                {config.icono}
              </span>

              <span className="resultado-nivel-texto">
                {config.etiqueta}
              </span>

            </div>

            {/* Resumen */}
            <p className="resultado-resumen">
              {resultado.resumen}
            </p>

            {/* Señales detectadas */}
            {resultado.senales.length > 0 && (
              <div className="resultado-senales">

                <h2 className="resultado-subtitulo">
                  Señales detectadas
                </h2>

                <ul className="senales-lista">
                  {resultado.senales.map((s, i) => (
                    <li
                      key={i}
                      className="senal-item"
                    >
                      <span className="senal-categoria">
                        {s.categoria}
                      </span>

                      <span className="senal-descripcion">
                        {s.descripcion}
                      </span>
                    </li>
                  ))}
                </ul>

              </div>
            )}

            {/* Recomendaciones */}
            <div className="resultado-recomendaciones">

              <h2 className="resultado-subtitulo">
                Qué puedes hacer
              </h2>

              <ul className="recomendaciones-lista">
                {resultado.recomendaciones.map((r, i) => (
                  <li
                    key={i}
                    className="recomendacion-item"
                  >
                    <span aria-hidden="true">✓</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>

            </div>

            {/* Descargo */}
            <p className="resultado-descargo">
              {resultado.descargo}
            </p>

          </div>
        )}
      </div>

      {/* Ejemplos demostrativos */}
      <div
        className="prev-ejemplos"
        aria-labelledby="ejemplos-heading"
      >

        <h2
          id="ejemplos-heading"
          className="prev-ejemplos-titulo"
        >
          Ejemplos para probar
        </h2>

        <p className="prev-ejemplos-nota">
          Estos son textos de demostración. No son mensajes reales.
        </p>

        <div className="ejemplos-lista">

          {EJEMPLOS.map((ej, i) => (
            <button
              key={i}
              className="ejemplo-btn"
              onClick={() => handleEjemplo(ej.texto)}
              aria-label={`Cargar ${ej.etiqueta}`}
            >
              <span className="ejemplo-etiqueta">
                {ej.etiqueta}
              </span>

              <span className="ejemplo-preview">
                {ej.texto.slice(0, 60)}…
              </span>
            </button>
          ))}

        </div>
      </div>

    </main>
  )
}
