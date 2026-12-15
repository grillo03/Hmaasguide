import { Link } from 'react-router-dom'
import logo from '../assets/hmaasguide-logo.png'
import './Header.css'

export default function Header() {
  return (
    <header className="header">
      <Link to="/" className="brand" aria-label="HmaasGuide - ir al inicio">
        <img
          src={logo}
          alt=""
          className="brand-logo"
        />
        <span>HmaasGuide</span>
      </Link>
      <span className="header-tag">Tu guía digital</span>
    </header>
  )
}
