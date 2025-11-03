import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import OfficialDashboard from './pages/OfficialDashboard';
import UserDashboard from './pages/UserDashboard';

function App() {
  const [user, setUser] = useState(null); // { address, signer, contract, isOfficial }

  return (
    <Router>
      <Routes>
        {/* PUBLIC ROUTES */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login setUser={setUser} />} />

        {/* PROTECTED ROUTES - OFFICIAL */}
        <Route
          path="/official"
          element={
            user && user.isOfficial ? (
              <OfficialDashboard user={user} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* PROTECTED ROUTES - USER */}
        <Route
          path="/user"
          element={
            user && !user.isOfficial ? (
              <UserDashboard user={user} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* FALLBACK - Redirect any unknown route to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;