import { Routes, Route } from 'react-router'
import Home from './pages/Home'
import ComponentLibrary from './pages/ComponentLibrary'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/components" element={<ComponentLibrary />} />
    </Routes>
  )
}
