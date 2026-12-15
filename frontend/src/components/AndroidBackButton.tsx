
import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { App as CapacitorApp } from '@capacitor/app'

export default function AndroidBackButton() {
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const listener = CapacitorApp.addListener('backButton', () => {
      const historyIndex = window.history.state?.idx

      if (typeof historyIndex === 'number' && historyIndex > 0) {
        navigate(-1)
      } else if (location.pathname !== '/') {
        navigate('/', { replace: true })
      }
    })

    return () => {
      listener.then(handle => handle.remove())
    }
  }, [navigate, location.pathname])

  return null
}
