import { useNavigate } from 'react-router-dom'
import './Home.css'

export default function Home() {
  const navigate = useNavigate()

  return (
    <main className="home">
      <section className="welcome">
        <div className="welcome-content">
          <span className="eyebrow">TECNOLOGÍA PARA TODAS LAS PERSONAS</span>
          <h1>¡Hola! Soy <span>HmaasGuide</span></h1>
          <p className="subtitle">
            Tu guía digital, paso a paso.
          </p>
          <p className="description">
            Estoy aquí para ayudarte a realizar actividades digitales
            con mayor confianza, resolver tus dudas y reconocer posibles
            riesgos en internet.
          </p>
        </div>

        <div className="welcome-decoration" aria-hidden="true">
          <div className="decoration-circle">
            <span>H</span>
          </div>
          <div className="decoration-dot dot-one" />
          <div className="decoration-dot dot-two" />
        </div>
      </section>

      <section className="services" aria-labelledby="services-heading">
        <div className="section-heading">
          <span className="eyebrow">¿CÓMO PUEDO AYUDARTE?</span>
          <h2 id="services-heading">Elige lo que necesitas</h2>
          <p>No te preocupes, iremos paso a paso.</p>
        </div>

        <div className="service-grid">
          <button
            className="service-card orientation"
            onClick={() => navigate('/tramites')}
            aria-label="Ir a trámites digitales"
          >
            <span className="service-icon" aria-hidden="true">🧭</span>
            <span className="service-title">Quiero hacer un trámite</span>
            <span className="service-description">
              Aprende a realizar actividades digitales con instrucciones
              claras y sencillas.
            </span>
            <span className="service-action" aria-hidden="true">Comenzar →</span>
          </button>

          <button
            className="service-card prevention"
            onClick={() => navigate('/prevencion')}
            aria-label="Ir a revisión de mensajes sospechosos"
          >
            <span className="service-icon" aria-hidden="true">🛡️</span>
            <span className="service-title">Quiero revisar algo sospechoso</span>
            <span className="service-description">
              Identifica posibles fraudes, mensajes engañosos y señales
              de alerta en internet.
            </span>
            <span className="service-action" aria-hidden="true">Revisar →</span>
          </button>

          <button
            className="service-card help"
            onClick={() => navigate('/ayuda')}
            aria-label="Ir a ayuda con internet"
          >
            <span className="service-icon" aria-hidden="true">💬</span>
            <span className="service-title">Necesito ayuda con internet</span>
            <span className="service-description">
              Resuelve dudas sobre el uso de herramientas y servicios
              digitales.
            </span>
            <span className="service-action" aria-hidden="true">Obtener ayuda →</span>
          </button>
        </div>
      </section>
    </main>
  )
}
