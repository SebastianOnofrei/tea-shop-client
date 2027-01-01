import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App.jsx'
import { I18nProvider } from './i18n/index.jsx'
import { CartProvider } from './lib/cart.jsx'
import './styles/base.css'
import './styles/shell.css'
import './styles/home.css'
import './styles/shop.css'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <I18nProvider>
      <CartProvider><App /></CartProvider>
    </I18nProvider>
  </BrowserRouter>,
)
