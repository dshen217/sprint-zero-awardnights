import { Navigate, Route, Routes } from 'react-router-dom';
import { useSession } from './auth/SessionProvider.jsx';
import ProtectedRoute, { LoadingScreen } from './auth/ProtectedRoute.jsx';
import LoginPage from './auth/LoginPage.jsx';
import SignupPage from './auth/SignupPage.jsx';
import LandingPage from './marketing/LandingPage.jsx';
import AppLayout from './components/AppLayout.jsx';
import SearchPage from './pages/SearchPage.jsx';
import WatchlistPage from './pages/WatchlistPage.jsx';

// Signed-in users skip the landing, login and signup pages and go to /search.
function PublicOnly({ children }) {
  const { session, loading } = useSession();
  if (loading) return <LoadingScreen />;
  if (session) return <Navigate to="/search" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicOnly><LandingPage /></PublicOnly>} />
      <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
      <Route path="/signup" element={<PublicOnly><SignupPage /></PublicOnly>} />
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/search" element={<SearchPage />} />
        <Route path="/watchlist" element={<WatchlistPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
