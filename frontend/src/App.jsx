import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Player from './pages/Player.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/player/:steamId" element={<Player />} />
      <Route path="*" element={<Home />} />
    </Routes>
  );
}
