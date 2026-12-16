import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router'
import { BibliotecaProvider } from './context/BibliotecaContext'
import ErrorBoundary from './components/ErrorBoundary'
import { configurarDesktopNativo } from './desktop/neutralino'

import './styles/global.css'
import App from './App.jsx'

// Ativa os diálogos nativos quando o app roda no Neutralino ou no host
// opcional em C# + WebView2. No navegador essa chamada não faz nada.
try {
    configurarDesktopNativo()
} catch (erro) {
    console.error('Não foi possível iniciar a integração com o desktop.', erro)
}

createRoot(document.getElementById('root')).render(
    <StrictMode>

        <ErrorBoundary>

            <BibliotecaProvider>

                <HashRouter>

                    <App />

                </HashRouter>

            </BibliotecaProvider>

        </ErrorBoundary>
        
    </StrictMode>,
)