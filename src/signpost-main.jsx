import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import './index.css'
import SignpostApp from './SignpostApp.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SignpostApp />
  </StrictMode>
)
