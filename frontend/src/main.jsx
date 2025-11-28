import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './app.jsx'
import './globals.css'  // ← Change to this

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)