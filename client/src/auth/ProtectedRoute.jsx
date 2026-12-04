import { Navigate } from 'react-router-dom';
import { useSession } from './SessionProvider.jsx';

export function LoadingScreen() {
  return <p className="p-8 text-center text-gray-500">Loading...</p>;
}

// Renders children only for signed-in users; everyone else goes to /login.
export default function ProtectedRoute({ children }) {
  const { session, loading } = useSession();
  if (loading) return <LoadingScreen />;
  if (!session) return <Navigate to="/login" replace />;
  return children;
}
