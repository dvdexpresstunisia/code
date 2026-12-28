import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Cours from './pages/Cours'
import CoursDetail from './pages/CoursDetail'
import Tests from './pages/Tests'
import Quiz from './pages/Quiz'
import Dashboard from './pages/Dashboard'
import Coach from './pages/Coach'
import AutoEcole from './pages/AutoEcole'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/cours" element={<Cours />} />
        <Route path="/cours/:theme" element={<CoursDetail />} />
        <Route path="/tests" element={<Tests />} />
        <Route path="/tests/serie/:n" element={<Quiz />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/coach" element={<Coach />} />
        <Route path="/auto-ecole" element={<AutoEcole />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
