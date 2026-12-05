import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import QEDashboard from './QEDashboard.jsx'
import DevBlog from './DevBlog.jsx'
import MoneyboxTestPlan from './MoneyboxTestPlan.jsx'

const ROUTES = {
  '/qe-dashboard': QEDashboard,
  '/dev-blog': DevBlog,
  '/moneybox-test-plan': MoneyboxTestPlan,
}

const path = window.location.pathname.replace(/\/+$/, '')
const Page = ROUTES[path] ?? App

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Page />
  </StrictMode>,
)
