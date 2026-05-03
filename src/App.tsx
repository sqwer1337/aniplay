import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Welcome from './pages/Welcome';
import Agreement from './pages/Agreement';
import PrivacyPolicy from './pages/PrivacyPolicy';
import PublicOffer from './pages/PublicOffer';
import AllReleases from './pages/AllReleases';
import Catalog from './pages/Catalog';
import Anime from './pages/Anime';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/agreement" element={<Agreement />} />
        <Route path="/privacypolicy" element={<PrivacyPolicy />} />
        <Route path="/publicoffer" element={<PublicOffer />} />
        <Route path="/all-releases" element={<AllReleases />} />
        <Route path="/catalog" element={<Catalog />} />
        <Route path="/anime/:id" element={<Anime />} /> {/* Add Anime route */}
      </Routes>
    </Router>
  );
}

export default App;