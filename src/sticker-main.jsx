import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import './index.css'
import StickerPage from './StickerPage.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <StickerPage />
  </StrictMode>
)
