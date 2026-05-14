import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import DisplayScreen from './pages/DisplayScreen.jsx'
import InputScreen from './pages/InputScreen.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/display" element={<DisplayScreen />} />
      <Route path="/input" element={<InputScreen />} />
    </Routes>
  )
}
